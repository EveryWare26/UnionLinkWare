-- UnionLinkWare: company-selected existing-card program foundation.
-- This migration records the company's choice to use cards already issued by its bank.
-- It deliberately does NOT collect card numbers, CVVs, or scan images. Secure card
-- capture/tokenization and card provisioning must be supplied by an approved provider.
--
-- Apply after the existing company-card and finance-permission migrations.

create table if not exists public.organization_card_program_settings (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  card_program_mode text not null default 'existing_company_cards'
    check (card_program_mode = 'existing_company_cards'),
  provider_status text not null default 'provider_required'
    check (provider_status in ('provider_required','pending','connected','disabled')),
  provider_name text,
  configured_by uuid references public.profiles(id) on delete set null,
  configured_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint existing_card_provider_name_required
    check (provider_status <> 'connected' or nullif(btrim(provider_name), '') is not null)
);

comment on table public.organization_card_program_settings is
  'Organization-level choice to use existing bank-issued company cards. Provider connection is separate and must be verified server-side.';
comment on column public.organization_card_program_settings.provider_status is
  'provider_required means the company choice is saved but secure provider tokenization/authorization is not yet connected.';

alter table public.organization_card_program_settings enable row level security;

drop policy if exists organization_card_program_settings_finance_read
  on public.organization_card_program_settings;
create policy organization_card_program_settings_finance_read
  on public.organization_card_program_settings
  for select to authenticated
  using (
    private.has_org_role(organization_id, array['owner','admin']::public.membership_role[])
    or private.has_org_permission(organization_id, 'finance.manage')
  );

-- Only authorized finance administrators can choose the existing-card program.
-- The client cannot mark a provider connected; that status requires a future
-- server-side provider verification flow.
create or replace function public.choose_existing_company_cards(
  p_organization_id uuid
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := (select auth.uid());
begin
  if actor is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if not (
    private.has_org_role(
      p_organization_id,
      array['owner','admin']::public.membership_role[]
    )
    or private.has_org_permission(p_organization_id, 'finance.manage')
  ) then
    raise exception 'Finance management permission required' using errcode = '42501';
  end if;

  insert into public.organization_card_program_settings (
    organization_id,
    card_program_mode,
    provider_status,
    provider_name,
    configured_by,
    configured_at,
    updated_at
  ) values (
    p_organization_id,
    'existing_company_cards',
    'provider_required',
    null,
    actor,
    now(),
    now()
  )
  on conflict (organization_id) do update
    set card_program_mode = 'existing_company_cards',
        provider_status = case
          when public.organization_card_program_settings.provider_status = 'connected'
            then 'connected'
          else 'provider_required'
        end,
        provider_name = case
          when public.organization_card_program_settings.provider_status = 'connected'
            then public.organization_card_program_settings.provider_name
          else null
        end,
        configured_by = actor,
        configured_at = now(),
        updated_at = now();

  insert into public.audit_events (
    organization_id,
    actor_id,
    event_type,
    target_type,
    target_id,
    after_data,
    outcome
  ) values (
    p_organization_id,
    actor,
    'company_card_program_selected',
    'organization_card_program_settings',
    p_organization_id::text,
    jsonb_build_object(
      'card_program_mode', 'existing_company_cards',
      'provider_status', 'provider_required'
    ),
    'success'
  );
end;
$$;

revoke all on function public.choose_existing_company_cards(uuid) from public, anon;
grant execute on function public.choose_existing_company_cards(uuid) to authenticated;
