-- UnionLinkWare initial schema foundation.
-- Apply only after reviewing in a non-production Supabase project.
create extension if not exists pgcrypto;

create type public.membership_role as enum ('owner','admin','manager','employee','student','employer','counselor','viewer');
create type public.approval_status as enum ('pending','approved','denied','needs_clarification','cancelled');
create type public.transaction_status as enum ('pending','completed','failed','refunded','disputed');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  work_email text,
  job_title text,
  work_phone text,
  work_location text,
  birthday date,
  emergency_contact_name text,
  emergency_contact_phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.membership_role not null default 'employee',
  department text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table public.approval_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  requester_id uuid not null references public.profiles(id),
  subject_type text not null,
  subject_id text not null,
  action_summary text not null,
  reason text,
  status public.approval_status not null default 'pending',
  decided_by uuid references public.profiles(id),
  decision_note text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete set null,
  actor_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  target_type text,
  target_id text,
  before_data jsonb,
  after_data jsonb,
  outcome text not null,
  created_at timestamptz not null default now()
);

create table public.financial_transactions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  processor_reference text,
  amount numeric(12,2) not null check (amount >= 0),
  currency char(3) not null default 'USD',
  status public.transaction_status not null default 'pending',
  receipt_reference text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- Do not add PAN/card-number or CVV columns. Store processor references/tokens only.
-- RLS must be enabled and policies added before exposing any table to client roles.
alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.approval_requests enable row level security;
alter table public.audit_events enable row level security;
alter table public.financial_transactions enable row level security;

-- Intentionally no permissive policies in this foundation migration.
-- Until scoped policies are implemented, client access is denied by RLS.
