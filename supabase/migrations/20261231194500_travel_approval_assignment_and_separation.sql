-- Enforce designated approvers and separation of duties for travel requests.
begin;
create or replace function public.decide_travel_change_request(p_request_id uuid,p_decision text,p_decision_note text default null)
returns boolean language plpgsql security definer set search_path to ''
as $function$
declare v_actor uuid:=(select auth.uid()); v_request public.travel_change_requests%rowtype;
begin
 if v_actor is null then raise exception 'You must be signed in.'; end if;
 if p_decision not in ('approved','denied','needs_clarification') then raise exception 'Invalid travel request decision.'; end if;
 if p_decision in ('denied','needs_clarification') and nullif(trim(coalesce(p_decision_note,'')),'') is null then raise exception 'A decision note is required for this decision.'; end if;
 select * into v_request from public.travel_change_requests where id=p_request_id for update;
 if not found then raise exception 'Travel request not found.'; end if;
 if not private.has_org_permission(v_request.organization_id,'travel.approve') then raise exception 'You do not have delegated travel approval permission.'; end if;
 if v_request.requester_id=v_actor then raise exception 'Separation of duties: you cannot approve or deny your own travel request.'; end if;
 if v_request.assigned_approver_id is not null and v_request.assigned_approver_id<>v_actor then raise exception 'This request is assigned to another authorized approver.'; end if;
 if v_request.status<>'pending' then raise exception 'This request has already been handled or is no longer available.'; end if;
 update public.travel_change_requests set status=p_decision,decided_by=v_actor,decided_at=now(),decision_note=nullif(trim(coalesce(p_decision_note,'')),''),updated_at=now() where id=p_request_id;
 insert into public.audit_events(organization_id,actor_id,event_type,target_type,target_id,before_data,after_data,outcome)
 values(v_request.organization_id,v_actor,'travel_change_request.decided','travel_change_request',v_request.id::text,
 jsonb_build_object('status',v_request.status,'assigned_approver_id',v_request.assigned_approver_id),
 jsonb_build_object('status',p_decision,'decision_note',nullif(trim(coalesce(p_decision_note,'')),'')),'success');
 return true;
end;
$function$;
revoke all on function public.decide_travel_change_request(uuid,text,text) from public,anon;
grant execute on function public.decide_travel_change_request(uuid,text,text) to authenticated;
commit;
