-- Opt-in cloud backup and sync. NOT in use: nothing in the app calls it. Written for Supabase (auth.uid(), role "authenticated").
-- One current copy per person, a short history to go back to, and a log of applied changes so a retry never counts twice.
begin;
create schema if not exists easysport;
create table easysport.copies (
  user_id uuid primary key references auth.users on delete cascade,
  rev bigint not null default 1 check (rev > 0),
  body jsonb not null check (jsonb_typeof(body) = 'object' and pg_column_size(body) < 8000000),
  updated_at timestamptz not null default now());
create table easysport.history (
  user_id uuid not null references auth.users on delete cascade, rev bigint not null, body jsonb not null, saved_at timestamptz not null default now(), primary key (user_id, rev));
create table easysport.applied (
  user_id uuid not null references auth.users on delete cascade, op uuid not null, rev bigint not null, at timestamptz not null default now(), primary key (user_id, op));

alter table easysport.copies enable row level security;
alter table easysport.history enable row level security;
alter table easysport.applied enable row level security;
-- reading only, and only your own; every write goes through push() below
create policy own_copy on easysport.copies for select to authenticated using (user_id = (select auth.uid()));
create policy own_history on easysport.history for select to authenticated using (user_id = (select auth.uid()));
revoke all on all tables in schema easysport from public, anon, authenticated;
grant usage on schema easysport to authenticated;
grant select on easysport.copies, easysport.history to authenticated;

-- Stores body if the caller started from the current revision. Otherwise nothing changes and the current copy comes back to merge with.
create function easysport.push(base_rev bigint, op uuid, body jsonb) returns table (ok boolean, rev bigint, current jsonb)
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); now_rev bigint; now_body jsonb; was bigint;
begin
  if me is null then raise exception 'sign in first' using errcode = '28000'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  select a.rev into was from easysport.applied a where a.user_id = me and a.op = push.op;
  select c.rev, c.body into now_rev, now_body from easysport.copies c where c.user_id = me;
  -- A retry acknowledges only its own revision. Later writes must still be merged.
  if was is not null then return query select true, was, null::jsonb; return; end if;
  if coalesce(now_rev, 0) <> base_rev then return query select false, coalesce(now_rev, 0), now_body; return; end if;
  if now_rev is not null then insert into easysport.history values (me, now_rev, now_body) on conflict do nothing; end if;
  insert into easysport.copies values (me, base_rev + 1, push.body, now()) on conflict (user_id) do update set rev = excluded.rev, body = excluded.body, updated_at = now();
  insert into easysport.applied values (me, push.op, base_rev + 1);
  delete from easysport.history h where h.user_id = me and h.rev <= base_rev - 30;
  delete from easysport.applied a where a.user_id = me and a.at < now() - interval '90 days';
  return query select true, base_rev + 1, null::jsonb;
end $$;
-- Everything of yours, at once, with nothing left behind.
create function easysport.erase() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '28000'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text, 0));
  delete from easysport.copies where user_id = auth.uid(); delete from easysport.history where user_id = auth.uid(); delete from easysport.applied where user_id = auth.uid();
end $$;
revoke all on function easysport.push, easysport.erase from public, anon;
grant execute on function easysport.push, easysport.erase to authenticated;
commit;
