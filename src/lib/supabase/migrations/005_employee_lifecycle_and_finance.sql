-- UnionLinkWare Milestone 5: employee lifecycle, onboarding, candidates, and company-card metadata.
-- Apply only after reviewing and testing migrations 001-004 in a development Supabase project.
-- Payment card data is tokenized by an external PCI-compliant processor. Never store PAN or CVV here.

alter table public.organization_memberships
  add column if not exists onboarding_required boolean not null default false,
  add column if not exists onboarding_completed_at timestamptz,
  add column if not exists offboarded_at timestamptz;

create table if not exists public.onboarding_programs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  description text,
  active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, organization_id)
);

create table if not exists public.onboarding_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  program_id uuid not null,
  title text not null,
  instructions text,
  item_type text not null default 'acknowledgment'
    check (item_type in ('training_video','document','presentation','acknowledgment','checklist')),
  storage_path text,
  required boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  constraint onboarding_items_program_org_fk
    foreign key (program_id, organization_id)
    references public.onboarding_programs(id, organization_id) on delete cascade,
  unique (id, organization_id)
);

create table if not exists public.onboarding_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  program_id uuid not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  assigned_by uuid references public.profiles(id) on delete set null,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint onboarding_assignments_program_org_fk
    foreign key (program_id, organization_id)
    references public.onboarding_programs(id, organization_id) on delete cascade,
  unique (program_id, user_id)
);

create table if not exists public.onboarding_item_completions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  assignment_id uuid not null references public.onboarding_assignments(id) on delete cascade,
  item_id uuid not null references public.onboarding_items(id) on delete cascade,
  completed_by uuid not null references public.profiles(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (assignment_id, item_id)
);

create table if not exists public.candidate_postings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  title text not null,
  description text,
  department text,
  location text,
  employment_type text,
  active boolean not null default true,
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (id, organization_id)
);

create table if not exists public.candidate_applications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  posting_id uuid not null,
  applicant_user_id uuid not null references public.profiles(id) on delete cascade,
  position_title text not null,
  written_introduction text,
  resume_storage_path text not null,
  video_storage_path text,
  status text not null default 'submitted'
    check (status in ('submitted','under_review','interview','offer','hired','declined','withdrawn')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint candidate_application_posting_org_fk
    foreign key (posting_id, organization_id)
    references public.candidate_postings(id, organization_id) on delete cascade
);

