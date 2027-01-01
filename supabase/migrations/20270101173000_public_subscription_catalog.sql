-- Add company-facing subscription packages and product entitlements.
alter table public.subscription_plans
  add column if not exists tagline text,
  add column if not exists display_order integer not null default 0,
  add column if not exists is_public boolean not null default false,
  add column if not exists sales_contact_url text;

alter table public.subscription_plans enable row level security;
drop policy if exists subscription_plans_read_active on public.subscription_plans;
drop policy if exists subscription_plans_public_catalog_read on public.subscription_plans;
create policy subscription_plans_public_catalog_read on public.subscription_plans
for select to anon, authenticated using (active=true and is_public=true);

-- The catalog is platform-managed. No client may change package prices, seats,
-- feature entitlements, active state, or public visibility.
revoke insert,update,delete on public.subscription_plans from anon,authenticated;
grant select on public.subscription_plans to anon,authenticated;

create index if not exists subscription_plans_public_order
on public.subscription_plans(display_order,price) where active=true and is_public=true;
