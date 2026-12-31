-- UnionLinkWare security hardening: auth trigger function
-- handle_new_user is invoked by the auth.users trigger. Client roles do not
-- need direct RPC access; revoking EXECUTE does not detach or disable the trigger.

begin;

revoke all on function public.handle_new_user()
from public, anon, authenticated;

commit;
