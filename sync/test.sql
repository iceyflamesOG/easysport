-- Synthetic accounts only. Stops at the first broken promise.
\set ON_ERROR_STOP 1
create schema auth; create table auth.users (id uuid primary key); create role anon; create role authenticated;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated; grant execute on function auth.uid to anon, authenticated;
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
\i 001_backup.sql
create schema t;
create function t.want(what text, yes boolean) returns void language plpgsql as $$ begin if yes is not true then raise exception 'FAIL %', what; end if; raise notice 'ok   %', what; end $$;
create function t.refused(what text, q text) returns void language plpgsql as $$ begin begin execute q; exception when others then raise notice 'ok   % (%)', what, sqlstate; return; end; raise exception 'FAIL %', what; end $$;
grant usage on schema t to authenticated, anon;
set role authenticated; set test.uid = '00000000-0000-0000-0000-00000000000a';
select t.want('first copy', (select ok and rev = 1 from easysport.push(0, '10000000-0000-0000-0000-000000000001', '{"goal":2000}')));
select t.want('a retry counts once', (select ok and rev = 1 from easysport.push(0, '10000000-0000-0000-0000-000000000001', '{"goal":2000}')));
select t.want('next change', (select ok and rev = 2 from easysport.push(1, '10000000-0000-0000-0000-000000000002', '{"goal":2200}')));
select t.want('late retry acknowledges only its original revision', (select ok and rev = 1 from easysport.push(0, '10000000-0000-0000-0000-000000000001', '{"goal":2000}')));
select t.want('a stale device changes nothing and gets the current copy', (select not ok and rev = 2 and current->>'goal' = '2200' from easysport.push(1, '10000000-0000-0000-0000-000000000003', '{"goal":1}')));
select t.want('the earlier copy is kept', (select body->>'goal' = '2000' from easysport.history where rev = 1));
select t.refused('no direct writes', $$update easysport.copies set body = '{}'$$);
select t.refused('body must be an object', $$select * from easysport.push(2, gen_random_uuid(), '[]')$$);
set test.uid = '00000000-0000-0000-0000-00000000000b';
select t.want('someone else sees nothing', (select count(*) = 0 from easysport.copies) and (select count(*) = 0 from easysport.history));
select t.want('and has their own copy', (select ok from easysport.push(0, '10000000-0000-0000-0000-000000000001', '{"goal":1500}')));
select easysport.erase();
select t.want('erase removes yours', (select count(*) = 0 from easysport.copies));
set test.uid = '00000000-0000-0000-0000-00000000000a';
select t.want('and only yours', (select count(*) = 1 from easysport.copies));
set test.uid = '';
select t.refused('signed out cannot write', $$select * from easysport.push(0, gen_random_uuid(), '{}')$$);
set role anon; select t.refused('anonymous cannot read', 'select * from easysport.copies');
reset role; delete from auth.users;
select t.want('deleting the account deletes the data', (select count(*) = 0 from easysport.copies) and (select count(*) = 0 from easysport.history) and (select count(*) = 0 from easysport.applied));
\i 001_backup.down.sql
select t.want('the way back works', to_regnamespace('easysport') is null);
