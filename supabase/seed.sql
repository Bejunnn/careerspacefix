-- Data contoh. Jalankan setelah schema.sql. Aman dijalankan ulang.
-- HANYA untuk pengembangan: kata sandi akun di bawah diketahui siapa saja yang membaca file ini.
--   Admin HR : hr@careerspace.test   / AdminHr#2026
--   Kandidat : budi@careerspace.test / Kandidat#2026
--   Kandidat : sari@careerspace.test / Kandidat#2026
-- Nama perusahaan nyata dipakai sebagai contoh saja. Ganti sebelum aplikasi dipublikasikan.

insert into public.companies (id, name, industry, category, city, employee_scale, website_url, short_description, full_description, is_verified) values
  ('11000000-0000-4000-8000-000000000001', 'PT Tokopedia Indonesia', 'E-commerce', 'Teknologi', 'Jakarta', '1000+', 'https://example.com', 'Marketplace yang menghubungkan penjual dan pembeli di Indonesia.', 'Marketplace yang menghubungkan penjual dan pembeli di Indonesia. Data contoh untuk pengujian, bukan informasi atau lowongan resmi perusahaan.', true),
  ('11000000-0000-4000-8000-000000000002', 'PT Bank Central Asia Tbk', 'Perbankan', 'Keuangan', 'Jakarta', '1000+', 'https://example.com', 'Layanan perbankan untuk nasabah individu dan bisnis.', 'Layanan perbankan untuk nasabah individu dan bisnis. Data contoh untuk pengujian, bukan informasi atau lowongan resmi perusahaan.', true),
  ('11000000-0000-4000-8000-000000000003', 'PT Xendit Indonesia', 'Fintech', 'Teknologi', 'Jakarta', '501-1000', 'https://example.com', 'Infrastruktur pembayaran digital untuk bisnis.', 'Infrastruktur pembayaran digital untuk bisnis. Data contoh untuk pengujian, bukan informasi atau lowongan resmi perusahaan.', true),
  ('11000000-0000-4000-8000-000000000004', 'PT Mekari Karya Nusantara', 'Software as a Service', 'Teknologi', 'Jakarta', '501-1000', 'https://example.com', 'Perangkat lunak untuk operasional dan akuntansi bisnis.', 'Perangkat lunak untuk operasional dan akuntansi bisnis. Data contoh untuk pengujian, bukan informasi atau lowongan resmi perusahaan.', true)
on conflict do nothing;

insert into public.company_benefits (id, company_id, benefit_name) values
  ('21000000-0000-4000-8000-000000000001', '11000000-0000-4000-8000-000000000001', 'BPJS dan asuransi swasta'),
  ('21000000-0000-4000-8000-000000000002', '11000000-0000-4000-8000-000000000001', 'Kerja hybrid'),
  ('21000000-0000-4000-8000-000000000003', '11000000-0000-4000-8000-000000000001', 'Anggaran belajar'),
  ('21000000-0000-4000-8000-000000000011', '11000000-0000-4000-8000-000000000002', 'Asuransi kesehatan'),
  ('21000000-0000-4000-8000-000000000012', '11000000-0000-4000-8000-000000000002', 'Program pensiun'),
  ('21000000-0000-4000-8000-000000000013', '11000000-0000-4000-8000-000000000002', 'Pelatihan karier'),
  ('21000000-0000-4000-8000-000000000021', '11000000-0000-4000-8000-000000000003', 'Kerja jarak jauh'),
  ('21000000-0000-4000-8000-000000000022', '11000000-0000-4000-8000-000000000003', 'Asuransi kesehatan'),
  ('21000000-0000-4000-8000-000000000023', '11000000-0000-4000-8000-000000000003', 'Cuti fleksibel'),
  ('21000000-0000-4000-8000-000000000031', '11000000-0000-4000-8000-000000000004', 'Jam kerja fleksibel'),
  ('21000000-0000-4000-8000-000000000032', '11000000-0000-4000-8000-000000000004', 'BPJS Kesehatan'),
  ('21000000-0000-4000-8000-000000000033', '11000000-0000-4000-8000-000000000004', 'Perangkat kerja')
on conflict do nothing;

