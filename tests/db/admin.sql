begin;
insert into auth.users(id,email,email_confirmed_at) values
 ('00000000-0000-0000-0000-000000000001','admin@example.test',now()),
 ('00000000-0000-0000-0000-000000000002','learner@example.test',now()),
 ('00000000-0000-0000-0000-000000000003','new@example.test',null);
insert into public.lingvoria_admins(user_id) values ('00000000-0000-0000-0000-000000000001');
insert into public.learning_state(user_id,revision,state) values
 ('00000000-0000-0000-0000-000000000002',1,jsonb_build_object('version',1,'profile',jsonb_build_object('name','Learner','language','en','target','B2'),'events',jsonb_build_array(
 jsonb_build_object('day',to_char(now() at time zone 'Europe/Budapest','YYYY-MM-DD'),'lang','en','lesson','be','kind','quiz','seconds',120,'completed',true,'answers',jsonb_build_array(jsonb_build_object('status','correct','input','PRIVATE ANSWER'),jsonb_build_object('status','incorrect'))),
 jsonb_build_object('day',to_char(now() at time zone 'Europe/Budapest','YYYY-MM-DD'),'lang','de','lesson','vocab-key','kind','cards','mode','vocabulary','seconds',60,'completed',false,'answers',jsonb_build_array(jsonb_build_object('status','correct'))),
 jsonb_build_object('day','2000-01-01','lang','en','lesson','be','kind','learning','seconds',900,'completed',false,'answers','malformed'),
 jsonb_build_object('day',to_char(now() at time zone 'Europe/Budapest','YYYY-MM-DD'),'lang','en','lesson','bad','kind','learning','seconds','not-a-number','answers',123)
 )));
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true);
do $$ begin
 if public.admin_is_allowed() then raise exception 'Learner is admin'; end if;
 begin perform public.admin_overview(30,'',0); raise exception 'Learner read all users'; exception when insufficient_privilege then null; end;
 begin perform public.admin_user_activity('00000000-0000-0000-0000-000000000001',30); raise exception 'Learner read detail'; exception when insufficient_privilege then null; end;
 begin insert into public.lingvoria_admins(user_id) values ('00000000-0000-0000-0000-000000000002'); raise exception 'Self-grant'; exception when insufficient_privilege then null; end;
 if has_function_privilege('public.admin_activity_rows(integer,uuid)','EXECUTE') then raise exception 'Helper exposed'; end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true);
do $$ declare j jsonb; d jsonb; begin
 if not public.admin_is_allowed() then raise exception 'Admin denied'; end if;
 if exists(select from public.learning_state where user_id='00000000-0000-0000-0000-000000000002') then raise exception 'Admin bypassed own row RLS'; end if;
 j:=public.admin_overview(30,'',0);
 if j->>'registered'<>'3' or j->>'confirmed'<>'2' or j->>'active'<>'1' or j->>'seconds'<>'180' or j->>'completed'<>'1' or j->>'correct'<>'1' or j->>'scored'<>'2' then raise exception 'Incorrect totals: %',j; end if;
 if j::text like '%PRIVATE ANSWER%' then raise exception 'Raw answer exposed'; end if;
 if (public.admin_overview(30,'learner',0)->>'total')<>'1' then raise exception 'Search failed'; end if;
 if jsonb_array_length(public.admin_overview(30,'',50)->'users')<>0 then raise exception 'Pagination failed'; end if;
 if (public.admin_overview(0,'',0)->>'seconds')<>'1080' then raise exception 'All time wrong'; end if;
 d:=public.admin_user_activity('00000000-0000-0000-0000-000000000002',30);
 if jsonb_array_length(d->'languages')<>2 or d::text like '%PRIVATE ANSWER%' then raise exception 'Detail invalid'; end if;
end $$;
reset role;
delete from public.lingvoria_admins where user_id='00000000-0000-0000-0000-000000000001';
set local role authenticated;
do $$ begin
 if public.admin_is_allowed() then raise exception 'Revocation failed'; end if;
 begin perform public.admin_overview(); raise exception 'Revoked admin retained access'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role anon;
do $$ begin
 if has_function_privilege('public.admin_overview(integer,text,integer)','EXECUTE') or has_function_privilege('public.admin_user_activity(uuid,integer)','EXECUTE') or has_table_privilege('public.lingvoria_admins','SELECT') then raise exception 'Anonymous privileges'; end if;
end $$;
rollback;
