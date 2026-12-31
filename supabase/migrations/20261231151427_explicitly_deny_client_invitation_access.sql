-- Explicitly deny client access to server-only organization invitation records.
-- Trusted server actions use the service role after validating the signed-in actor.
begin;
drop policy if exists organization_invitations_deny_client_access on public.organization_invitations;
create policy organization_invitations_deny_client_access
on public.organization_invitations for all to anon,authenticated
using (false) with check (false);
comment on table public.organization_invitations is
 'Server-only invitation records. RLS intentionally denies client access; trusted server actions use the service role after validating the signed-in actor.';
commit;