insert into public.jobs (id, company_id, title, department, city, work_model, employment_type, salary_range, summary, created_at) values
  ('31000000-0000-4000-8000-000000000001', '11000000-0000-4000-8000-000000000001', 'Frontend Engineer', 'Teknologi', 'Jakarta', 'Hybrid', 'Full-time', 'Rp12.000.000 - Rp18.000.000', 'Bergabung sebagai Frontend Engineer di tim Teknologi. Data contoh untuk pengujian, bukan informasi atau lowongan resmi perusahaan.', now() - interval '10 days'),
  ('31000000-0000-4000-8000-000000000002', '11000000-0000-4000-8000-000000000001', 'Product Designer', 'Produk', 'Jakarta', 'Hybrid', 'Full-time', 'Rp11.000.000 - Rp16.000.000', 'Bergabung sebagai Product Designer di tim Produk. Data contoh untuk pengujian, bukan informasi atau lowongan resmi perusahaan.', now() - interval '11 days'),
  ('31000000-0000-4000-8000-000000000003', '11000000-0000-4000-8000-000000000001', 'Data Analyst', 'Data', 'Jakarta', 'Remote', 'Contract', 'Rp9.000.000 - Rp13.000.000', 'Bergabung sebagai Data Analyst di tim Data. Data contoh untuk pengujian, bukan informasi atau lowongan resmi perusahaan.', now() - interval '12 days'),
  ('31000000-0000-4000-8000-000000000004', '11000000-0000-4000-8000-000000000002', 'Management Trainee IT', 'Teknologi Informasi', 'Tangerang', 'WFO', 'Full-time', 'Rp8.000.000 - Rp11.000.000', 'Bergabung sebagai Management Trainee IT di tim Teknologi Informasi. Data contoh untuk pengujian, bukan informasi atau lowongan resmi perusahaan.', now() - interval '13 days'),
  ('31000000-0000-4000-8000-000000000005', '11000000-0000-4000-8000-000000000003', 'Backend Engineer', 'Engineering', 'Jakarta', 'Remote', 'Full-time', 'Rp15.000.000 - Rp24.000.000', 'Bergabung sebagai Backend Engineer di tim Engineering. Data contoh untuk pengujian, bukan informasi atau lowongan resmi perusahaan.', now() - interval '14 days'),
  ('31000000-0000-4000-8000-000000000006', '11000000-0000-4000-8000-000000000004', 'Customer Success Intern', 'Customer Success', 'Jakarta', 'Hybrid', 'Internship', 'Rp3.000.000 - Rp4.000.000', 'Bergabung sebagai Customer Success Intern di tim Customer Success. Data contoh untuk pengujian, bukan informasi atau lowongan resmi perusahaan.', now() - interval '15 days')
on conflict do nothing;

insert into public.job_requirements (id, job_id, requirement_text) values
  ('41000000-0000-4000-8000-000000000001', '31000000-0000-4000-8000-000000000001', 'Pengalaman 2 tahun dengan React'),
  ('41000000-0000-4000-8000-000000000002', '31000000-0000-4000-8000-000000000001', 'Memahami desain responsif'),
  ('41000000-0000-4000-8000-000000000003', '31000000-0000-4000-8000-000000000001', 'Terbiasa dengan Git'),
  ('41000000-0000-4000-8000-000000000011', '31000000-0000-4000-8000-000000000002', 'Menguasai Figma'),
  ('41000000-0000-4000-8000-000000000012', '31000000-0000-4000-8000-000000000002', 'Mampu melakukan riset pengguna'),
  ('41000000-0000-4000-8000-000000000013', '31000000-0000-4000-8000-000000000002', 'Memiliki portofolio'),
  ('41000000-0000-4000-8000-000000000021', '31000000-0000-4000-8000-000000000003', 'Mahir SQL'),
  ('41000000-0000-4000-8000-000000000022', '31000000-0000-4000-8000-000000000003', 'Mampu membuat dasbor'),
  ('41000000-0000-4000-8000-000000000023', '31000000-0000-4000-8000-000000000003', 'Komunikatif'),
  ('41000000-0000-4000-8000-000000000031', '31000000-0000-4000-8000-000000000004', 'S1 Informatika atau sejenis'),
  ('41000000-0000-4000-8000-000000000032', '31000000-0000-4000-8000-000000000004', 'IPK minimal 3,00'),
  ('41000000-0000-4000-8000-000000000033', '31000000-0000-4000-8000-000000000004', 'Bersedia mengikuti pelatihan'),
  ('41000000-0000-4000-8000-000000000041', '31000000-0000-4000-8000-000000000005', 'Menguasai Node.js atau Go'),
  ('41000000-0000-4000-8000-000000000042', '31000000-0000-4000-8000-000000000005', 'Memahami REST API'),
  ('41000000-0000-4000-8000-000000000043', '31000000-0000-4000-8000-000000000005', 'Memahami PostgreSQL'),
  ('41000000-0000-4000-8000-000000000051', '31000000-0000-4000-8000-000000000006', 'Mahasiswa tingkat akhir'),
  ('41000000-0000-4000-8000-000000000052', '31000000-0000-4000-8000-000000000006', 'Komunikasi tertulis yang baik'),
  ('41000000-0000-4000-8000-000000000053', '31000000-0000-4000-8000-000000000006', 'Teliti')
on conflict do nothing;

