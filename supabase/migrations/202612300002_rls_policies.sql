-- Match Vertex — Row Level Security and entitlement helpers
-- RLS is defence in depth: Next.js Server Components/Actions also check roles
-- and redact VIP fields before rendering any HTML or RSC payload.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.has_vip_access()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin() or exists (
    select 1 from public.subscriptions s
    where s.user_id = auth.uid()
      and s.status = 'active'
      and (s.ends_at is null or s.ends_at > now())
  );
$$;

alter table public.profiles enable row level security;
alter table public.plans enable row level security;
alter table public.picks enable row level security;
alter table public.subscriptions enable row level security;
alter table public.settlement_audit enable row level security;
alter table public.site_content enable row level security;

-- Profiles
drop policy if exists "profiles_read_own" on public.profiles;
create policy "profiles_read_own" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Plans: public read of active plans, admin read/write of all.
drop policy if exists "plans_public_read_active" on public.plans;
create policy "plans_public_read_active" on public.plans
  for select to anon, authenticated
  using (active or public.is_admin());

drop policy if exists "plans_admin_write" on public.plans;
create policy "plans_admin_write" on public.plans
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Picks base table: direct access is admin-only (or entitled for reads).
-- Public + member reads go through public.published_picks, which redacts VIP
-- tip/market fields at the database layer when has_vip_access() is false.
drop policy if exists "picks_entitled_read" on public.picks;
create policy "picks_entitled_read" on public.picks
  for select to anon, authenticated
  using (public.has_vip_access());

drop policy if exists "picks_admin_write" on public.picks;
create policy "picks_admin_write" on public.picks
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- subscriptions: members read only their own; writes happen server-side with
-- the service role (checkout creation + signed payment webhook activation).
drop policy if exists "subscriptions_read_own" on public.subscriptions;
create policy "subscriptions_read_own" on public.subscriptions
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "subscriptions_admin_update" on public.subscriptions;
create policy "subscriptions_admin_update" on public.subscriptions
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- settlement_audit: immutable, publicly readable for verifiable results.
drop policy if exists "settlement_audit_public_read" on public.settlement_audit;
create policy "settlement_audit_public_read" on public.settlement_audit
  for select to anon, authenticated
  using (true);

-- site_content: public read, admin write.
drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read" on public.site_content
  for select to anon, authenticated
  using (true);

drop policy if exists "site_content_admin_write" on public.site_content;
create policy "site_content_admin_write" on public.site_content
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Redacting view: owner runs as postgres (bypasses base RLS), exposes only
-- published picks and replaces VIP tip/market for non-entitled viewers.
create or replace view public.published_picks as
select
  p.id,
  p.sport,
  p.league,
  p.home_team,
  p.away_team,
  p.kickoff_at,
  case when p.is_vip and not public.has_vip_access() then 'VIP exclusive' else p.market end as market,
  case when p.is_vip and not public.has_vip_access() then null else p.tip end as tip,
  p.odds,
  p.confidence,
  p.is_vip,
  (p.is_vip and not public.has_vip_access()) as locked,
  p.status,
  p.published_at,
  p.settled_at,
  p.result_note
from public.picks p
where p.published_at is not null;

-- Explicit API grants (required when "Grant API access to new tables
-- automatically" is disabled). RLS still governs anon/authenticated access;
-- service_role bypasses RLS and is used only from trusted server code.
grant select on public.profiles to authenticated;
grant select, insert, update on public.plans to authenticated;
grant select on public.plans to anon;
grant select, insert, update on public.picks to authenticated;
grant select on public.picks to anon;
grant select on public.subscriptions to authenticated;
grant insert, update on public.subscriptions to service_role;
grant select on public.subscriptions to service_role;
grant select on public.settlement_audit to anon, authenticated;
grant insert on public.settlement_audit to service_role;
grant select, insert, update on public.site_content to authenticated;
grant select on public.site_content to anon;
grant select on public.site_content to service_role;
grant all on public.profiles to service_role;
grant all on public.plans to service_role;
grant all on public.picks to service_role;
grant all on public.subscriptions to service_role;
grant all on public.settlement_audit to service_role;
grant all on public.site_content to service_role;

grant select on public.published_picks to anon, authenticated, service_role;

-- Admin settlement via service role: records the acting admin in the
-- append-only audit trigger without allowing direct audit mutations.
create or replace function public.mv_settle_pick(
  p_pick_id uuid,
  p_status text,
  p_admin_id uuid,
  p_result_note text default null
) returns public.picks
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pick public.picks;
begin
  if p_status not in ('won', 'lost', 'void') then
    raise exception 'invalid settlement status';
  end if;
  if not exists (
    select 1 from public.profiles where id = p_admin_id and role = 'admin'
  ) then
    raise exception 'admin role required';
  end if;
  perform set_config('mv.admin_id', p_admin_id::text, true);
  update public.picks
     set status = p_status,
         settled_at = now(),
         result_note = coalesce(p_result_note, result_note)
   where id = p_pick_id
  returning * into v_pick;
  if not found then
    raise exception 'pick not found';
  end if;
  return v_pick;
end;
$$;

revoke all on function public.mv_settle_pick(uuid, text, uuid, text)
  from public, anon, authenticated;
grant execute on function public.mv_settle_pick(uuid, text, uuid, text)
  to service_role;

grant usage on schema public to anon, authenticated, service_role;
