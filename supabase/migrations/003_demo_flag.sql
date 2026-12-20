-- Mark demo workspaces so the daily cron skips them, and lock down workspace columns users must not edit.
-- Run in Supabase SQL Editor after 002_agent.sql.

-- 1. The flag. Set by the database from the verified signup email, never from anything the browser sends.
alter table workspaces add column is_demo boolean not null default false;

-- 2. Backfill: demo and test accounts use the @takaza-demo.app address.
update workspaces w set is_demo = true
where exists (
  select 1 from members m join auth.users u on u.id = m.user_id
  where m.workspace_id = w.id and u.email ilike '%@takaza-demo.app'
);

-- 3. New signups: set the flag automatically.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare ws uuid;
begin
  insert into workspaces (name, is_demo)
  values (coalesce(new.raw_user_meta_data->>'shop_name', 'My shop'), coalesce(new.email, '') ilike '%@takaza-demo.app')
  returning id into ws;
  insert into members (workspace_id, user_id, role) values (ws, new.id, 'owner');
  return new;
end $$;

-- 4. Hardening: users may rename their shop and change agent mode, but not their plan, person limit or demo flag.
revoke update on workspaces from authenticated;
grant update (name, business_type, agent_mode) on workspaces to authenticated;
