# UnionLinkWare AI Integration Gateway

## MCP endpoint

`https://wfhzhmyqgdqswabgkyft.supabase.co/functions/v1/mcp`

This is a Streamable HTTP MCP server using the official MCP TypeScript server package and Supabase OAuth protected-resource middleware. MCP clients discover the authorization server through the protected-resource metadata challenge.

## OAuth setup

`supabase/config.toml` configures:
- OAuth 2.1 authorization-code flow with PKCE.
- Consent screen at `https://www.unionlinkware.com/oauth/consent`.
- Dynamic client registration for compatible MCP clients.
- JWT gateway verification disabled at the Edge Function gateway only; the function validates delegated user tokens using Supabase Auth middleware.

The OAuth server and dynamic client registration must also be enabled in Supabase Authentication settings. The project must use an asymmetric JWT signing key for the recommended OAuth/MCP token-validation path. Do not rotate signing keys without a planned session/integration impact review.

Supabase documents its OAuth 2.1 authorization server as beta. Enable it only after reviewing the current Supabase release status and testing the full flow in a non-production environment.

## Available tools

- `ulw_get_my_profile`: caller's own basic profile.
- `ulw_list_my_organizations`: caller's own active memberships and organization names.
- `ulw_list_my_ai_action_requests`: caller's own history of external AI requests.
- `ulw_request_organization_action`: submits a pending request for ULW approver review. It never executes or approves the requested change.

## OAuth-client RLS isolation

The migration adds restrictive policies to every RLS-enabled public and storage table. Tokens carrying an OAuth `client_id` claim are limited to their own profile, memberships, organization rows for their memberships, and their own approval requests. Only pending external-AI approval request inserts are permitted. Updates, deletes, unrelated table reads/writes, and Storage access are denied for OAuth clients. First-party sessions without a `client_id` claim retain existing RLS behavior.

A database trigger writes each external AI action request to the ULW audit log with the OAuth client ID. A companion migration blocks OAuth-client tokens from invoking existing privileged SECURITY DEFINER business RPCs that bypass ordinary row-level policies.

## Consent and revocation

- `/oauth/consent` identifies the requesting app, redirect address, and requested standard identity scopes before approval/denial.
- `/api/oauth/decision` validates same-origin form submissions and delegates approval/denial to Supabase Auth.
- `/settings/connected-apps` lists authorized OAuth grants and revokes a grant by client ID.
- The Connected AI Applications page is linked in the main ULW workspace navigation.

## Activation and verification checklist

1. Review and apply both OAuth-client isolation and privileged-RPC guard migrations to the target database.
2. Verify JWT signing-key algorithm; plan any migration from HS256 to ES256/RS256 before OAuth enablement.
3. Enable OAuth 2.1 Server and dynamic client registration in Supabase Authentication settings.
4. Set Site URL to `https://www.unionlinkware.com` and authorization path to `/oauth/consent`.
5. Deploy the Supabase `mcp` Edge Function and push the function configuration.
6. Test OAuth PKCE, dynamic registration, consent approval/denial, grants listing and revocation.
7. Test direct REST and RPC bypass attempts: OAuth tokens must not read coworkers, finance, card, HR, expense, travel, storage or other users' approval requests, and must not update/delete/approve anything.
8. Test first-party ULW sessions retain normal permissions.
9. Verify an external AI approval request creates exactly one pending approval record and one audit event.
10. Verify compatibility using MCP Inspector and target client platforms before enabling general availability.
