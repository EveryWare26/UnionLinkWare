alter table public.candidate_profiles
  add column if not exists talent_community_opt_in boolean not null default false,
  add column if not exists expertise_categories text[] not null default '{}',
  add column if not exists opportunity_preferences text[] not null default '{}',
  add column if not exists talent_community_opted_in_at timestamptz;

alter table public.candidate_profiles enable row level security;

comment on column public.candidate_profiles.talent_community_opt_in is
  'Candidate-controlled consent for authorized participating employers to discover the candidate profile.';
comment on column public.candidate_profiles.expertise_categories is
  'Candidate-selected expertise categories used for opt-in talent discovery.';
comment on column public.candidate_profiles.opportunity_preferences is
  'Candidate-selected opportunity types used for opt-in talent discovery.';

create index if not exists candidate_profiles_talent_discovery_idx
  on public.candidate_profiles using gin (expertise_categories)
  where talent_community_opt_in = true;
