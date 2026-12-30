-- UnionLinkWare Milestone 6: company-sponsored candidate portal invitations.
-- Depends on organization_memberships and organizations from prior migrations.
-- Candidate access is separate from organization membership and never grants employee permissions.

create table if not exists public.candidate_portal_invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  invited_email text not null,
  token_hash text not null unique,
  invited_by uuid not null references public.profiles(id) on delete restrict,
  accepted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  revoked_at timestamptz,
  constraint candidate_portal_invited_email_lowercase check (invited_email = lower(trim(invited_email))),
  constraint candidate_portal_token_hash_format check (token_hash ~ '^[a-f0-9]{64}$'),
  constraint candidate_portal_acceptance_pair check (
    (accepted_at is null and accepted_by is null)
    or (accepted_at is not null and accepted_by is not null)
  )
);

create index if not exists candidate_portal_invites_org_created_idx
  on public.candidate_portal_invitations (organization_id, created_at desc);
create index if not exists candidate_portal_invites_email_pending_idx
  on public.candidate_portal_invitations (invited_email, expires_at)
  where accepted_at is null and revoked_at is null;

alter table public.candidate_portal_invitations enable row level security;

-- Invited candidates can see only their own accepted invitation record.
create policy candidate_portal_invites_self_read
on public.candidate_portal_invitations
for select to authenticated
using (accepted_by = (select auth.uid()) and accepted_at is not null and revoked_at is null);

-- No direct client writes: trusted server actions use the Supabase service role
-- after verifying the sender's active organization membership and invite token.
revoke all on public.candidate_portal_invitations from anon, authenticated;
grant select on public.candidate_portal_invitations to authenticated;

comment on table public.candidate_portal_invitations is
  'Company-sponsored candidate portal access. This table does not create organization membership or employee permissions.';
