begin;
-- Aggregate-only RPC; existing admin list and learning_state permissions are untouched.
create or replace function public.admin_analytics(p_from date,p_to date,p_lessons text[])
returns jsonb language plpgsql stable security definer set search_path=''
as $$
declare result jsonb;
  today date := (now() at time zone 'Europe/Budapest')::date;
begin
  if not public.admin_is_allowed() then raise exception 'Administrator access required' using errcode='42501'; end if;
  if p_from is null or p_to is null or p_from<date '2000-01-01' or p_to>today or p_from>p_to or p_to-p_from>365
     or p_lessons is null or cardinality(p_lessons)>250 then
    raise exception 'Invalid date range or lesson filter' using errcode='22023';
  end if;
  with calendar as materialized (
    select p_from-29+i as day from generate_series(0,p_to-p_from+29) i
  ), activity as materialized (
    -- Join a valid calendar rather than casting client-supplied day strings.
    select a.user_id,c.day,a.lang,a.lesson,a.category,a.seconds,a.completed,a.correct,a.scored
    from public.admin_activity_rows(0,null) a join calendar c on a.day=to_char(c.day,'YYYY-MM-DD')
  ), period as materialized (
    select * from activity where day>=p_from
  ), user_days as materialized (
    select distinct user_id,day from activity
  ), registration as materialized (
    select u.id,(u.created_at at time zone 'Europe/Budapest')::date as day
    from auth.users u where u.created_at is not null
  ), reg_days as (
    select day,count(*) as registrations from registration where day between p_from and p_to group by day
  ), daily_stats as (
    select day,count(*) as events,sum(seconds) as seconds,count(distinct user_id) as dau from period group by day
  ), daily as (
    select c.day,coalesce(r.registrations,0) as registrations,coalesce(d.dau,0) as dau,
      coalesce(d.events,0) as events,coalesce(d.seconds,0) as seconds,
      (select count(distinct a.user_id) from user_days a where a.day between c.day-6 and c.day) as wau,
      (select count(distinct a.user_id) from user_days a where a.day between c.day-29 and c.day) as mau
    from calendar c left join reg_days r on r.day=c.day left join daily_stats d on d.day=c.day
    where c.day>=p_from
  ), cohort as (
    select r.id,r.day,
      exists(select 1 from user_days a where a.user_id=r.id and a.day between r.day+1 and r.day+7) as returned7,
      exists(select 1 from user_days a where a.user_id=r.id and a.day between r.day+1 and r.day+30) as returned30
    from registration r where r.day between p_from and p_to
  ), retention as (
    select count(*) as registered,
      count(*) filter(where day+7<=p_to) as eligible7,
      count(*) filter(where day+7<=p_to and returned7) as returned7,
      count(*) filter(where day+30<=p_to) as eligible30,
      count(*) filter(where day+30<=p_to and returned30) as returned30
    from cohort
  ), languages as (
    select lang,count(distinct user_id) as users,count(*) as events,sum(seconds) as seconds,
      sum(correct) as correct,sum(scored) as scored
    from period group by lang
  ), categories as (
    select category,count(distinct user_id) as users,count(*) as events,sum(seconds) as seconds
    from period group by category
  ), lessons as (
    select lang,lesson,count(distinct user_id) as users,count(*) as events,sum(seconds) as seconds,
      count(distinct user_id) filter(where completed) as completed_users,
      sum(correct) as correct,sum(scored) as scored
    from period where (lang||':'||lesson)=any(p_lessons) and category in ('learning','quiz','game')
    group by lang,lesson
  )
  select jsonb_build_object(
    'from',p_from,'to',p_to,
    'registered',(select count(*) from registration where day between p_from and p_to),
    'active',(select count(distinct user_id) from period),
    'events',(select count(*) from period),
    'seconds',(select coalesce(sum(seconds),0) from period),
    'daily',coalesce((select jsonb_agg(to_jsonb(daily) order by day) from daily),'[]'::jsonb),
    'retention',(select to_jsonb(retention) from retention),
    'languages',coalesce((select jsonb_agg(to_jsonb(languages) order by lang) from languages),'[]'::jsonb),
    'categories',coalesce((select jsonb_agg(to_jsonb(categories) order by category) from categories),'[]'::jsonb),
    'lessons',coalesce((select jsonb_agg(to_jsonb(lessons) order by lang,lesson) from lessons),'[]'::jsonb)
  ) into result;
  return result;
end $$;
revoke all on function public.admin_analytics(date,date,text[]) from public,anon,authenticated;
grant execute on function public.admin_analytics(date,date,text[]) to authenticated;
commit;
