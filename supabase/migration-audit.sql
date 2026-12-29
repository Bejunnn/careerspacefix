-- Jalankan SEKALI di Supabase SQL Editor untuk database yang sudah ada. Aman diulang.
begin;

-- 1. Perusahaan langsung tampil (termasuk yang sudah terlanjur dibuat)
alter table public.companies alter column is_verified set default true;
update public.companies set is_verified = true where is_verified = false;

-- 2. Perbaiki status ketersediaan data contoh lama
update public.candidate_profiles set availability_status = 'Aktif mencari' where availability_status = 'Siap bekerja';
update public.candidate_profiles set availability_status = 'Terbuka untuk tawaran' where availability_status = 'Terbuka untuk peluang';

-- 3. Lamaran yang ditolak tidak lagi menghalangi lamaran ulang
-- Hapus index penuh versi lama (bila ada), pakai index parsial
drop index if exists public.applications_job_email_key;
create unique index if not exists applications_active_unique_idx
  on public.applications (job_id, lower(applicant_email))
  where status <> 'Ditolak';

commit;
