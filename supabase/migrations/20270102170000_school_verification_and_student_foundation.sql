begin;

create table if not exists public.school_verifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  school_handle text not null,
  institutional_domain text not null,
  verified_email text not null,
  verified_by uuid not null references auth.users(id) on delete restrict,
  status text not null default 'verified' check (status in ('verified','suspended')),
  verified_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint school_domain_format check (institutional_domain = lower(institutional_domain) and institutional_domain !~ '[@/[:space:]]')
);

create or replace function private.validate_school_verification()
returns trigger language plpgsql security definer set search_path=''
as $$
declare v_slug text; v_email text; v_confirmed timestamptz;
begin
  select lower(o.slug) into v_slug from public.organizations o where o.id=new.organization_id;
  select lower(u.email),u.email_confirmed_at into v_email,v_confirmed
    from auth.users u where u.id=(select auth.uid());
  if v_slug is null or lower(trim(new.school_handle)) <> v_slug then
    raise exception 'School handle must exactly match the organization handle.';
  end if;
  if v_email is null or v_confirmed is null then
    raise exception 'Verify your institutional email address before registering the school.';
  end if;
  if split_part(v_email,'@',2) <> lower(trim(new.institutional_domain)) then
    raise exception 'Your verified email domain must exactly match the claimed institutional domain.';
  end if;
  if new.verified_by <> (select auth.uid()) then
    raise exception 'Verification must be submitted by the signed-in organization administrator.';
  end if;
  new.school_handle := v_slug;
  new.institutional_domain := lower(trim(new.institutional_domain));
  new.verified_email := v_email;
  new.status := 'verified';
  new.verified_at := now();
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists school_verification_validate on public.school_verifications;
create trigger school_verification_validate before insert or update on public.school_verifications
for each row execute function private.validate_school_verification();

create table if not exists public.school_student_profiles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  student_user_id uuid not null references auth.users(id) on delete cascade,
  student_number text,
  grade_level text,
  homeroom text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id,student_user_id),
  unique (organization_id,student_number)
);

create table if not exists public.school_classes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  class_name text not null,
  course_code text,
  teacher_user_id uuid not null references auth.users(id) on delete restrict,
  room text,
  weekdays text[] not null default array[]::text[],
  starts_at time,
  ends_at time,
  term_name text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (weekdays <@ array['mon','tue','wed','thu','fri','sat','sun']::text[]),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table if not exists public.school_class_enrollments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  class_id uuid not null references public.school_classes(id) on delete cascade,
  student_user_id uuid not null references auth.users(id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (class_id,student_user_id)
);

create table if not exists public.school_grade_entries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  class_id uuid not null references public.school_classes(id) on delete cascade,
  student_user_id uuid not null references auth.users(id) on delete cascade,
  assignment_name text not null,
  category text,
  score numeric(7,2),
  max_score numeric(7,2),
  letter_grade text,
  feedback text,
  graded_at timestamptz not null default now(),
  entered_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (score is null or score >= 0),
  check (max_score is null or max_score > 0),
  check (score is null or max_score is null or score <= max_score)
);

create table if not exists public.school_lunch_accounts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  student_user_id uuid not null references auth.users(id) on delete cascade,
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  balance numeric(12,2) not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now(),
  unique (organization_id,student_user_id)
);

