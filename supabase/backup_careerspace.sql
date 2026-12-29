--
-- PostgreSQL database dump
--

\restrict rdZ0G4b0b5relia0fEAsiBVOKqByr198dph3nxbfSYc7KZUFR5qTInNjNbxbupJ

-- Dumped from database version 17.12
-- Dumped by pg_dump version 18.7

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA public;


--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- Name: application_status_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.application_status_enum AS ENUM (
    'administrasi',
    'wawancara',
    'diterima',
    'ditolak'
);


--
-- Name: job_status_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.job_status_enum AS ENUM (
    'open',
    'closed'
);


--
-- Name: job_type_enum; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.job_type_enum AS ENUM (
    'full_time',
    'part_time',
    'internship',
    'remote'
);


--
-- Name: user_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.user_role AS ENUM (
    'pelamar',
    'perusahaan',
    'admin'
);


--
-- Name: set_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
  new.updated_at = now();
  return new;
end;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: applications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.applications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    job_id uuid NOT NULL,
    user_id uuid NOT NULL,
    applicant_name text NOT NULL,
    applicant_email text NOT NULL,
    cv_url text NOT NULL,
    note_for_hr text,
    status text DEFAULT 'Administrasi'::text NOT NULL,
    applied_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    hr_message text,
    hr_updated_at timestamp with time zone,
    CONSTRAINT applications_cv_url_check CHECK ((cv_url ~* '^https?://'::text)),
    CONSTRAINT applications_status_check CHECK ((status = ANY (ARRAY['Administrasi'::text, 'Wawancara'::text, 'Diterima'::text, 'Ditolak'::text])))
);


--
-- Name: candidate_profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.candidate_profiles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    full_name text NOT NULL,
    phone text,
    city text,
    headline text,
    availability_status text,
    default_cv_url text
);


--
-- Name: candidate_skills; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.candidate_skills (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    profile_id uuid NOT NULL,
    skill_name text NOT NULL
);


--
-- Name: companies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.companies (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    industry text NOT NULL,
    category text NOT NULL,
    city text NOT NULL,
    employee_scale text,
    website_url text,
    short_description text,
    full_description text,
    is_verified boolean DEFAULT true NOT NULL
);


--
-- Name: company_benefits; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.company_benefits (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    company_id uuid NOT NULL,
    benefit_name text NOT NULL
);


--
-- Name: experiences; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experiences (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    profile_id uuid NOT NULL,
    company_name text NOT NULL,
    "position" text NOT NULL,
    start_date date NOT NULL,
    end_date date,
    description text
);


--
-- Name: job_requirements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.job_requirements (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    job_id uuid NOT NULL,
    requirement_text text NOT NULL
);


--
-- Name: jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.jobs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    company_id uuid NOT NULL,
    title text NOT NULL,
    department text,
    city text NOT NULL,
    work_model text NOT NULL,
    employment_type text NOT NULL,
    salary_range text,
    summary text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT jobs_employment_type_check CHECK ((employment_type = ANY (ARRAY['Full-time'::text, 'Contract'::text, 'Internship'::text]))),
    CONSTRAINT jobs_work_model_check CHECK ((work_model = ANY (ARRAY['WFO'::text, 'Hybrid'::text, 'Remote'::text])))
);


