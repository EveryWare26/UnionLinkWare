-- UnionLinkWare Milestone 7: reusable private candidate profiles and secure application files.
-- Prerequisites: migrations 001-006 must be reviewed and applied in order.
-- This migration does not enable the employee onboarding gate or mark any data migration as deployed.

create table if not exists public.candidate_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  headline text,
  professional_summary text,
  phone text,
  city text,
  region text,
  country text,
  skills text[] not null default '{}',
  portfolio_url text,
  linkedin_url text,
  updated_at timestamptz not null default now(),
  constraint candidate_profile_headline_length check (headline is null or char_length(headline) <= 160),
  constraint candidate_profile_summary_length check (professional_summary is null or char_length(professional_summary) <= 5000),
  constraint candidate_profile_phone_length check (phone is null or char_length(phone) <= 40),
  constraint candidate_profile_skills_count check (cardinality(skills) <= 50)
);

alter table public.candidate_profiles enable row level security;

drop policy if exists candidate_profiles_owner_select on public.candidate_profiles;
create policy candidate_profiles_owner_select
on public.candidate_profiles for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists candidate_profiles_owner_insert on public.candidate_profiles;
create policy candidate_profiles_owner_insert
on public.candidate_profiles for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists candidate_profiles_owner_update on public.candidate_profiles;
create policy candidate_profiles_owner_update
on public.candidate_profiles for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

revoke all on public.candidate_profiles from anon, authenticated;
grant select, insert, update on public.candidate_profiles to authenticated;

-- Candidates may create an application only with server-owned status/audit fields
-- supplied by database defaults. Employers retain status-review authority.
revoke insert on public.candidate_applications from anon, authenticated;
grant insert (
  organization_id,
  posting_id,
  applicant_user_id,
  position_title,
  written_introduction,
  resume_storage_path,
  video_storage_path
) on public.candidate_applications to authenticated;

-- Keep the upload bucket private. Resume PDFs/DOC/DOCX and short MP4/WebM videos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'candidate-submissions',
  'candidate-submissions',
  false,
  104857600,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'video/mp4',
    'video/webm'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists candidate_submission_owner_upload on storage.objects;
create policy candidate_submission_owner_upload
on storage.objects for insert to authenticated
with check (
  bucket_id = 'candidate-submissions'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists candidate_submission_owner_read on storage.objects;
create policy candidate_submission_owner_read
on storage.objects for select to authenticated
using (
  bucket_id = 'candidate-submissions'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists candidate_submission_employer_read on storage.objects;
create policy candidate_submission_employer_read
on storage.objects for select to authenticated
using (
  bucket_id = 'candidate-submissions'
  and exists (
    select 1
    from public.candidate_applications app
    where app.organization_id is not null
      and (
        app.resume_storage_path = storage.objects.name
        or app.video_storage_path = storage.objects.name
      )
      and public.has_org_role(
        app.organization_id,
        array['owner','admin','manager','employer']::public.membership_role[]
      )
  )
);

drop policy if exists candidate_submission_owner_update on storage.objects;
create policy candidate_submission_owner_update
on storage.objects for update to authenticated
using (
  bucket_id = 'candidate-submissions'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'candidate-submissions'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists candidate_submission_owner_delete on storage.objects;
create policy candidate_submission_owner_delete
on storage.objects for delete to authenticated
using (
  bucket_id = 'candidate-submissions'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

comment on table public.candidate_profiles is
  'Reusable private ULW candidate profile. It is visible only to its owner; employers receive only application-specific information and submitted files.';


-- Application file paths must be owned by the applicant. This prevents a
-- candidate from attaching another user's storage object to their application.
create or replace function public.validate_candidate_application_files()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.resume_storage_path is null
     or split_part(new.resume_storage_path, '/', 1) <> new.applicant_user_id::text
     or split_part(new.resume_storage_path, '/', 2) = ''
     or new.resume_storage_path like '%..%' then
    raise exception 'Resume file must be stored in the applicant private folder';
  end if;

  if new.video_storage_path is not null and (
     split_part(new.video_storage_path, '/', 1) <> new.applicant_user_id::text
     or split_part(new.video_storage_path, '/', 2) = ''
     or new.video_storage_path like '%..%'
  ) then
    raise exception 'Video file must be stored in the applicant private folder';
  end if;
  return new;
end;
$$;
revoke all on function public.validate_candidate_application_files() from public, anon, authenticated;
drop trigger if exists candidate_application_validate_files on public.candidate_applications;
create trigger candidate_application_validate_files
before insert or update of applicant_user_id, resume_storage_path, video_storage_path
on public.candidate_applications
for each row execute function public.validate_candidate_application_files();

-- Audit fields are server-owned. A future transactional hire workflow will be
-- the only route allowed to transition an application to hired.
revoke update on public.candidate_applications from authenticated;
grant update (status) on public.candidate_applications to authenticated;

create or replace function public.prevent_unmanaged_candidate_hire()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.status = 'hired'
     and old.status is distinct from 'hired'
     and current_setting('app.ulw_hire_workflow', true) is distinct from 'on' then
    raise exception 'Use the authorized hire workflow to hire a candidate';
  end if;
  return new;
end;
$$;
revoke all on function public.prevent_unmanaged_candidate_hire() from public, anon, authenticated;
drop trigger if exists candidate_application_require_hire_workflow on public.candidate_applications;
create trigger candidate_application_require_hire_workflow
before update of status on public.candidate_applications
for each row execute function public.prevent_unmanaged_candidate_hire();


-- Applying to a participating company's posting requires an accepted invitation
-- from an employee/member of that same company.
drop policy if exists candidate_applications_applicant_insert on public.candidate_applications;
create policy candidate_applications_applicant_insert
on public.candidate_applications for insert to authenticated
with check (
  applicant_user_id = (select auth.uid())
  and exists (
    select 1
    from public.candidate_postings p
    where p.id = posting_id
      and p.organization_id = candidate_applications.organization_id
      and p.active = true
      and p.published_at is not null
  )
  and exists (
    select 1
    from public.candidate_portal_invitations invite
    where invite.organization_id = candidate_applications.organization_id
      and invite.accepted_by = (select auth.uid())
      and invite.accepted_at is not null
      and invite.revoked_at is null
      and invite.expires_at > now()
  )
);

-- Preserve the current hiring review action's required columns. The trigger
-- below prevents a hiring user from attributing their review to another user.
revoke update on public.candidate_applications from authenticated;
grant update (status, reviewed_by, reviewed_at, updated_at)
on public.candidate_applications to authenticated;

create or replace function public.guard_candidate_application_review_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.reviewed_by is distinct from (select auth.uid()) then
    raise exception 'Review actor must be the authenticated hiring user';
  end if;
  if new.reviewed_at is null then
    raise exception 'Review timestamp is required';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.guard_candidate_application_review_fields() from public, anon, authenticated;
drop trigger if exists candidate_application_review_actor_guard on public.candidate_applications;
create trigger candidate_application_review_actor_guard
before update of status, reviewed_by, reviewed_at, updated_at
on public.candidate_applications
for each row execute function public.guard_candidate_application_review_fields();