create table if not exists public.school_lunch_transactions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  account_id uuid not null references public.school_lunch_accounts(id) on delete cascade,
  student_user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(12,2) not null check (amount <> 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  transaction_type text not null check (transaction_type in ('credit','debit','adjustment')),
  description text not null,
  reference text,
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table if not exists public.school_student_emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  student_user_id uuid not null references auth.users(id) on delete cascade,
  contact_name text not null,
  relationship text,
  phone text not null,
  email text,
  priority smallint not null default 1 check (priority between 1 and 5),
  evacuation_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists school_classes_org_teacher_schedule_idx on public.school_classes(organization_id,teacher_user_id,active);
create index if not exists school_class_enrollments_student_idx on public.school_class_enrollments(organization_id,student_user_id,active);
create index if not exists school_grade_entries_student_idx on public.school_grade_entries(organization_id,student_user_id,graded_at desc);
create index if not exists school_lunch_transactions_student_idx on public.school_lunch_transactions(organization_id,student_user_id,created_at desc);

create or replace function private.ulw_school_is_verified(p_org uuid)
returns boolean language sql stable security definer set search_path=''
as $$ select exists(select 1 from public.school_verifications v where v.organization_id=p_org and v.status='verified') $$;

create or replace function private.ulw_school_is_admin(p_org uuid)
returns boolean language sql stable security definer set search_path=''
as $$ select private.ulw_school_is_verified(p_org) and private.has_org_role(p_org,array['owner'::public.membership_role,'admin'::public.membership_role]) $$;

create or replace function private.ulw_school_can_teach_class(p_org uuid,p_class uuid)
returns boolean language sql stable security definer set search_path=''
as $$
 select private.ulw_school_is_verified(p_org) and exists(
  select 1 from public.school_classes c
  join public.organization_memberships m on m.organization_id=c.organization_id and m.user_id=c.teacher_user_id and m.active=true
  where c.id=p_class and c.organization_id=p_org and c.teacher_user_id=(select auth.uid()) and c.active=true
 )
 or private.ulw_school_is_admin(p_org)
$$;

create or replace function private.ulw_school_can_access_student(p_org uuid,p_student uuid)
returns boolean language sql stable security definer set search_path=''
as $$
 select private.ulw_school_is_verified(p_org) and (
  p_student=(select auth.uid())
  or private.ulw_school_is_admin(p_org)
  or exists(
   select 1 from public.school_class_enrollments e
   join public.school_classes c on c.id=e.class_id and c.organization_id=e.organization_id
   join public.organization_memberships m on m.organization_id=c.organization_id and m.user_id=c.teacher_user_id and m.active=true
   where e.organization_id=p_org and e.student_user_id=p_student and e.active=true
     and c.teacher_user_id=(select auth.uid()) and c.active=true
  )
 )
$$;

revoke all on function private.validate_school_verification() from public,anon,authenticated;
revoke all on function private.ulw_school_is_verified(uuid) from public,anon;
revoke all on function private.ulw_school_is_admin(uuid) from public,anon;
revoke all on function private.ulw_school_can_teach_class(uuid,uuid) from public,anon;
revoke all on function private.ulw_school_can_access_student(uuid,uuid) from public,anon;
grant execute on function private.ulw_school_is_verified(uuid) to authenticated;
grant execute on function private.ulw_school_is_admin(uuid) to authenticated;
grant execute on function private.ulw_school_can_teach_class(uuid,uuid) to authenticated;
grant execute on function private.ulw_school_can_access_student(uuid,uuid) to authenticated;

alter table public.school_verifications enable row level security;
alter table public.school_student_profiles enable row level security;
alter table public.school_classes enable row level security;
alter table public.school_class_enrollments enable row level security;
alter table public.school_grade_entries enable row level security;
alter table public.school_lunch_accounts enable row level security;
alter table public.school_lunch_transactions enable row level security;
alter table public.school_student_emergency_contacts enable row level security;

drop policy if exists school_verifications_admin_read on public.school_verifications;
create policy school_verifications_admin_read on public.school_verifications for select to authenticated using(private.has_org_role(organization_id,array['owner'::public.membership_role,'admin'::public.membership_role]));
drop policy if exists school_verifications_admin_submit on public.school_verifications;
create policy school_verifications_admin_submit on public.school_verifications for insert to authenticated with check(private.has_org_role(organization_id,array['owner'::public.membership_role,'admin'::public.membership_role]) and verified_by=(select auth.uid()));
drop policy if exists school_verifications_admin_update on public.school_verifications;
create policy school_verifications_admin_update on public.school_verifications for update to authenticated using(private.has_org_role(organization_id,array['owner'::public.membership_role,'admin'::public.membership_role])) with check(private.has_org_role(organization_id,array['owner'::public.membership_role,'admin'::public.membership_role]));

drop policy if exists school_students_select_scoped on public.school_student_profiles;
create policy school_students_select_scoped on public.school_student_profiles for select to authenticated using(private.ulw_school_can_access_student(organization_id,student_user_id));
drop policy if exists school_students_admin_manage on public.school_student_profiles;
create policy school_students_admin_manage on public.school_student_profiles for all to authenticated using(private.ulw_school_is_admin(organization_id)) with check(private.ulw_school_is_admin(organization_id) and exists(select 1 from public.organization_memberships m where m.organization_id=school_student_profiles.organization_id and m.user_id=school_student_profiles.student_user_id and m.role='student'::public.membership_role and m.active=true));

drop policy if exists school_classes_member_read on public.school_classes;
create policy school_classes_member_read on public.school_classes for select to authenticated using(private.ulw_school_is_verified(organization_id) and private.is_org_member(organization_id));
drop policy if exists school_classes_admin_manage on public.school_classes;
create policy school_classes_admin_manage on public.school_classes for all to authenticated using(private.ulw_school_is_admin(organization_id)) with check(private.ulw_school_is_admin(organization_id) and exists(select 1 from public.organization_memberships m where m.organization_id=school_classes.organization_id and m.user_id=school_classes.teacher_user_id and m.active=true));
drop policy if exists school_enrollments_select_scoped on public.school_class_enrollments;
create policy school_enrollments_select_scoped on public.school_class_enrollments for select to authenticated using(private.ulw_school_can_access_student(organization_id,student_user_id));
drop policy if exists school_enrollments_admin_manage on public.school_class_enrollments;
create policy school_enrollments_admin_manage on public.school_class_enrollments for all to authenticated using(private.ulw_school_is_admin(organization_id)) with check(private.ulw_school_is_admin(organization_id) and exists(select 1 from public.school_student_profiles s where s.organization_id=school_class_enrollments.organization_id and s.student_user_id=school_class_enrollments.student_user_id and s.active=true) and exists(select 1 from public.school_classes c where c.id=school_class_enrollments.class_id and c.organization_id=school_class_enrollments.organization_id and c.active=true));

drop policy if exists school_grades_select_scoped on public.school_grade_entries;
create policy school_grades_select_scoped on public.school_grade_entries for select to authenticated using(private.ulw_school_can_access_student(organization_id,student_user_id));
drop policy if exists school_grades_teacher_manage on public.school_grade_entries;
create policy school_grades_teacher_manage on public.school_grade_entries for all to authenticated using(private.ulw_school_can_teach_class(organization_id,class_id)) with check(private.ulw_school_can_teach_class(organization_id,class_id) and entered_by=(select auth.uid()) and exists(select 1 from public.school_class_enrollments e where e.organization_id=school_grade_entries.organization_id and e.class_id=school_grade_entries.class_id and e.student_user_id=school_grade_entries.student_user_id and e.active=true));

drop policy if exists school_lunch_account_select_scoped on public.school_lunch_accounts;
create policy school_lunch_account_select_scoped on public.school_lunch_accounts for select to authenticated using(private.ulw_school_is_verified(organization_id) and (student_user_id=(select auth.uid()) or private.ulw_school_is_admin(organization_id)));
drop policy if exists school_lunch_transactions_select_scoped on public.school_lunch_transactions;
create policy school_lunch_transactions_select_scoped on public.school_lunch_transactions for select to authenticated using(private.ulw_school_is_verified(organization_id) and (student_user_id=(select auth.uid()) or private.ulw_school_is_admin(organization_id)));

drop policy if exists school_emergency_contacts_select_scoped on public.school_student_emergency_contacts;
create policy school_emergency_contacts_select_scoped on public.school_student_emergency_contacts for select to authenticated using(private.ulw_school_can_access_student(organization_id,student_user_id));
drop policy if exists school_emergency_contacts_manage_scoped on public.school_student_emergency_contacts;
create policy school_emergency_contacts_manage_scoped on public.school_student_emergency_contacts for all to authenticated using(student_user_id=(select auth.uid()) or private.ulw_school_is_admin(organization_id)) with check(student_user_id=(select auth.uid()) or private.ulw_school_is_admin(organization_id));

create or replace function public.school_adjust_lunch_balance(p_organization_id uuid,p_student_user_id uuid,p_amount numeric,p_description text,p_reference text default null)
returns uuid language plpgsql security invoker set search_path=''
as $$
declare v_account public.school_lunch_accounts%rowtype; v_tx uuid;
begin
 if p_amount=0 or p_amount is null or length(trim(coalesce(p_description,'')))=0 then raise exception 'A non-zero amount and description are required.'; end if;
 if not private.ulw_school_is_admin(p_organization_id) then raise exception 'Verified school administrator permission required.' using errcode='42501'; end if;
 insert into public.school_lunch_accounts(organization_id,student_user_id)
 values(p_organization_id,p_student_user_id) on conflict(organization_id,student_user_id) do nothing;
 select * into v_account from public.school_lunch_accounts where organization_id=p_organization_id and student_user_id=p_student_user_id for update;
 if v_account.balance+p_amount < 0 then raise exception 'Lunch balance cannot become negative.'; end if;
 update public.school_lunch_accounts set balance=balance+p_amount,updated_at=now() where id=v_account.id;
 insert into public.school_lunch_transactions(organization_id,account_id,student_user_id,amount,currency,transaction_type,description,reference,actor_user_id)
 values(p_organization_id,v_account.id,p_student_user_id,p_amount,v_account.currency,case when p_amount>0 then 'credit' else 'debit' end,trim(p_description),nullif(trim(p_reference),''),(select auth.uid())) returning id into v_tx;
 insert into public.audit_events(organization_id,actor_id,event_type,target_type,target_id,after_data,outcome)
 values(p_organization_id,(select auth.uid()),'school.lunch_balance.adjusted','school_lunch_account',v_account.id::text,jsonb_build_object('student_user_id',p_student_user_id,'amount',p_amount,'transaction_id',v_tx),'success');
 return v_tx;
end;
$$;
revoke all on function public.school_adjust_lunch_balance(uuid,uuid,numeric,text,text) from public,anon;
grant execute on function public.school_adjust_lunch_balance(uuid,uuid,numeric,text,text) to authenticated;

insert into public.subscription_plans(code,name,description,billing_interval,price,included_seats,features,active,tagline,display_order,is_public)
values('school','School','Free ULW school access for verified educational organizations with unlimited school staff and student seats.','monthly',0,1,'{"unlimited_seats":true,"school_verification_required":true,"currency":"USD"}'::jsonb,true,'Free for verified schools · Unlimited seats',0,true)
on conflict(code) do update set name=excluded.name,description=excluded.description,billing_interval=excluded.billing_interval,price=excluded.price,included_seats=excluded.included_seats,features=excluded.features,active=excluded.active,tagline=excluded.tagline,display_order=excluded.display_order,is_public=excluded.is_public,updated_at=now();

create or replace function public.assign_organization_license(p_organization_id uuid,p_membership_id uuid)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_actor uuid := (select auth.uid()); v_subscription public.organization_subscriptions%rowtype; v_membership public.organization_memberships%rowtype; v_assignment_id uuid; v_used integer; v_unlimited boolean:=false; v_school boolean:=false;
begin
 if v_actor is null or not private.has_org_role(p_organization_id,array['owner'::public.membership_role,'admin'::public.membership_role]) then raise exception 'Not authorized to assign organization licenses.' using errcode='42501'; end if;
 select * into v_subscription from public.organization_subscriptions where organization_id=p_organization_id for update;
 if not found or v_subscription.status not in ('trialing','active') then raise exception 'The organization does not have an active subscription.'; end if;
 select coalesce((features->>'unlimited_seats')::boolean,false) into v_unlimited from public.subscription_plans where id=v_subscription.plan_id;
 select exists(select 1 from public.subscription_plans p where p.id=v_subscription.plan_id and p.code='school') into v_school;
 if v_school and not private.ulw_school_is_verified(p_organization_id) then raise exception 'School verification is required before unlimited seats can be assigned.' using errcode='42501'; end if;
 select * into v_membership from public.organization_memberships where id=p_membership_id and organization_id=p_organization_id and active=true for update;
 if not found then raise exception 'An active organization membership is required.'; end if;
 if v_school and v_membership.role not in ('student'::public.membership_role,'employee'::public.membership_role,'counselor'::public.membership_role,'admin'::public.membership_role,'owner'::public.membership_role) then raise exception 'This membership role is not eligible for a school seat.'; end if;
 select id into v_assignment_id from public.organization_license_assignments where organization_id=p_organization_id and membership_id=p_membership_id and status='assigned';
 if v_assignment_id is not null then return v_assignment_id; end if;
 if not v_unlimited then
  select count(*)::integer into v_used from public.organization_license_assignments where organization_id=p_organization_id and status='assigned';
  if v_used>=v_subscription.included_seats+v_subscription.additional_seats then raise exception 'No available organization licenses.'; end if;
 end if;
 update public.organization_license_assignments set status='assigned',assigned_at=now(),released_at=null,assigned_by=v_actor,released_by=null,release_reason=null,updated_at=now()
 where id=(select id from public.organization_license_assignments where organization_id=p_organization_id and membership_id=p_membership_id and status='released' order by released_at desc nulls last,created_at desc limit 1) returning id into v_assignment_id;
 if v_assignment_id is null then insert into public.organization_license_assignments(organization_id,membership_id,user_id,status,assigned_by) values(p_organization_id,p_membership_id,v_membership.user_id,'assigned',v_actor) returning id into v_assignment_id; end if;
 insert into public.audit_events(organization_id,actor_id,event_type,target_type,target_id,after_data,outcome)
 values(p_organization_id,v_actor,'organization_license.assigned','organization_license_assignment',v_assignment_id::text,jsonb_build_object('membership_id',p_membership_id,'user_id',v_membership.user_id,'unlimited_school_seats',v_unlimited),'success');
 return v_assignment_id;
end;
$$;
revoke all on function public.assign_organization_license(uuid,uuid) from public,anon;
grant execute on function public.assign_organization_license(uuid,uuid) to authenticated;

commit;