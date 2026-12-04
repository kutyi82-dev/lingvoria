begin;
insert into auth.users(id,email,created_at) values
 ('00000000-0000-0000-0000-000000000001','admin@example.test',now()-interval '100 days'),
 ('00000000-0000-0000-0000-000000000002','learner@example.test',now()-interval '40 days'),
 ('00000000-0000-0000-0000-000000000003','fresh@example.test',now()-interval '2 days');
insert into public.lingvoria_admins(user_id) values ('00000000-0000-0000-0000-000000000001');
insert into public.learning_state(user_id,revision,state)
select '00000000-0000-0000-0000-000000000002',1,jsonb_build_object('version',1,'profile','{}'::jsonb,'events',jsonb_build_array(
 jsonb_build_object('day',to_char(d-39,'YYYY-MM-DD'),'lang','en','lesson','be','kind','quiz','seconds',120,'completed',true,'answers',jsonb_build_array(jsonb_build_object('status','correct','input','PRIVATE ANSWER'),jsonb_build_object('status','incorrect'))),
 jsonb_build_object('day',to_char(d-10,'YYYY-MM-DD'),'lang','de','lesson','be','kind','learning','seconds',60,'answers','[]'::jsonb),
 jsonb_build_object('day',to_char(d,'YYYY-MM-DD'),'lang','en','lesson','be','kind','cards','seconds',60,'answers',jsonb_build_array(jsonb_build_object('status','correct'))),
 jsonb_build_object('day','2020-02-31','lang','en','lesson','be','kind','quiz','seconds',900,'answers','[]'::jsonb)
)) from (select (now() at time zone 'Europe/Budapest')::date d) x;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$ begin
 begin perform public.admin_analytics(current_date-60,current_date,array['en:be']);raise exception 'Learner accessed analytics';exception when insufficient_privilege then null;end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$ declare j jsonb; d date:=(now() at time zone 'Europe/Budapest')::date; begin
 j:=public.admin_analytics(d-60,d,array['en:be','de:be']);
 if j->>'registered'<>'2' or j->>'active'<>'1' or j->>'seconds'<>'240' or j->>'events'<>'3' then raise exception 'Incorrect totals %',j;end if;
 if jsonb_array_length(j->'daily')<>61 or (j->'daily'->60->>'dau')<>'1' or (j->'daily'->60->>'wau')<>'1' or (j->'daily'->60->>'mau')<>'1' then raise exception 'Daily rolling counts wrong';end if;
 if (j->'daily'->0->>'dau')<>'0' then raise exception 'Zero day missing';end if;
 if (j->'retention'->>'eligible7')<>'1' or (j->'retention'->>'returned7')<>'1' or (j->'retention'->>'eligible30')<>'1' or (j->'retention'->>'returned30')<>'1' then raise exception 'Retention wrong %',j->'retention';end if;
 if jsonb_array_length(j->'lessons')<>2 or j->'lessons'->1->>'events'<>'1' then raise exception 'Lesson filtering wrong';end if;
 if j::text like '%PRIVATE ANSWER%' or j::text like '%@example.test%' then raise exception 'Personal information leaked';end if;
 j:=public.admin_analytics(d-6,d,array['en:be']);
 if j->>'active'<>'1' or (j->'daily'->0->>'mau')<>'1' then raise exception 'Lookback wrong';end if;
 begin perform public.admin_analytics(d-366,d,array[]::text[]);raise exception 'Long range accepted';exception when invalid_parameter_value then null;end;
 begin perform public.admin_analytics(d,d+1,array[]::text[]);raise exception 'Future range accepted';exception when invalid_parameter_value then null;end;
end $$;
reset role;
delete from public.lingvoria_admins;
set local role authenticated;
do $$ begin
 begin perform public.admin_analytics(current_date-1,current_date,array[]::text[]);raise exception 'Revoked admin accessed analytics';exception when insufficient_privilege then null;end;
end $$;
reset role;
set local role anon;
do $$ begin
 if has_function_privilege('public.admin_analytics(date,date,text[])','EXECUTE') then raise exception 'Anon access';end if;
end $$;
rollback;
