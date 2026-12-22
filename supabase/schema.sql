<<<<<<< HEAD
-- Hibret Software Solutions - shared Postgres schema (Supabase)
-- Both the portal backend and the website backend use this database.
-- The backends create these tables on startup if they are missing,
-- so running this file is optional. Run it directly only if you want
-- to set up the tables by hand (uses DIRECT_URL, session mode).

create extension if not exists pgcrypto;

-- ---------- Website forms ----------

=======
-- Hibret Software Solutions - Supabase schema
-- Run this in the Supabase SQL editor before starting the API.

create extension if not exists pgcrypto;

>>>>>>> origin/main
create table if not exists public.project_plans (
  id uuid primary key default gen_random_uuid(),
  need text not null check (char_length(need) between 1 and 4000),
  services text[] not null default '{}',
  similar_work text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contact', 'career', 'learning')),
  name text not null check (char_length(name) between 1 and 160),
  email text not null check (char_length(email) between 3 and 254),
  phone text,
  subject text,
  city text,
  interest text,
  age_group text,
  programme text,
  portfolio_url text,
  message text,
  created_at timestamptz not null default now()
);

create table if not exists public.course_notifications (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) between 3 and 254),
  courses text[] not null default '{}',
  created_at timestamptz not null default now()
);

<<<<<<< HEAD
-- ---------- Published website content (portal -> website) ----------

create table if not exists public.site_content (
  id integer primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- Portal workspace data ----------

create table if not exists public.portal_state (
  id integer primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

=======
>>>>>>> origin/main
create index if not exists messages_kind_created_at_idx
  on public.messages (kind, created_at desc);

create index if not exists project_plans_created_at_idx
  on public.project_plans (created_at desc);

create index if not exists course_notifications_created_at_idx
  on public.course_notifications (created_at desc);

-- The browser never talks to these tables directly.
-- Row level security is on and no public policies exist.
<<<<<<< HEAD
-- The backends connect as the postgres role, which bypasses RLS.
alter table public.project_plans enable row level security;
alter table public.messages enable row level security;
alter table public.course_notifications enable row level security;
alter table public.site_content enable row level security;
alter table public.portal_state enable row level security;
=======
-- The NestJS API uses the service role key, which bypasses RLS.
alter table public.project_plans enable row level security;
alter table public.messages enable row level security;
alter table public.course_notifications enable row level security;
>>>>>>> origin/main

revoke all on public.project_plans from anon, authenticated;
revoke all on public.messages from anon, authenticated;
revoke all on public.course_notifications from anon, authenticated;
<<<<<<< HEAD
revoke all on public.site_content from anon, authenticated;
revoke all on public.portal_state from anon, authenticated;
=======
>>>>>>> origin/main
