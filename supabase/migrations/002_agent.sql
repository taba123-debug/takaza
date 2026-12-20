-- Agent upgrade: remember whether a draft was written by AI or by the built-in template.
-- Run in Supabase SQL Editor after 001_init.sql.
alter table agent_actions
  add column source text not null default 'rules' check (source in ('rules', 'ai'));
