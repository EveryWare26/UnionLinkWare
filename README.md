# UnionLinkWare

**Connecting Companies to Communities.**

A production-oriented foundation for UnionLinkWare, with EveryWare AI as its integrated assistant.

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase (PostgreSQL + Auth)
- GitHub for source control

## Included in this milestone
- Sophisticated responsive dashboard shell
- Company Overview
- Employee Directory preview
- Approval Center preview
- Financial Security & Transaction Management Center preview
- EveryWare AI workspace preview
- Supabase SQL foundation with role-aware tables and audit events
- Supabase Auth sign-in, account registration, sign-out, and session refresh
- Organization-scoped Row Level Security policies for core tables
- Separate restricted storage for employee birthdays and emergency contacts
- Environment template and setup instructions

This is a starter foundation, not a production-ready deployment. Real authentication, authorization policies, payment processing, integrations, and security testing must be completed before real employee, financial, or payment data is used.

## Setup
1. Install Node.js 20.9+.
2. Create a Next.js app or merge these files into an existing Next.js App Router project.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and publishable key.
5. For a **new, empty development Supabase project only**, review and apply the SQL files in this order from `src/lib/supabase/migrations/`:
   - `001_initial_schema.sql`
   - `002_auth_and_rls_policies.sql`
   - `003_organization_profile.sql`

   **Do not run these baseline migrations against an existing or production database without first comparing its schema and migration history.** The live UnionLinkWare database currently contains additional objects that are not yet represented in this repository's migration files.
6. In Supabase Authentication settings, configure the site URL and allowed redirect URLs for your local and deployed app. Enable email confirmation for account registration.
7. Start locally:
   ```bash
   npm run dev
   ```

## Supabase environment
`NEXT_PUBLIC_SUPABASE_URL` should be your project URL.
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` should be the publishable key.

Never put a Supabase `service_role` secret in browser-accessible code or commit secrets to GitHub.

## Important access setup
- New registrations create an authenticated user and a basic profile, but do not grant organization membership or administrator privileges.
- Organization creation and the first owner assignment must be completed through a controlled administrative bootstrap process. Do not expose an open public “become admin” path.
- RLS policies are a baseline and still require tests with multiple users and organizations before production.
- Employee birthdays and emergency contacts are moved into `employee_private_details`; only the employee and organization owners/admins can read them under the current policy.
- Finance records are read-only to organization owners/admins from the browser. Payment writes must be implemented in trusted server-side workflows.

## Next implementation milestones
1. Build a controlled organization and first-owner onboarding process.
2. Add tested server-side role/permission checks and employee directory workflows.
3. Implement approval decisions and immutable audit workflows.
4. Integrate a PCI-compliant payment processor using hosted/tokenized payment capture.
5. Connect calendar, travel, and other external services only after credentials and permissions are configured.
6. Add automated security tests, monitoring, backups, and deployment configuration.
