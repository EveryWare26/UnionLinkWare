-- Restore the candidate application insert privilege while preserving the existing
-- applicant-ownership, published-posting, and accepted-invitation RLS checks.
GRANT INSERT ON TABLE public.candidate_applications TO authenticated;

-- Keep elevated travel/permission operations in the non-exposed private schema.
-- Public RPC entry points remain SECURITY INVOKER wrappers so existing clients
-- retain their API names while the actual SECURITY DEFINER routines are not
-- directly exposed through the public PostgREST schema.
ALTER FUNCTION public.create_travel_change_request(uuid, jsonb, text) SET SCHEMA private;
ALTER FUNCTION public.decide_travel_change_request(uuid, text, text) SET SCHEMA private;
ALTER FUNCTION public.set_organization_permission(uuid, uuid, text, boolean) SET SCHEMA private;
ALTER FUNCTION public.submit_direct_travel_change(uuid, jsonb, text) SET SCHEMA private;

GRANT USAGE ON SCHEMA private TO authenticated;
REVOKE ALL ON FUNCTION private.create_travel_change_request(uuid, jsonb, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.decide_travel_change_request(uuid, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.set_organization_permission(uuid, uuid, text, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.submit_direct_travel_change(uuid, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.create_travel_change_request(uuid, jsonb, text) TO authenticated;
GRANT EXECUTE ON FUNCTION private.decide_travel_change_request(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION private.set_organization_permission(uuid, uuid, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION private.submit_direct_travel_change(uuid, jsonb, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.create_travel_change_request(
  p_reservation_id uuid,
  p_requested_changes jsonb,
  p_reason text DEFAULT NULL
) RETURNS uuid
LANGUAGE sql
SECURITY INVOKER
SET search_path TO ''
AS $function$
  SELECT private.create_travel_change_request($1, $2, $3);
$function$;

CREATE OR REPLACE FUNCTION public.decide_travel_change_request(
  p_request_id uuid,
  p_decision text,
  p_decision_note text DEFAULT NULL
) RETURNS boolean
LANGUAGE sql
SECURITY INVOKER
SET search_path TO ''
AS $function$
  SELECT private.decide_travel_change_request($1, $2, $3);
$function$;

CREATE OR REPLACE FUNCTION public.set_organization_permission(
  p_organization_id uuid,
  p_user_id uuid,
  p_permission_key text,
  p_granted boolean
) RETURNS boolean
LANGUAGE sql
SECURITY INVOKER
SET search_path TO ''
AS $function$
  SELECT private.set_organization_permission($1, $2, $3, $4);
$function$;

CREATE OR REPLACE FUNCTION public.submit_direct_travel_change(
  p_reservation_id uuid,
  p_requested_changes jsonb,
  p_reason text DEFAULT NULL
) RETURNS uuid
LANGUAGE sql
SECURITY INVOKER
SET search_path TO ''
AS $function$
  SELECT private.submit_direct_travel_change($1, $2, $3);
$function$;

REVOKE ALL ON FUNCTION public.create_travel_change_request(uuid, jsonb, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.decide_travel_change_request(uuid, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.set_organization_permission(uuid, uuid, text, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.submit_direct_travel_change(uuid, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_travel_change_request(uuid, jsonb, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.decide_travel_change_request(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_organization_permission(uuid, uuid, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_direct_travel_change(uuid, jsonb, text) TO authenticated;

COMMENT ON FUNCTION public.create_travel_change_request(uuid, jsonb, text)
  IS 'SECURITY INVOKER RPC wrapper; privileged implementation is isolated in private schema.';
COMMENT ON FUNCTION public.decide_travel_change_request(uuid, text, text)
  IS 'SECURITY INVOKER RPC wrapper; privileged implementation is isolated in private schema.';
COMMENT ON FUNCTION public.set_organization_permission(uuid, uuid, text, boolean)
  IS 'SECURITY INVOKER RPC wrapper; privileged implementation is isolated in private schema.';
COMMENT ON FUNCTION public.submit_direct_travel_change(uuid, jsonb, text)
  IS 'SECURITY INVOKER RPC wrapper; privileged implementation is isolated in private schema.';
