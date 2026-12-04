begin;
insert into auth.users(id) values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$
begin
  if not public.save_learning_state(0,'{"version":1,"profile":{"name":"A"},"events":[]}') then raise exception 'A insert'; end if;
  if public.save_learning_state(0,'{"version":1,"profile":{},"events":[]}') then raise exception 'Duplicate initialization'; end if;
  if not public.save_learning_state(1,'{"version":1,"profile":{"name":"A updated"},"events":[]}') then raise exception 'A update'; end if;
  if public.save_learning_state(1,'{"version":1,"profile":{},"events":[]}') then raise exception 'Stale revision'; end if;
end $$;

select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$
begin
  if exists(select from public.learning_state where user_id='00000000-0000-0000-0000-000000000001') then raise exception 'B can read A'; end if;
  if public.save_learning_state(2,'{"version":1,"profile":{},"events":[]}') then raise exception 'B can write A'; end if;
  if not public.save_learning_state(0,'{"version":1,"profile":{"name":"B"},"events":[]}') then raise exception 'B insert'; end if;
  begin
    update public.learning_state set state='{}' where user_id='00000000-0000-0000-0000-000000000001';
    raise exception 'B has direct update privileges';
  exception when insufficient_privilege then null;
  end;
  if (select count(*) from public.learning_state) <> 1 then raise exception 'B sees more than B'; end if;
  if not exists(select from public.learning_state where state->'profile'->>'name'='B') then raise exception 'Own row unavailable'; end if;
  perform public.delete_my_account();
end $$;
reset role;
do $$
begin
  if exists(select from auth.users where id='00000000-0000-0000-0000-000000000002') then raise exception 'B Auth still exists'; end if;
  if (select count(*) from public.learning_state) <> 1 then raise exception 'Cascade or isolation failed'; end if;
  if not exists(select from public.learning_state where state->'profile'->>'name'='A updated') then raise exception 'A changed'; end if;
end $$;
set local role anon;
do $$
begin
  if has_table_privilege('public.learning_state','SELECT') then raise exception 'Anonymous read access'; end if;
  if has_function_privilege('public.save_learning_state(integer,jsonb)','EXECUTE') then raise exception 'Anonymous save access'; end if;
  if has_function_privilege('public.delete_my_account()','EXECUTE') then raise exception 'Anonymous account deletion'; end if;
end $$;
rollback;
