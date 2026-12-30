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
