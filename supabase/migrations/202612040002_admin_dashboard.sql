-- Read-only administration. Only the database owner can grant access.
begin;
create table if not exists public.lingvoria_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);
alter table public.lingvoria_admins enable row level security;
revoke all on public.lingvoria_admins from public, anon, authenticated;

create or replace function public.admin_is_allowed()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from public.lingvoria_admins a where a.user_id=auth.uid())
$$;
revoke all on function public.admin_is_allowed() from public, anon, authenticated;
grant execute on function public.admin_is_allowed() to authenticated;

-- Private helper: existing state is client-reported and only shallowly validated
-- in the original save RPC. Never cast arbitrary dates or unbounded numbers.
create or replace function public.admin_activity_rows(p_days integer, p_user uuid default null)
returns table(user_id uuid, day text, lang text, lesson text, category text, seconds integer, completed boolean, correct bigint, scored bigint)
language sql stable set search_path = ''
as $$
  select s.user_id, e->>'day', e->>'lang',
    case when e->>'lesson' ~ '^[A-Za-z0-9-]{1,80}$' then e->>'lesson' else 'unknown' end,
    case when e->>'mode' in ('vocabulary','game','placement','levelcheck','exam') then e->>'mode'
         when e->>'kind' in ('learning','quiz','cards') then e->>'kind' else 'other' end,
    case when e->>'seconds' ~ '^[0-9]{1,4}$' then least(7200,(e->>'seconds')::integer) else 0 end,
    (e->'completed' = 'true'::jsonb) is true and e->>'kind'='quiz',
    case when e->>'kind'='cards' then 0 else a.correct end,
    case when e->>'kind'='cards' then 0 else a.scored end
  from public.learning_state s
  cross join lateral jsonb_array_elements(s.state->'events') e
  cross join lateral (
    select count(*) filter(where x->>'status'='correct') as correct,
           count(*) filter(where x->>'status' in ('correct','incorrect')) as scored
    from jsonb_array_elements(case when jsonb_typeof(e->'answers')='array' then e->'answers' else '[]'::jsonb end) x
  ) a
  where (p_user is null or s.user_id=p_user)
    and jsonb_typeof(e)='object' and e->>'lang' in ('en','de')
    and e->>'day' ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
    and e->>'day' <= to_char(now() at time zone 'Europe/Budapest','YYYY-MM-DD')
    and (p_days=0 or e->>'day' >= to_char((now() at time zone 'Europe/Budapest')::date-(p_days-1),'YYYY-MM-DD'))
$$;
revoke all on function public.admin_activity_rows(integer,uuid) from public, anon, authenticated;

create or replace function public.admin_overview(p_days integer default 30, p_query text default '', p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare result jsonb;
begin
  if not public.admin_is_allowed() then raise exception 'Administrator access required' using errcode='42501'; end if;
  if p_days is null or p_days not in (0,7,30,90) or p_offset is null or p_offset<0 or p_offset>1000000 then
    raise exception 'Invalid filter' using errcode='22023';
  end if;
  with activity as materialized (select * from public.admin_activity_rows(p_days,null)),
  per_user as (
    select user_id,count(*) as events,sum(seconds) as seconds,
      count(distinct (lang,lesson)) filter(where completed) as completed,
      sum(correct) as correct,sum(scored) as scored,max(day) as last_day
    from activity group by user_id
  ),
  accounts as (
    select u.id,u.email,u.created_at,u.email_confirmed_at,u.last_sign_in_at,s.updated_at,
      left(coalesce(s.state->'profile'->>'name',''),50) as name,
      case when s.state->'profile'->>'language' in ('en','de') then s.state->'profile'->>'language' end as language,
      case when s.state->'profile'->>'target' in ('A0','A1','A2','B1','B2','C1') then s.state->'profile'->>'target' end as target,
      coalesce(a.events,0) as events,coalesce(a.seconds,0) as seconds,
      coalesce(a.completed,0) as completed,coalesce(a.correct,0) as correct,coalesce(a.scored,0) as scored,a.last_day
    from auth.users u left join public.learning_state s on s.user_id=u.id left join per_user a on a.user_id=u.id
  ),
  matched as (
    select * from accounts where strpos(lower(coalesce(email,'')||' '||name),lower(left(trim(coalesce(p_query,'')),100)))>0
  ),
  page as (
    select * from matched order by created_at desc nulls last,id limit 50 offset p_offset
  ),
  daily as (
    select day,count(distinct user_id) as users,sum(seconds) as seconds,count(*) as events
    from activity where day>=to_char((now() at time zone 'Europe/Budapest')::date-29,'YYYY-MM-DD') group by day
  )
  select jsonb_build_object(
    'registered',(select count(*) from accounts),
    'confirmed',(select count(*) from accounts where email_confirmed_at is not null),
    'active',(select count(*) from per_user),
    'seconds',(select coalesce(sum(seconds),0) from per_user),
    'events',(select coalesce(sum(events),0) from per_user),
    'completed',(select coalesce(sum(completed),0) from per_user),
    'correct',(select coalesce(sum(correct),0) from per_user),
    'scored',(select coalesce(sum(scored),0) from per_user),
    'total',(select count(*) from matched),
    'users',coalesce((select jsonb_agg(to_jsonb(page) order by created_at desc nulls last,id) from page),'[]'::jsonb),
    'daily',coalesce((select jsonb_agg(to_jsonb(daily) order by day) from daily),'[]'::jsonb)
  ) into result;
  return result;
end $$;
revoke all on function public.admin_overview(integer,text,integer) from public, anon, authenticated;
grant execute on function public.admin_overview(integer,text,integer) to authenticated;

create or replace function public.admin_user_activity(p_user uuid, p_days integer default 30)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare result jsonb;
begin
  if not public.admin_is_allowed() then raise exception 'Administrator access required' using errcode='42501'; end if;
  if p_days is null or p_days not in (0,7,30,90) or p_user is null then raise exception 'Invalid filter' using errcode='22023'; end if;
  if not exists(select 1 from auth.users where id=p_user) then return null; end if;
  with activity as materialized(select * from public.admin_activity_rows(p_days,p_user)),
  by_language as (
    select lang,count(*) as events,sum(seconds) as seconds,count(distinct lesson) filter(where completed) as completed,
      sum(correct) as correct,sum(scored) as scored from activity group by lang
  ), by_category as (
    select category,count(*) as events,sum(seconds) as seconds from activity group by category
  ), daily as (
    select day,count(*) as events,sum(seconds) as seconds from activity
    where day>=to_char((now() at time zone 'Europe/Budapest')::date-29,'YYYY-MM-DD') group by day
  ), recent as (
    select day,lang,lesson,category,count(*) as events,sum(seconds) as seconds,sum(correct) as correct,sum(scored) as scored
    from activity group by day,lang,lesson,category order by day desc,lang,lesson,category limit 100
  )
  select jsonb_build_object(
    'languages',coalesce((select jsonb_agg(to_jsonb(by_language) order by lang) from by_language),'[]'::jsonb),
    'categories',coalesce((select jsonb_agg(to_jsonb(by_category) order by category) from by_category),'[]'::jsonb),
    'daily',coalesce((select jsonb_agg(to_jsonb(daily) order by day) from daily),'[]'::jsonb),
    'recent',coalesce((select jsonb_agg(to_jsonb(recent) order by day desc,lang,lesson,category) from recent),'[]'::jsonb)
  ) into result;
  return result;
end $$;
revoke all on function public.admin_user_activity(uuid,integer) from public, anon, authenticated;
grant execute on function public.admin_user_activity(uuid,integer) to authenticated;
commit;
