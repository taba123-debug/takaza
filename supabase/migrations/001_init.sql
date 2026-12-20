-- Takaza / Tagaza: initial schema, row level security, signup trigger.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to re-run only on an empty project (it creates objects without "if not exists").

-- ---------- Enums ----------
create type direction     as enum ('owed_to_me', 'i_owe');
create type entry_status  as enum ('open', 'partial', 'paid', 'disputed');
create type tone          as enum ('polite', 'firm', 'final');
create type channel       as enum ('whatsapp', 'email');
create type action_status as enum ('pending', 'approved', 'sent', 'dismissed');
create type agent_mode    as enum ('ask_all', 'auto_polite', 'auto_all');
create type business_type as enum ('shop', 'tutor', 'academy', 'other');
create type pay_method    as enum ('cash', 'jazzcash', 'easypaisa', 'bank');
create type reply_intent  as enum ('promise', 'dispute', 'paid', 'other');
create type activity_kind as enum ('draft', 'sent', 'reply', 'payment', 'entry');

-- ---------- Tables ----------
create table workspaces (
  id            uuid primary key default gen_random_uuid(),
  name          text not null default 'My shop',
  business_type business_type not null default 'shop',
  agent_mode    agent_mode not null default 'ask_all',
  plan          text not null default 'free' check (plan in ('free', 'pro')),
  person_limit  int  not null default 10,
  created_at    timestamptz not null default now()
);

