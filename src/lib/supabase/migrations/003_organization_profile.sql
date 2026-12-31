
-- UnionLinkWare Milestone 3: Organization Profile

alter table public.organizations
  add column if not exists legal_name text,
  add column if not exists business_type text,
  add column if not exists website text,
  add column if not exists phone text,
  add column if not exists email text,
  add column if not exists logo_url text,
  add column if not exists address_line_1 text,
  add column if not exists address_line_2 text,
  add column if not exists city text,
  add column if not exists region text,
  add column if not exists postal_code text,
  add column if not exists country text,
  add column if not exists description text,
  add column if not exists mission text,
  add column if not exists updated_at timestamptz
    not null default now();

-- Only organization owners and administrators can edit company records.
drop policy if exists "organizations_admin_update"
on public.organizations;

create policy "organizations_admin_update"
on public.organizations
for update
to authenticated
using (
  public.has_org_role(
    id,
    array['owner','admin']::public.membership_role[]
  )
)
with check (
  public.has_org_role(
    id,
    array['owner','admin']::public.membership_role[]
  )
);

-- Maintain modification timestamps.
create or replace function public.set_organizations_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists organizations_set_updated_at
on public.organizations;

create trigger organizations_set_updated_at
before update on public.organizations
for each row
execute function public.set_organizations_updated_at();
