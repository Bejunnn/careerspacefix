-- careerspace. — skema database (jalankan di Supabase SQL Editor)

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role text not null default 'candidate' check (role in ('candidate', 'admin_hr')),
  created_at timestamptz not null default now()
);

create table if not exists public.candidate_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  full_name text not null,
  phone text,
  city text,
  headline text,
  availability_status text,
  default_cv_url text
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.candidate_profiles(id) on delete cascade,
  company_name text not null,
  position text not null,
  start_date date not null,
  end_date date,
  description text
);

create table if not exists public.candidate_skills (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.candidate_profiles(id) on delete cascade,
  skill_name text not null
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text not null,
  category text not null,
  city text not null,
  employee_scale text,
  website_url text,
  short_description text,
  full_description text,
  is_verified boolean not null default true
);

create table if not exists public.company_benefits (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  benefit_name text not null
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null,
  department text,
  city text not null,
  work_model text not null check (work_model in ('WFO', 'Hybrid', 'Remote')),
  employment_type text not null check (employment_type in ('Full-time', 'Contract', 'Internship')),
  salary_range text,
  summary text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.job_requirements (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  requirement_text text not null
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  applicant_name text not null,
  applicant_email text not null,
  cv_url text not null check (cv_url ~* '^https?://'),
  note_for_hr text,
  hr_message text,
  hr_updated_at timestamptz,
  status text not null default 'Administrasi'
    check (status in ('Administrasi', 'Wawancara', 'Diterima', 'Ditolak')),
  applied_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_companies (
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, company_id)
);

create table if not exists public.saved_jobs (
  user_id uuid not null references public.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, job_id)
);

-- Satu email hanya boleh punya satu lamaran AKTIF per lowongan (yang ditolak boleh melamar ulang)
-- Hapus index penuh versi lama (bila ada), pakai index parsial
drop index if exists public.applications_job_email_key;
create unique index if not exists applications_active_unique_idx
  on public.applications (job_id, lower(applicant_email))
  where status <> 'Ditolak';

create index if not exists jobs_company_id_idx on public.jobs (company_id);
create index if not exists applications_user_id_idx on public.applications (user_id);
create index if not exists company_benefits_company_id_idx on public.company_benefits (company_id);
create index if not exists job_requirements_job_id_idx on public.job_requirements (job_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

-- Keamanan: RLS aktif tanpa policy, sehingga anon key tidak bisa membaca apa pun.
-- Semua akses lewat backend yang memakai service role key.
do $$
declare t text;
begin
  foreach t in array array[
    'users', 'candidate_profiles', 'experiences', 'candidate_skills', 'companies',
    'company_benefits', 'jobs', 'job_requirements', 'applications', 'saved_companies', 'saved_jobs'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;

-- Autentikasi: nama lengkap akun (Admin HR tidak punya candidate_profiles)
alter table public.users add column if not exists full_name text;

-- Tahap 5: akun Admin HR terhubung ke satu perusahaan
alter table public.users add column if not exists company_id uuid references public.companies(id) on delete set null;

-- Pesan HR kepada pelamar
alter table public.applications add column if not exists hr_message text;
alter table public.applications add column if not exists hr_updated_at timestamptz;