create table if not exists public.company_payment_cards (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  cardholder_user_id uuid not null references public.profiles(id) on delete restrict,
  processor_customer_ref text not null,
  processor_payment_method_ref text not null,
  brand text,
  last4 char(4),
  exp_month smallint check (exp_month between 1 and 12),
  exp_year smallint,
  status text not null default 'active' check (status in ('active','frozen','revoked')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique (processor_payment_method_ref)
);

alter table public.financial_transactions
  add column if not exists company_payment_card_id uuid references public.company_payment_cards(id) on delete set null,
  add column if not exists merchant_name text,
  add column if not exists merchant_category text,
  add column if not exists merchant_reference text,
  add column if not exists authorized_cardholder_user_id uuid references public.profiles(id) on delete set null,
  add column if not exists occurred_at timestamptz;

create index if not exists onboarding_assignments_user_org_idx
  on public.onboarding_assignments (organization_id, user_id);
create index if not exists candidate_postings_org_active_idx
  on public.candidate_postings (organization_id, active, published_at desc);
create index if not exists candidate_applications_org_status_idx
  on public.candidate_applications (organization_id, status, created_at desc);
create index if not exists company_payment_cards_org_cardholder_idx
  on public.company_payment_cards (organization_id, cardholder_user_id);
create index if not exists financial_transactions_cardholder_idx
  on public.financial_transactions (organization_id, authorized_cardholder_user_id, occurred_at desc);

alter table public.onboarding_programs enable row level security;
alter table public.onboarding_items enable row level security;
alter table public.onboarding_assignments enable row level security;
alter table public.onboarding_item_completions enable row level security;
alter table public.candidate_postings enable row level security;
alter table public.candidate_applications enable row level security;
alter table public.company_payment_cards enable row level security;

create policy onboarding_programs_admin_manage on public.onboarding_programs
for all to authenticated
using (public.has_org_role(organization_id, array['owner','admin']::public.membership_role[]))
with check (public.has_org_role(organization_id, array['owner','admin']::public.membership_role[]));

create policy onboarding_programs_assigned_read on public.onboarding_programs
for select to authenticated using (
  exists (select 1 from public.onboarding_assignments a
    where a.program_id = onboarding_programs.id
      and a.organization_id = onboarding_programs.organization_id
      and a.user_id = (select auth.uid()))
);

create policy onboarding_items_admin_manage on public.onboarding_items
for all to authenticated
using (public.has_org_role(organization_id, array['owner','admin']::public.membership_role[]))
with check (public.has_org_role(organization_id, array['owner','admin']::public.membership_role[]));

create policy onboarding_items_assigned_read on public.onboarding_items
for select to authenticated using (
  exists (select 1 from public.onboarding_assignments a
    where a.program_id = onboarding_items.program_id
      and a.organization_id = onboarding_items.organization_id
      and a.user_id = (select auth.uid()))
);

create policy onboarding_assignments_admin_manage on public.onboarding_assignments
for all to authenticated
using (public.has_org_role(organization_id, array['owner','admin']::public.membership_role[]))
with check (public.has_org_role(organization_id, array['owner','admin']::public.membership_role[]));
create policy onboarding_assignments_self_read on public.onboarding_assignments
for select to authenticated using (user_id = (select auth.uid()));

create policy onboarding_completions_admin_read on public.onboarding_item_completions
for select to authenticated using (public.has_org_role(organization_id, array['owner','admin']::public.membership_role[]));
create policy onboarding_completions_self_read on public.onboarding_item_completions
for select to authenticated using (completed_by = (select auth.uid()));
create policy onboarding_completions_self_insert on public.onboarding_item_completions
for insert to authenticated with check (
  completed_by = (select auth.uid())
  and exists (select 1 from public.onboarding_assignments a
    where a.id = assignment_id and a.organization_id = onboarding_item_completions.organization_id
      and a.user_id = (select auth.uid()))
  and exists (select 1 from public.onboarding_items i
    join public.onboarding_assignments a on a.id = assignment_id
    where i.id = item_id and i.organization_id = onboarding_item_completions.organization_id
      and i.program_id = a.program_id)
);

create policy candidate_postings_public_read on public.candidate_postings
for select to authenticated using (active = true and published_at is not null);
create policy candidate_postings_admin_manage on public.candidate_postings
for all to authenticated
using (public.has_org_role(organization_id, array['owner','admin','manager','employer']::public.membership_role[]))
with check (public.has_org_role(organization_id, array['owner','admin','manager','employer']::public.membership_role[]));

create policy candidate_applications_applicant_read on public.candidate_applications
for select to authenticated using (applicant_user_id = (select auth.uid()));
create policy candidate_applications_applicant_insert on public.candidate_applications
for insert to authenticated with check (
  applicant_user_id = (select auth.uid())
  and exists (select 1 from public.candidate_postings p
    where p.id = posting_id and p.organization_id = candidate_applications.organization_id
      and p.active = true and p.published_at is not null)
);
create policy candidate_applications_hiring_read on public.candidate_applications
for select to authenticated using (
  public.has_org_role(organization_id, array['owner','admin','manager','employer']::public.membership_role[]));
create policy candidate_applications_hiring_update on public.candidate_applications
for update to authenticated
using (public.has_org_role(organization_id, array['owner','admin','manager','employer']::public.membership_role[]))
with check (public.has_org_role(organization_id, array['owner','admin','manager','employer']::public.membership_role[]));

create policy company_payment_cards_admin_read on public.company_payment_cards
for select to authenticated using (
  public.has_org_role(organization_id, array['owner','admin']::public.membership_role[]));
create policy company_payment_cards_cardholder_read on public.company_payment_cards
for select to authenticated using (cardholder_user_id = (select auth.uid())
  and public.is_org_member(organization_id));

drop policy if exists financial_transactions_admin_read on public.financial_transactions;
create policy financial_transactions_admin_read on public.financial_transactions
for select to authenticated using (
  public.has_org_role(organization_id, array['owner','admin']::public.membership_role[]));
create policy financial_transactions_cardholder_read on public.financial_transactions
for select to authenticated using (
  authorized_cardholder_user_id = (select auth.uid())
  and public.is_org_member(organization_id));

-- Keep onboarding gate state synchronized across every assignment for an employee.
create or replace function public.refresh_employee_onboarding_state(
  target_org_id uuid, target_user_id uuid
) returns void language plpgsql security definer set search_path = '' as $$
declare
  has_incomplete boolean;
begin
  select exists (
    select 1 from public.onboarding_assignments a
    where a.organization_id = target_org_id and a.user_id = target_user_id
      and exists (
        select 1 from public.onboarding_items i
        where i.program_id = a.program_id and i.organization_id = a.organization_id
          and i.required = true
          and not exists (select 1 from public.onboarding_item_completions c
            where c.assignment_id = a.id and c.item_id = i.id)
      )
  ) into has_incomplete;
  update public.organization_memberships
  set onboarding_required = has_incomplete,
      onboarding_completed_at = case when has_incomplete then null else now() end
  where organization_id = target_org_id and user_id = target_user_id and active = true;
end;
$$;
revoke all on function public.refresh_employee_onboarding_state(uuid, uuid) from public, anon, authenticated;

create or replace function public.sync_onboarding_assignment()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.refresh_employee_onboarding_state(new.organization_id, new.user_id);
  return new;
end;
$$;
revoke all on function public.sync_onboarding_assignment() from public, anon, authenticated;
drop trigger if exists onboarding_assignment_requires_completion on public.onboarding_assignments;
create trigger onboarding_assignment_requires_completion
after insert or update on public.onboarding_assignments
for each row execute function public.sync_onboarding_assignment();

create or replace function public.sync_onboarding_item_completion()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  target_org_id uuid;
  target_user_id uuid;
begin
  select a.organization_id, a.user_id into target_org_id, target_user_id
  from public.onboarding_assignments a where a.id = new.assignment_id;
  if target_user_id is not null then
    perform public.refresh_employee_onboarding_state(target_org_id, target_user_id);
  end if;
  return new;
end;
$$;
revoke all on function public.sync_onboarding_item_completion() from public, anon, authenticated;
drop trigger if exists onboarding_completion_progress on public.onboarding_item_completions;
create trigger onboarding_completion_progress
after insert on public.onboarding_item_completions
for each row execute function public.sync_onboarding_item_completion();

-- Offboarding revokes employee access to company card records. The payment
-- processor must also receive a server-side revoke request; this trigger alone
-- does not contact the processor. Preserve its reference for company audit/reconciliation.
create or replace function public.revoke_company_cards_on_membership_exit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.active = true and new.active = false then
    update public.company_payment_cards
    set status = 'revoked', revoked_at = coalesce(revoked_at, now())
    where organization_id = new.organization_id
      and cardholder_user_id = new.user_id and status <> 'revoked';
    update public.organization_memberships
    set offboarded_at = now()
    where id = new.id;
  elsif old.active = false and new.active = true then
    update public.organization_memberships set offboarded_at = null where id = new.id;
  end if;
  return new;
end;
$$;
revoke all on function public.revoke_company_cards_on_membership_exit() from public, anon, authenticated;
drop trigger if exists membership_revoke_company_cards on public.organization_memberships;
create trigger membership_revoke_company_cards
after update of active on public.organization_memberships
for each row when (old.active is distinct from new.active)
execute function public.revoke_company_cards_on_membership_exit();
-- Clients may read permitted records only. Sensitive writes (card provisioning,
-- transaction ingestion, application status changes) must use trusted server workflows.
revoke all on public.company_payment_cards from anon, authenticated;
grant select on public.company_payment_cards to authenticated;
revoke insert, update, delete on public.financial_transactions from anon, authenticated;
revoke insert, update, delete on public.candidate_applications from anon, authenticated;
grant select, insert on public.candidate_applications to authenticated;
grant select on public.candidate_postings to authenticated;
grant insert, update, delete on public.candidate_postings to authenticated;
grant update (status, reviewed_by, reviewed_at, updated_at) on public.candidate_applications to authenticated;
revoke insert, update, delete on public.onboarding_programs, public.onboarding_items,
  public.onboarding_assignments, public.onboarding_item_completions from anon, authenticated;
grant select, insert, update, delete on public.onboarding_programs, public.onboarding_items,
  public.onboarding_assignments to authenticated;
grant select, insert on public.onboarding_item_completions to authenticated;

-- No policy or grant stores or exposes primary account numbers or CVVs.