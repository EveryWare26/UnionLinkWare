-- Restrict Supabase OAuth client tokens to the intentionally small ULW AI gateway surface.
-- Normal first-party sessions (without a client_id claim) retain existing RLS behavior.
-- OAuth clients may read only their own profile, memberships, organizations, and approval requests,
-- and may insert only pending external-AI approval requests. All other public-table and storage
-- access is denied for OAuth client tokens. Existing permissive policies remain in force and are
-- further constrained by these RESTRICTIVE policies.

create or replace function private.audit_external_ai_approval_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $audit$
begin
  if nullif(auth.jwt() ->> 'client_id', '') is null
     or new.subject_type not like 'external_ai_%'
     or new.subject_id <> 'mcp_gateway' then
    return new;
  end if;

  insert into public.audit_events
    (organization_id, actor_id, event_type, target_type, target_id, after_data, outcome)
  values
    (
      new.organization_id,
      auth.uid(),
      'external_ai.action_requested',
      'approval_request',
      new.id::text,
      jsonb_build_object(
        'subject_type', new.subject_type,
        'action_summary', new.action_summary,
        'reason', new.reason,
        'status', new.status,
        'oauth_client_id', auth.jwt() ->> 'client_id'
      ),
      'success'
    );

  return new;
end;
$audit$;

revoke all on function private.audit_external_ai_approval_request() from public, anon, authenticated;

drop trigger if exists audit_external_ai_approval_request on public.approval_requests;
create trigger audit_external_ai_approval_request
after insert on public.approval_requests
for each row execute function private.audit_external_ai_approval_request();

do $guard$
declare
  item record;
  select_rule text;
  insert_rule text;
begin
  for item in
    select n.nspname as schema_name, c.relname as table_name
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where c.relkind = 'r'
      and n.nspname in ('public', 'storage')
      and c.relrowsecurity = true
  loop
    if item.schema_name = 'public' and item.table_name = 'profiles' then
      select_rule := $policy$nullif(auth.jwt() ->> 'client_id', '') is null or id = (select auth.uid())$policy$;
    elsif item.schema_name = 'public' and item.table_name = 'organization_memberships' then
      select_rule := $policy$nullif(auth.jwt() ->> 'client_id', '') is null or user_id = (select auth.uid())$policy$;
    elsif item.schema_name = 'public' and item.table_name = 'organizations' then
      select_rule := $policy$nullif(auth.jwt() ->> 'client_id', '') is null or exists (
        select 1 from public.organization_memberships m
        where m.organization_id = organizations.id
          and m.user_id = (select auth.uid()) and m.active = true
      )$policy$;
    elsif item.schema_name = 'public' and item.table_name = 'approval_requests' then
      select_rule := $policy$nullif(auth.jwt() ->> 'client_id', '') is null or requester_id = (select auth.uid())$policy$;
    else
      select_rule := $policy$nullif(auth.jwt() ->> 'client_id', '') is null$policy$;
    end if;

    if item.schema_name = 'public' and item.table_name = 'approval_requests' then
      insert_rule := $policy$nullif(auth.jwt() ->> 'client_id', '') is null or (
        requester_id = (select auth.uid())
        and subject_type like 'external_ai_%'
        and subject_id = 'mcp_gateway'
        and status = 'pending'
      )$policy$;
    else
      insert_rule := $policy$nullif(auth.jwt() ->> 'client_id', '') is null$policy$;
    end if;

    execute format('drop policy if exists ulw_oauth_select_guard on %I.%I', item.schema_name, item.table_name);
    execute format('drop policy if exists ulw_oauth_insert_guard on %I.%I', item.schema_name, item.table_name);
    execute format('drop policy if exists ulw_oauth_update_guard on %I.%I', item.schema_name, item.table_name);
    execute format('drop policy if exists ulw_oauth_delete_guard on %I.%I', item.schema_name, item.table_name);

    execute format(
      'create policy ulw_oauth_select_guard on %I.%I as restrictive for select to authenticated using (%s)',
      item.schema_name, item.table_name, select_rule
    );
    execute format(
      'create policy ulw_oauth_insert_guard on %I.%I as restrictive for insert to authenticated with check (%s)',
      item.schema_name, item.table_name, insert_rule
    );
    execute format(
      'create policy ulw_oauth_update_guard on %I.%I as restrictive for update to authenticated using (nullif(auth.jwt() ->> ''client_id'', '''') is null) with check (nullif(auth.jwt() ->> ''client_id'', '''') is null)',
      item.schema_name, item.table_name
    );
    execute format(
      'create policy ulw_oauth_delete_guard on %I.%I as restrictive for delete to authenticated using (nullif(auth.jwt() ->> ''client_id'', '''') is null)',
      item.schema_name, item.table_name
    );
  end loop;
end;
$guard$;
