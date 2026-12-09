-- OPTIONAL self-test (run manually in SQL editor; changes are rolled back). Verifies the RLS design.
begin;
  create temp table _r(check_name text, ok boolean);
  do $$
  declare a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); rid uuid := gen_random_uuid(); n int;
  begin
    insert into auth.users(id,instance_id,aud,role,email) values (a,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',a||'@t.invalid'),(b,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',b||'@t.invalid');
    insert into public.study_routines(id,user_id,name,mode,start_date) values (rid,a,'T','single',current_date);
    perform set_config('request.jwt.claims', json_build_object('sub',b,'role','authenticated')::text, true);
    set local role authenticated;
    select count(*) into n from public.study_routines; insert into _r values('B cannot read A routines', n=0);
    begin insert into public.study_routines(user_id,name,mode,start_date) values (a,'X','single',current_date); insert into _r values('B cannot insert as A', false);
    exception when others then insert into _r values('B cannot insert as A', true); end;
    begin insert into public.study_notification_jobs(user_id,kind,scheduled_for,next_attempt_at,idempotency_key) values (b,'start',now(),now(),'x'); insert into _r values('client cannot insert jobs', false);
    exception when others then insert into _r values('client cannot insert jobs', true); end;
    reset role;
  end $$;
  select * from _r;
rollback;
