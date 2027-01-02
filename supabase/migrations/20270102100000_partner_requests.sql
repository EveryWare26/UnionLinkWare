create table if not exists public.partner_requests (
  id uuid primary key default gen_random_uuid(),
  company_name text not null check (char_length(company_name) between 2 and 180),
  contact_name text not null check (char_length(contact_name) between 2 and 120),
  contact_email text not null check (char_length(contact_email) between 5 and 320),
  contact_phone text,
  company_website text,
  industry text,
  company_size text,
  city text,
  state_region text,
  partnership_interest text not null check (char_length(partnership_interest) between 10 and 4000),
  status text not null default 'new' check (status in ('new','reviewing','contacted','qualified','closed')),
  email_status text not null default 'pending' check (email_status in ('pending','sent','failed')),
  email_error text,
  source text not null default 'public_partner_form',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  internal_note text
);
create index if not exists partner_requests_created_at_idx on public.partner_requests(created_at desc);
create index if not exists partner_requests_status_created_idx on public.partner_requests(status,created_at desc);
alter table public.partner_requests enable row level security;
revoke all on public.partner_requests from public, anon, authenticated;
grant select, insert, update, delete on public.partner_requests to service_role;
comment on table public.partner_requests is 'Confidential company partnership inquiries. Access only through authenticated, founder-authorized server actions using the service role.';