insert into public.users (id, email, password_hash, role, full_name, company_id) values
  ('51000000-0000-4000-8000-000000000001', 'hr@careerspace.test', '$2b$12$WGkDwkAeWyooyW6jdutHOOlv2X2lnTp5aOZxvbKdn9.LnsqO2wHJG', 'admin_hr', 'Rina Wulandari', '11000000-0000-4000-8000-000000000001'),
  ('51000000-0000-4000-8000-000000000002', 'budi@careerspace.test', '$2b$12$w4RDFcTgGy5ya6cqThfdZ.kHipmVpxo8iqZm/f1ldz9l0mP5iBiri', 'candidate', 'Budi Santoso', null),
  ('51000000-0000-4000-8000-000000000003', 'sari@careerspace.test', '$2b$12$dfeCwwcgd4vipY7HurAI0OXYh9zoJj3Th97tViJTDaPqhSWSWMtqe', 'candidate', 'Sari Lestari', null)
on conflict do nothing;

insert into public.candidate_profiles (id, user_id, full_name, phone, city, headline, availability_status, default_cv_url) values
  ('61000000-0000-4000-8000-000000000001', '51000000-0000-4000-8000-000000000002', 'Budi Santoso', '081200000001', 'Jakarta', 'Frontend Developer', 'Aktif mencari', 'https://example.com/cv-budi.pdf'),
  ('61000000-0000-4000-8000-000000000002', '51000000-0000-4000-8000-000000000003', 'Sari Lestari', '081200000002', 'Bandung', 'Product Designer', 'Terbuka untuk tawaran', 'https://example.com/cv-sari.pdf')
on conflict do nothing;

insert into public.candidate_skills (id, profile_id, skill_name) values
  ('71000000-0000-4000-8000-000000000001', '61000000-0000-4000-8000-000000000001', 'React'),
  ('71000000-0000-4000-8000-000000000002', '61000000-0000-4000-8000-000000000001', 'JavaScript'),
  ('71000000-0000-4000-8000-000000000003', '61000000-0000-4000-8000-000000000001', 'Tailwind CSS'),
  ('71000000-0000-4000-8000-000000000004', '61000000-0000-4000-8000-000000000002', 'Figma'),
  ('71000000-0000-4000-8000-000000000005', '61000000-0000-4000-8000-000000000002', 'Riset Pengguna'),
  ('71000000-0000-4000-8000-000000000006', '61000000-0000-4000-8000-000000000002', 'SQL')
on conflict do nothing;

insert into public.experiences (id, profile_id, company_name, position, start_date, end_date, description) values
  ('81000000-0000-4000-8000-000000000001', '61000000-0000-4000-8000-000000000001', 'Studio Contoh', 'Frontend Developer', '2024-02-01', null, 'Membangun aplikasi web dengan React.'),
  ('81000000-0000-4000-8000-000000000002', '61000000-0000-4000-8000-000000000001', 'Agensi Contoh', 'Web Developer Intern', '2023-06-01', '2023-12-31', 'Membuat halaman pemasaran.'),
  ('81000000-0000-4000-8000-000000000003', '61000000-0000-4000-8000-000000000002', 'Rumah Desain Contoh', 'UI/UX Designer', '2023-03-01', null, 'Riset pengguna dan prototipe.')
on conflict do nothing;

insert into public.applications (id, job_id, user_id, applicant_name, applicant_email, cv_url, note_for_hr, status, applied_at) values
  ('91000000-0000-4000-8000-000000000001', '31000000-0000-4000-8000-000000000001', '51000000-0000-4000-8000-000000000002', 'Budi Santoso', 'budi@careerspace.test', 'https://example.com/cv-budi.pdf', null, 'Wawancara', now() - interval '8 days'),
  ('91000000-0000-4000-8000-000000000002', '31000000-0000-4000-8000-000000000002', '51000000-0000-4000-8000-000000000003', 'Sari Lestari', 'sari@careerspace.test', 'https://example.com/cv-sari.pdf', null, 'Diterima', now() - interval '7 days'),
  ('91000000-0000-4000-8000-000000000003', '31000000-0000-4000-8000-000000000003', '51000000-0000-4000-8000-000000000002', 'Budi Santoso', 'budi@careerspace.test', 'https://example.com/cv-budi.pdf', null, 'Ditolak', now() - interval '6 days'),
  ('91000000-0000-4000-8000-000000000004', '31000000-0000-4000-8000-000000000003', '51000000-0000-4000-8000-000000000003', 'Sari Lestari', 'sari@careerspace.test', 'https://example.com/cv-sari.pdf', null, 'Administrasi', now() - interval '3 days'),
  ('91000000-0000-4000-8000-000000000005', '31000000-0000-4000-8000-000000000001', '51000000-0000-4000-8000-000000000003', 'Sari Lestari', 'sari@careerspace.test', 'https://example.com/cv-sari.pdf', null, 'Administrasi', now() - interval '2 days'),
  ('91000000-0000-4000-8000-000000000006', '31000000-0000-4000-8000-000000000005', '51000000-0000-4000-8000-000000000002', 'Budi Santoso', 'budi@careerspace.test', 'https://example.com/cv-budi.pdf', null, 'Administrasi', now() - interval '1 days')
on conflict do nothing;
