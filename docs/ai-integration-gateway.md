# UnionLinkWare AI Integration Gateway

## Preview endpoint

- MCP Streamable HTTP endpoint: `https://www.unionlinkware.com/api/mcp`
- Discovery/status: `GET /api/mcp`
- Protocol version implemented: `2025-03-26`

## Current preview capabilities

The gateway authenticates every request with a delegated UnionLinkWare Supabase access token and runs data queries under that user's identity and existing Row Level Security policies. It never uses a service-role key.

Available tools:

- `ulw_get_my_profile` — reads the caller's own basic profile.
- `ulw_list_my_organizations` — lists the caller's active organization memberships and roles.
- `ulw_request_organization_action` — creates a pending record in the existing ULW approval queue for a reservation, expense report, schedule, profile, resource, or other request.

The action-request tool does **not** execute changes. An authorized ULW approver must review the request inside ULW. This prevents an external model from bypassing existing company permissions or silently changing financial, employee, or operational records.

## Security boundaries

- No service-role key or database password is accepted from an AI client.
- Supabase validates the delegated access token.
- Reads and approval-request creation run under the caller's Supabase identity and RLS.
- Organization membership is checked before an approval request is submitted.
- Requests are size-limited and action types are allowlisted.
- Financial transactions, payment cards, employee permissions, HR records, and other sensitive operations are not exposed as direct-write tools.

## Not yet enabled

This is the first secure MCP gateway milestone, not the complete external-platform connection experience. OAuth 2.1 authorization-code flow, dynamic client registration, consent/revocation UI, per-organization tool scopes, platform identity attribution, rate limiting, and direct execution of specifically approved low-risk actions remain follow-up work. Until OAuth and connection management are implemented, do not publish a delegated access token in a shared prompt, browser URL, or public configuration.

## Release validation

Before broad availability, test:
- invalid and expired tokens;
- cross-organization access attempts;
- inactive memberships;
- read and insert behavior under RLS;
- oversized and malformed JSON-RPC requests;
- duplicate/retried approval requests;
- external client interoperability with Streamable HTTP;
- OAuth consent, scope enforcement, revocation, and audit attribution before enabling those features.