--
-- Name: saved_companies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.saved_companies (
    user_id uuid NOT NULL,
    company_id uuid NOT NULL,
    saved_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: saved_jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.saved_jobs (
    user_id uuid NOT NULL,
    job_id uuid NOT NULL,
    saved_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    role text DEFAULT 'candidate'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    full_name text,
    company_id uuid,
    CONSTRAINT users_role_check CHECK ((role = ANY (ARRAY['candidate'::text, 'admin_hr'::text])))
);


--
-- Data for Name: applications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.applications (id, job_id, user_id, applicant_name, applicant_email, cv_url, note_for_hr, status, applied_at, updated_at, hr_message, hr_updated_at) FROM stdin;
64bc657b-7155-4f72-bde7-b47378904da1	3d0d9a54-77e1-4657-a0d7-29ae1ebe2e24	a5af101a-2200-421a-9393-3619cb6838b0	Fabian Hadi Nugraha	fabian07@gmail.com	https://drive.google.com/file/d/1wtGvyc5dET_oS2yKlL-aTzOSyLaLP6ot/view?usp=sharing	\N	Wawancara	2026-12-24 18:50:26.325009+00	2026-12-24 18:52:00.093705+00	\N	2026-12-24 18:51:59.738+00
\.


--
-- Data for Name: candidate_profiles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.candidate_profiles (id, user_id, full_name, phone, city, headline, availability_status, default_cv_url) FROM stdin;
46fc3dd9-4277-4822-abac-4a40549eef92	10000000-0000-4000-8000-000000000002	Arjun Heriyanto	082299621464	Jakarta	Product Designer	Aktif mencari	https://mkwfbfkijwgjqtjebhos.supabase.co/storage/v1/object/public/cvs/10000000-0000-4000-8000-000000000002-1798054043593-57557011-4845-4b2d-9930-17fbc371ff8b.pdf
5e6320fc-f839-49b6-902a-bef255f509af	b964775d-5e7b-4e09-b89b-690f275dd02d	Zein Ropick Arizano	\N	\N	\N	\N	\N
2978b9a8-a081-4f82-8795-d91c1ef15e7f	a5af101a-2200-421a-9393-3619cb6838b0	Fabian Hadi Nugraha	\N	\N	\N	\N	\N
\.


--
-- Data for Name: candidate_skills; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.candidate_skills (id, profile_id, skill_name) FROM stdin;
\.


--
-- Data for Name: companies; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.companies (id, name, industry, category, city, employee_scale, website_url, short_description, full_description, is_verified) FROM stdin;
20000000-0000-4000-8000-000000000001	PT Nusantara Digital	Teknologi Informasi	IT & Software	Jakarta Selatan	51-200 karyawan	https://nusantaradigital.id	Perusahaan pengembangan perangkat lunak dan solusi digital.	PT Nusantara Digital berfokus pada pengembangan aplikasi web, sistem informasi, dan transformasi digital untuk UMKM maupun korporasi di Indonesia.	t
\.


--
-- Data for Name: company_benefits; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.company_benefits (id, company_id, benefit_name) FROM stdin;
\.


--
-- Data for Name: experiences; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.experiences (id, profile_id, company_name, "position", start_date, end_date, description) FROM stdin;
\.


--
-- Data for Name: job_requirements; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.job_requirements (id, job_id, requirement_text) FROM stdin;
e0722d7e-4645-4fdf-b382-8cc3015d5afa	30000000-0000-4000-8000-000000000001	Menguasai HTML, CSS, JavaScript (ES6+), dan React
3b69a4b4-d6e7-401b-8e55-b380323a69ef	30000000-0000-4000-8000-000000000001	Terbiasa menggunakan Git dan integrasi REST API
07c07f72-8590-49ee-82d2-75f1c75d9c65	30000000-0000-4000-8000-000000000001	Memiliki portofolio proyek web (fresh graduate dipersilakan)
\.


--
-- Data for Name: jobs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.jobs (id, company_id, title, department, city, work_model, employment_type, salary_range, summary, is_active, created_at) FROM stdin;
30000000-0000-4000-8000-000000000001	20000000-0000-4000-8000-000000000001	Frontend Developer	Engineering	Jakarta Selatan	Hybrid	Full-time	Rp 8.000.000 - Rp 12.000.000	Mengembangkan dan memelihara antarmuka aplikasi web menggunakan React dan Tailwind CSS, serta berkolaborasi dengan tim backend dan UI/UX.	t	2026-12-23 19:24:12.767501+00
3d0d9a54-77e1-4657-a0d7-29ae1ebe2e24	20000000-0000-4000-8000-000000000001	Full Stack Developer	Engginering	Jakarta Pusat	Remote	Full-time	15.000.000 - 27.000.000	Lowongan sebagai full stack developer\n• Front-end (wajib): HTML untuk struktur halaman, CSS untuk tata letak/tampilan, dan JavaScript untuk interaktivitas.\n• Back-end (pilih minimal 1): JavaScript (Node.js) jika ingin satu bahasa di seluruh stack, atau bahasa lain seperti Python, PHP, Java, C#, Go, atau Ruby.\n• Database (wajib dasar): SQL untuk kueri dan pengelolaan data relasional (misalnya di MySQL atau PostgreSQL), plus pemahaman dasar NoSQL bila proyek membutuhkannya	t	2026-12-24 18:46:04.019483+00
\.


--
-- Data for Name: saved_companies; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.saved_companies (user_id, company_id, saved_at) FROM stdin;
\.


--
-- Data for Name: saved_jobs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.saved_jobs (user_id, job_id, saved_at) FROM stdin;
b964775d-5e7b-4e09-b89b-690f275dd02d	30000000-0000-4000-8000-000000000001	2026-12-24 10:28:30.876739+00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, password_hash, role, created_at, full_name, company_id) FROM stdin;
10000000-0000-4000-8000-000000000001	hr@careerspace.id	$2a$06$envV5jJ2FxZhAS58X8uLy.XdWI9rGDEIXWLQE7s67SN1Lkl8KhaRu	admin_hr	2026-12-23 19:07:23.379852+00	HR CareerSpace	20000000-0000-4000-8000-000000000001
10000000-0000-4000-8000-000000000002	arjun@careerspace.id	$2a$06$WKkRZby./ZiqTbS9t/2/duUlOB3t98WCQpQhU4CT2pBR0woWMFN4W	candidate	2026-12-23 19:07:23.379852+00	Arjun Heriyanto	\N
b964775d-5e7b-4e09-b89b-690f275dd02d	zein@careerspace.id	$2b$12$Qtr.cQ1O/.IDNS6LZT2EZOwnmdVk/FDbMCDi7b90ZSXEHNHwZxk4K	candidate	2026-12-24 10:28:04.264333+00	Zein Ropick Arizano	\N
a5af101a-2200-421a-9393-3619cb6838b0	fabian07@gmail.com	$2b$12$itvrVc3465ZFhm7IpVJO7OpMgdRU9cX8IAofokiuC3HjKBuUEH/z2	candidate	2026-12-24 18:48:41.223507+00	Fabian Hadi Nugraha	\N
\.


