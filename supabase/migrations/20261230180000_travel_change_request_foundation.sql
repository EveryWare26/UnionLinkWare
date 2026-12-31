-- UnionLinkWare travel reservation change request foundation.
-- This migration records employee/admin requests only. It does not modify provider bookings.
create table if not exists public.travel_reservations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  traveler_user_id uuid not null references public.profiles(id) on delete restrict,
  reservation_type text not null check (reservation_type in ('flight','hotel')),
  provider_name text,
  booking_reference text,
  status text not null default 'confirmed'
    check (status in ('draft','confirmed','cancelled','completed')),
  itinerary jsonb not null default '{}'::jsonb
    check (jsonb_typeof(itinerary) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists travel_reservations_org_traveler_idx
  on public.travel_reservations (organization_id, traveler_user_id, created_at desc);

create table if not exists public.travel_change_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  reservation_id uuid not null references public.travel_reservations(id) on delete restrict,
  requester_id uuid not null references public.profiles(id) on delete restrict,
  traveler_user_id uuid not null references public.profiles(id) on delete restrict,
  change_type text not null check (change_type in ('flight','hotel')),
  requested_changes jsonb not null default '{}'::jsonb
    check (jsonb_typeof(requested_changes) = 'object'),
  reason text,
  status text not null default 'pending'
    check (status in ('pending','approved','denied','needs_clarification','submitted','completed','manual_review','cancelled')),
  decided_by uuid references public.profiles(id) on delete set null,
  decision_note text,
  decided_at timestamptz,
  provider_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint travel_change_reservation_scope_fk
    foreign key (reservation_id, organization_id, traveler_user_id)
    references public.travel_reservations (id, organization_id, traveler_user_id)
);

create index if not exists travel_change_requests_org_status_idx
  on public.travel_change_requests (organization_id, status, created_at desc);

alter table public.travel_reservations enable row level security;
alter table public.travel_change_requests enable row level security;

drop policy if exists travel_reservations_select_scoped on public.travel_reservations;
create policy travel_reservations_select_scoped
on public.travel_reservations for select to authenticated
using (
  traveler_user_id = (select auth.uid())
  or public.has_org_role(organization_id, array['owner','admin','manager']::public.membership_role[])
);

drop policy if exists travel_change_requests_select_scoped on public.travel_change_requests;
create policy travel_change_requests_select_scoped
on public.travel_change_requests for select to authenticated
using (
  requester_id = (select auth.uid())
  or traveler_user_id = (select auth.uid())
  or public.has_org_role(organization_id, array['owner','admin','manager']::public.membership_role[])
);

drop policy if exists travel_change_requests_insert_self on public.travel_change_requests;
create policy travel_change_requests_insert_self
on public.travel_change_requests for insert to authenticated
with check (
  requester_id = (select auth.uid())
  and traveler_user_id = (select auth.uid())
  and exists (
    select 1 from public.organization_memberships m
    where m.organization_id = travel_change_requests.organization_id
      and m.user_id = (select auth.uid())
      and m.active = true
  )
  and exists (
    select 1 from public.travel_reservations r
    where r.id = travel_change_requests.reservation_id
      and r.organization_id = travel_change_requests.organization_id
      and r.traveler_user_id = (select auth.uid())
      and r.reservation_type = travel_change_requests.change_type
      and r.status = 'confirmed'
  )
);

drop policy if exists travel_change_requests_admin_update on public.travel_change_requests;
create policy travel_change_requests_admin_update
on public.travel_change_requests for update to authenticated
using (
  public.has_org_role(organization_id, array['owner','admin','manager']::public.membership_role[])
)
with check (
  public.has_org_role(organization_id, array['owner','admin','manager']::public.membership_role[])
);

grant select on public.travel_reservations to authenticated;
grant select, insert, update on public.travel_change_requests to authenticated;
