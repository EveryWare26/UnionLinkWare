-- Enforce one pending invitation per organization and normalized email.
-- Expired invitations are revoked first so the partial unique index remains
-- stable and concurrent invitation requests cannot create duplicates.

begin;

update public.organization_invitations
set revoked_at = now()
where accepted_at is null
  and revoked_at is null
  and expires_at <= now();

create unique index if not exists organization_invitations_one_open_per_email
on public.organization_invitations (organization_id, lower(invited_email))
where accepted_at is null and revoked_at is null;

commit;
