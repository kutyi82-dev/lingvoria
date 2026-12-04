create table public.learning_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  revision integer not null check (revision > 0),
  state jsonb not null check (
    jsonb_typeof(state) = 'object'
    and state @> '{"version":1}'::jsonb
    and jsonb_typeof(state -> 'profile') is not distinct from 'object'
    and jsonb_typeof(state -> 'events') is not distinct from 'array'
    and octet_length(state::text) <= 4000000
  ),
  updated_at timestamptz not null default now()
);

alter table public.learning_state enable row level security;
revoke all on public.learning_state from public, anon, authenticated;
grant select on public.learning_state to authenticated;
create policy learning_state_read_own on public.learning_state
  for select to authenticated using ((select auth.uid()) = user_id);

create function public.save_learning_state(expected_revision integer, new_state jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
begin
  if owner_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if expected_revision is null or expected_revision < 0 or new_state is null then
    raise exception 'Invalid state or revision' using errcode = '22023';
  end if;
  if expected_revision = 0 then
    insert into public.learning_state (user_id, revision, state)
    values (owner_id, 1, new_state) on conflict (user_id) do nothing;
  else
    update public.learning_state
       set state = new_state, revision = revision + 1, updated_at = now()
     where user_id = owner_id and revision = expected_revision;
  end if;
  return found;
end;
$$;
revoke all on function public.save_learning_state(integer,jsonb) from public, anon;
grant execute on function public.save_learning_state(integer,jsonb) to authenticated;

create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
begin
  if owner_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  delete from auth.users where id = owner_id;
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