create table members (
  workspace_id uuid not null references workspaces(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  role         text not null default 'owner',
  primary key (workspace_id, user_id)
);
create index members_user_idx on members(user_id);

create table people (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name         text not null check (length(trim(name)) > 0),
  phone        text,
  email        text,
  note         text,
  created_at   timestamptz not null default now()
);
create unique index people_ws_name_uq on people(workspace_id, lower(name));

create table entries (
  id              uuid primary key default gen_random_uuid(),
  workspace_id    uuid not null references workspaces(id) on delete cascade,
  person_id       uuid not null references people(id) on delete cascade,
  amount          numeric(12,2) not null check (amount > 0),
  direction       direction not null default 'owed_to_me',
  due_date        date not null,
  status          entry_status not null default 'open',
  disputed_amount numeric(12,2) not null default 0 check (disputed_amount >= 0),
  note            text,
  created_at      timestamptz not null default now()
);
create index entries_ws_person_idx on entries(workspace_id, person_id);

create table payments (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  entry_id     uuid not null references entries(id) on delete cascade,
  person_id    uuid not null references people(id) on delete cascade,
  amount       numeric(12,2) not null check (amount > 0),
  method       pay_method not null default 'cash',
  paid_at      date not null default current_date
);
create index payments_ws_entry_idx on payments(workspace_id, entry_id);

create table promises (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  person_id    uuid not null references people(id) on delete cascade,
  promised_for date not null,
  check_on     date not null,
  created_at   timestamptz not null default now()
);

create table agent_actions (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  person_id    uuid not null references people(id) on delete cascade,
  tone         tone not null,
  channel      channel not null default 'whatsapp',
  draft        jsonb not null,          -- {"polite": "...", "firm": "...", "final": "..."}
  amount       numeric(12,2) not null check (amount >= 0),
  days_late    int not null default 0,
  headline     text not null default '',
  reasoning    jsonb not null default '[]'::jsonb,   -- [{"step": "...", "detail": "..."}]
  status       action_status not null default 'pending',
  created_at   timestamptz not null default now()
);
-- Idempotency: at most one pending draft per person, so running the agent twice never duplicates.
create unique index agent_actions_one_pending_uq on agent_actions(workspace_id, person_id) where status = 'pending';

create table replies (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  person_id    uuid not null references people(id) on delete cascade,
  text         text not null,
  intent       reply_intent not null default 'other',
  summary      text not null default '',
  received_at  timestamptz not null default now()
);

create table activity (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  person_id    uuid references people(id) on delete set null,
  kind         activity_kind not null,
  text         text not null,
  detail       text,
  amount       numeric(12,2),
  chain        text[] not null default '{}',
  at           timestamptz not null default now()
);
create index activity_ws_at_idx on activity(workspace_id, at desc);

-- ---------- Plan limit (free plan: max people per workspace) ----------
create function enforce_person_limit() returns trigger
language plpgsql as $$
declare lim int; cnt int;
begin
  select person_limit into lim from workspaces where id = new.workspace_id;
  select count(*) into cnt from people where workspace_id = new.workspace_id;
  if cnt >= lim then
    raise exception 'Free plan limit reached (% people)', lim using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger people_limit before insert on people for each row execute function enforce_person_limit();

-- ---------- Row Level Security ----------
-- Helper runs as the table owner so it can read "members" without recursing into its own policy.
create function is_member(ws uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where workspace_id = ws and user_id = auth.uid());
$$;

alter table workspaces    enable row level security;
alter table members       enable row level security;
alter table people        enable row level security;
alter table entries       enable row level security;
alter table payments      enable row level security;
alter table promises      enable row level security;
alter table agent_actions enable row level security;
alter table replies       enable row level security;
alter table activity      enable row level security;

-- workspaces: members can read and update their own workspace. Creation happens only via the signup trigger.
create policy ws_select on workspaces for select using (is_member(id));
create policy ws_update on workspaces for update using (is_member(id)) with check (is_member(id));

-- members: you can see your own membership rows. Nobody inserts from the client.
create policy members_select on members for select using (user_id = auth.uid());

-- tenant tables: same rule for read and write.
create policy people_all  on people        for all using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy entries_all on entries       for all using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy pay_all     on payments      for all using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy prom_all    on promises      for all using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy act_all     on agent_actions for all using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy rep_all     on replies       for all using (is_member(workspace_id)) with check (is_member(workspace_id));
create policy activ_all   on activity      for all using (is_member(workspace_id)) with check (is_member(workspace_id));

-- Cross-tenant guard: a row may only point at a person/entry from its own workspace.
create function check_same_workspace() returns trigger
language plpgsql as $$
declare ok boolean;
begin
  select exists (select 1 from people where id = new.person_id and workspace_id = new.workspace_id) into ok;
  if not ok then raise exception 'person belongs to another workspace'; end if;
  return new;
end $$;
create trigger entries_ws_chk  before insert or update on entries       for each row execute function check_same_workspace();
create trigger pay_ws_chk      before insert or update on payments      for each row execute function check_same_workspace();
create trigger prom_ws_chk     before insert or update on promises      for each row execute function check_same_workspace();
create trigger act_ws_chk      before insert or update on agent_actions for each row execute function check_same_workspace();
create trigger rep_ws_chk      before insert or update on replies       for each row execute function check_same_workspace();

-- ---------- Signup trigger: every new user gets their own workspace ----------
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare ws uuid;
begin
  insert into workspaces (name) values (coalesce(new.raw_user_meta_data->>'shop_name', 'My shop'))
  returning id into ws;
  insert into members (workspace_id, user_id, role) values (ws, new.id, 'owner');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- ---------- API grants ----------
-- The project is created with "Grant API access to new tables automatically" OFF, so we grant explicitly.
-- anon (logged-out visitors) gets nothing. Logged-in users get only what RLS then filters per workspace.
grant usage on schema public to anon, authenticated, service_role;
grant select, update                 on workspaces    to authenticated;
grant select                         on members       to authenticated;
grant select, insert, update, delete on people        to authenticated;
grant select, insert, update, delete on entries       to authenticated;
grant select, insert, update, delete on payments      to authenticated;
grant select, insert, update, delete on promises      to authenticated;
grant select, insert, update, delete on agent_actions to authenticated;
grant select, insert, update, delete on replies       to authenticated;
grant select, insert, update, delete on activity      to authenticated;
-- Server-only key (cron, admin tasks). Bypasses RLS, so it must never reach the browser.
grant all on all tables in schema public to service_role;