--
-- Name: applications applications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT applications_pkey PRIMARY KEY (id);


--
-- Name: candidate_profiles candidate_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.candidate_profiles
    ADD CONSTRAINT candidate_profiles_pkey PRIMARY KEY (id);


--
-- Name: candidate_profiles candidate_profiles_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.candidate_profiles
    ADD CONSTRAINT candidate_profiles_user_id_key UNIQUE (user_id);


--
-- Name: candidate_skills candidate_skills_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.candidate_skills
    ADD CONSTRAINT candidate_skills_pkey PRIMARY KEY (id);


--
-- Name: companies companies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT companies_pkey PRIMARY KEY (id);


--
-- Name: company_benefits company_benefits_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company_benefits
    ADD CONSTRAINT company_benefits_pkey PRIMARY KEY (id);


--
-- Name: experiences experiences_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiences
    ADD CONSTRAINT experiences_pkey PRIMARY KEY (id);


--
-- Name: job_requirements job_requirements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_requirements
    ADD CONSTRAINT job_requirements_pkey PRIMARY KEY (id);


--
-- Name: jobs jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);


--
-- Name: saved_companies saved_companies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_companies
    ADD CONSTRAINT saved_companies_pkey PRIMARY KEY (user_id, company_id);


--
-- Name: saved_jobs saved_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_jobs
    ADD CONSTRAINT saved_jobs_pkey PRIMARY KEY (user_id, job_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: applications_active_unique_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX applications_active_unique_idx ON public.applications USING btree (job_id, lower(applicant_email)) WHERE (status <> 'Ditolak'::text);


--
-- Name: applications_user_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX applications_user_id_idx ON public.applications USING btree (user_id);


--
-- Name: company_benefits_company_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX company_benefits_company_id_idx ON public.company_benefits USING btree (company_id);


--
-- Name: job_requirements_job_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX job_requirements_job_id_idx ON public.job_requirements USING btree (job_id);


--
-- Name: jobs_company_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX jobs_company_id_idx ON public.jobs USING btree (company_id);


--
-- Name: applications applications_set_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER applications_set_updated_at BEFORE UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: applications applications_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT applications_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE CASCADE;


--
-- Name: applications applications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.applications
    ADD CONSTRAINT applications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: candidate_profiles candidate_profiles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.candidate_profiles
    ADD CONSTRAINT candidate_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: candidate_skills candidate_skills_profile_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.candidate_skills
    ADD CONSTRAINT candidate_skills_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: company_benefits company_benefits_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.company_benefits
    ADD CONSTRAINT company_benefits_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE CASCADE;


--
-- Name: experiences experiences_profile_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experiences
    ADD CONSTRAINT experiences_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: job_requirements job_requirements_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_requirements
    ADD CONSTRAINT job_requirements_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE CASCADE;


--
-- Name: jobs jobs_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE CASCADE;


--
-- Name: saved_companies saved_companies_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_companies
    ADD CONSTRAINT saved_companies_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE CASCADE;


--
-- Name: saved_companies saved_companies_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_companies
    ADD CONSTRAINT saved_companies_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: saved_jobs saved_jobs_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_jobs
    ADD CONSTRAINT saved_jobs_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE CASCADE;


--
-- Name: saved_jobs saved_jobs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.saved_jobs
    ADD CONSTRAINT saved_jobs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: users users_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE SET NULL;


--
-- Name: applications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

--
-- Name: candidate_profiles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.candidate_profiles ENABLE ROW LEVEL SECURITY;

--
-- Name: candidate_skills; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.candidate_skills ENABLE ROW LEVEL SECURITY;

--
-- Name: companies; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

--
-- Name: company_benefits; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.company_benefits ENABLE ROW LEVEL SECURITY;

--
-- Name: experiences; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;

--
-- Name: job_requirements; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.job_requirements ENABLE ROW LEVEL SECURITY;

--
-- Name: jobs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

--
-- Name: saved_companies; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.saved_companies ENABLE ROW LEVEL SECURITY;

--
-- Name: saved_jobs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;

--
-- Name: users; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--

\unrestrict rdZ0G4b0b5relia0fEAsiBVOKqByr198dph3nxbfSYc7KZUFR5qTInNjNbxbupJ

