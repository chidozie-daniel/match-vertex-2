-- Match Vertex — initial schema
-- Core domain: profiles, plans, picks, subscriptions, settlement_audit, site_content.
-- All timestamps are timestamptz; kickoff is stored as an absolute UTC instant.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  contact text not null default '',
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.plans (
  id text primary key,
  name text not null,
  price numeric(12, 2) not null check (price >= 0),
  currency text not null check (currency in ('UGX', 'USD')),
  duration_days integer not null check (duration_days > 0),
  features text[] not null default '{}',
  active boolean not null default true,
  popular boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.picks (
  id uuid primary key default gen_random_uuid(),
  sport text not null default 'football',
  league text not null,
  home_team text not null,
  away_team text not null,
  kickoff_at timestamptz not null,
  market text not null,
  tip text not null,
  odds numeric(6, 2) not null check (odds > 1.00),
  confidence integer not null check (confidence between 1 and 99),
  is_vip boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'won', 'lost', 'void')),
  published_at timestamptz,
  settled_at timestamptz,
  result_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id text not null references public.plans(id),
  status text not null default 'pending'
    check (status in ('pending', 'active', 'expired', 'failed', 'refunded')),
  starts_at timestamptz,
  ends_at timestamptz,
  payment_ref text not null unique,
  provider text not null default 'flutterwave',
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create table if not exists public.settlement_audit (
  id uuid primary key default gen_random_uuid(),
  pick_id uuid not null references public.picks(id) on delete restrict,
  previous_status text not null,
  new_status text not null,
  admin_id uuid references public.profiles(id) on delete set null,
  settled_at timestamptz not null default now()
);

create table if not exists public.site_content (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

create index if not exists picks_published_kickoff_idx
  on public.picks (published_at, kickoff_at);
create index if not exists picks_settled_idx
  on public.picks (settled_at) where status <> 'pending';
create index if not exists subscriptions_user_status_idx
  on public.subscriptions (user_id, status);
create index if not exists settlement_audit_pick_idx
  on public.settlement_audit (pick_id, settled_at);

-- Create a profile whenever Supabase Auth creates a user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, contact)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.phone, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep updated_at current on picks.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists picks_touch_updated_at on public.picks;
create trigger picks_touch_updated_at
  before update on public.picks
  for each row execute function public.touch_updated_at();

-- Append-only settlement audit: every status change after settlement is recorded.
create or replace function public.log_pick_settlement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status <> old.status and new.status <> 'pending' then
    insert into public.settlement_audit (pick_id, previous_status, new_status, admin_id)
    values (
      new.id,
      old.status,
      new.status,
      coalesce(auth.uid(), nullif(current_setting('mv.admin_id', true), '')::uuid)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists picks_log_settlement on public.picks;
create trigger picks_log_settlement
  after update of status on public.picks
  for each row execute function public.log_pick_settlement();

create or replace function public.prevent_audit_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'settlement_audit is append-only';
end;
$$;

drop trigger if exists settlement_audit_immutable on public.settlement_audit;
create trigger settlement_audit_immutable
  before update or delete on public.settlement_audit
  for each row execute function public.prevent_audit_mutation();
