const { getSupabase } = require('../config/supabase');
const { httpError, isUuid, unwrap } = require('../utils/http');
const { sanitizeHttpUrl } = require('../utils/validateApplication');

const STATUSES = ['Administrasi', 'Wawancara', 'Diterima', 'Ditolak'];
const db = (table) => getSupabase().from(table);

async function loadAdmin(req, res, next) {
  const user = unwrap(await db('users').select('id, role, company_id').eq('id', req.userId).maybeSingle());
  if (user?.role !== 'admin_hr') throw httpError(403, 'Anda tidak memiliki akses ke fitur ini.');
  req.user = user;
  next();
}

function requireCompany(req, res, next) {
  if (!req.user.company_id) throw httpError(409, 'Lengkapi profil perusahaan terlebih dahulu.');
  next();
}

/** Validasi kolom teks. rules: { kolom: [wajib, maks] } */
function pick(body = {}, rules) {
  const value = {};
  const errors = {};
  for (const [key, [required, max]] of Object.entries(rules)) {
    const input = typeof body[key] === 'string' ? body[key].trim() : '';
    if (required && !input) errors[key] = 'Wajib diisi.';
    else if (input.length > max) errors[key] = `Maksimal ${max} karakter.`;
    value[key] = input || null;
  }
  return { value, errors };
}
const assertValid = (errors) => {
  if (Object.keys(errors).length) throw httpError(400, 'Periksa kembali isian Anda.', errors);
};
const lines = (input) =>
  [...new Set((Array.isArray(input) ? input : []).map((x) => String(x).trim().slice(0, 300)).filter(Boolean))].slice(0, 30);

/** Ganti daftar anak. Sisipkan dulu baru hapus yang lama, agar data tidak hilang bila gagal. */
async function syncList(table, foreignKey, id, column, items) {
  const old = unwrap(await db(table).select('id').eq(foreignKey, id)).map((row) => row.id);
  if (items.length) unwrap(await db(table).insert(items.map((item) => ({ [foreignKey]: id, [column]: item }))));
  if (old.length) unwrap(await db(table).delete().in('id', old));
}

async function getCompany(req, res) {
  const id = req.user.company_id;
  const data = id
    ? unwrap(await db('companies').select('*, benefits:company_benefits(benefit_name)').eq('id', id).single())
    : null;
  res.json({ data });
}

async function saveCompany(req, res) {
  const { value, errors } = pick(req.body, {
    name: [true, 120], industry: [true, 80], category: [true, 80], city: [true, 80],
    employee_scale: [false, 40], website_url: [false, 300], short_description: [false, 300], full_description: [false, 3000],
  });
  if (value.website_url) {
    value.website_url = sanitizeHttpUrl(value.website_url);
    if (!value.website_url) errors.website_url = 'Tautan harus diawali http:// atau https://.';
  }
  assertValid(errors);

  let id = req.user.company_id;
  if (id) unwrap(await db('companies').update(value).eq('id', id));
  else {
    id = unwrap(await db('companies').insert({ ...value, is_verified: true }).select('id').single()).id;
    unwrap(await db('users').update({ company_id: id }).eq('id', req.user.id));
    req.user.company_id = id;
  }
  await syncList('company_benefits', 'company_id', id, 'benefit_name', lines(req.body.benefits));
  await getCompany(req, res);
}

/** Semua lamaran milik perusahaan, per 1000 baris (batas bawaan Supabase). */
async function companyApplications(companyId) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const page = unwrap(
      await db('applications')
        .select('id, applicant_name, applicant_email, cv_url, note_for_hr, status, applied_at, hr_message, hr_updated_at, job:jobs!inner(id, title, company_id)')
        .eq('job.company_id', companyId)
        .order('applied_at', { ascending: false })
        .order('id')
        .range(from, from + 999)
    );
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

async function stats(req, res) {
  const apps = await companyApplications(req.user.company_id);
  const jobs = unwrap(await db('jobs').select('id, title').eq('company_id', req.user.company_id).eq('is_active', true));
  const count = (test) => apps.filter(test).length;
  const funnel = STATUSES.map((status) => ({ label: status, total: count((a) => a.status === status) }));
  res.json({
    data: {
      total: apps.length,
      conversion: apps.length ? Math.round((funnel[2].total / apps.length) * 100) : 0,
      funnel,
      per_job: jobs.map((job) => ({ label: job.title, total: count((a) => a.job.id === job.id) })),
      recent: apps.slice(0, 5),
    },
  });
}

async function listApplications(req, res) {
  const search = String(req.query.search ?? '').trim().toLowerCase();
  const { status } = req.query;
  const data = (await companyApplications(req.user.company_id)).filter(
    (a) =>
      (!STATUSES.includes(status) || a.status === status) &&
      (!search || `${a.applicant_name} ${a.applicant_email} ${a.job.title}`.toLowerCase().includes(search))
  );
  res.json({ data });
}

/** Detail satu pelamar. Hanya untuk lamaran pada lowongan milik perusahaan HR. */
async function getApplication(req, res) {
  const application =
    isUuid(req.params.id) &&
    unwrap(
      await db('applications')
        .select('id, user_id, applicant_name, applicant_email, cv_url, note_for_hr, status, applied_at, hr_message, hr_updated_at, job:jobs!inner(id, title, company_id, requirements:job_requirements(requirement_text))')
        .eq('id', req.params.id).eq('job.company_id', req.user.company_id).maybeSingle()
    );
  if (!application) throw httpError(404, 'Lamaran tidak ditemukan.');

  const profile = unwrap(
    await db('candidate_profiles')
      .select('phone, city, headline, availability_status, skills:candidate_skills(id, skill_name), experiences(id, company_name, position, start_date, end_date, description)')
      .eq('user_id', application.user_id)
      .order('skill_name', { referencedTable: 'candidate_skills' })
      .order('start_date', { referencedTable: 'experiences', ascending: false })
      .maybeSingle()
  );

  const { user_id, note_for_hr, job, ...rest } = application;
  res.json({
    data: {
      ...rest,
      note: note_for_hr,
      job: { id: job.id, title: job.title },
      job_requirements: job.requirements.map((r) => r.requirement_text),
      phone: profile?.phone ?? null,
      city: profile?.city ?? null,
      headline: profile?.headline ?? null,
      availability_status: profile?.availability_status ?? null,
      skills: profile?.skills ?? [],
      experiences: profile?.experiences ?? [],
    },
  });
}

async function setStatus(req, res) {
  const status = req.body?.status;
  if (!STATUSES.includes(status)) throw httpError(400, 'Status tidak valid.');
  const { value, errors } = pick(req.body, { hr_message: [false, 2000] });
  assertValid(errors);
  const found =
    isUuid(req.params.id) &&
    unwrap(
      await db('applications').select('id, job:jobs!inner(company_id)')
        .eq('id', req.params.id).eq('job.company_id', req.user.company_id).maybeSingle()
    );
  if (!found) throw httpError(404, 'Lamaran tidak ditemukan.');
  const changes = { status, hr_message: value.hr_message, hr_updated_at: new Date().toISOString() };
  const updated = await db('applications').update(changes).eq('id', req.params.id);
  // Lamaran lama tidak bisa diaktifkan lagi bila kandidat sudah melamar ulang
  if (updated.error?.code === '23505') throw httpError(409, 'Kandidat sudah punya lamaran aktif lain pada lowongan ini.');
  unwrap(updated);
  res.json({ data: { id: req.params.id, ...changes } });
}

async function ownJob(req) {
  const job =
    isUuid(req.params.id) &&
    unwrap(await db('jobs').select('id').eq('id', req.params.id).eq('company_id', req.user.company_id).maybeSingle());
  if (!job) throw httpError(404, 'Lowongan tidak ditemukan.');
  return job.id;
}

async function listJobs(req, res) {
  const data = unwrap(
    await db('jobs').select('*, requirements:job_requirements(requirement_text)')
      .eq('company_id', req.user.company_id).order('created_at', { ascending: false })
  );
  res.json({ data });
}

async function saveJob(req, res) {
  let id = req.params.id && (await ownJob(req));
  const { value, errors } = pick(req.body, {
    title: [true, 120], department: [false, 80], city: [true, 80], work_model: [true, 10],
    employment_type: [true, 20], salary_range: [false, 80], summary: [false, 2000],
  });
  if (!['WFO', 'Hybrid', 'Remote'].includes(value.work_model)) errors.work_model = 'Pilih model kerja.';
  if (!['Full-time', 'Contract', 'Internship'].includes(value.employment_type)) errors.employment_type = 'Pilih tipe kerja.';
  assertValid(errors);
  value.is_active = req.body.is_active !== false;

  if (id) unwrap(await db('jobs').update(value).eq('id', id));
  else id = unwrap(await db('jobs').insert({ ...value, company_id: req.user.company_id }).select('id').single()).id;
  await syncList('job_requirements', 'job_id', id, 'requirement_text', lines(req.body.requirements));
  res.status(req.params.id ? 200 : 201).json({ data: { id } });
}

async function deleteJob(req, res) {
  const id = await ownJob(req);
  // Menghapus lowongan ikut menghapus lamarannya (cascade), jadi ditolak bila sudah ada pelamar
  const used = unwrap(await db('applications').select('id').eq('job_id', id).limit(1));
  if (used.length) throw httpError(409, 'Lowongan sudah punya pelamar. Nonaktifkan saja lewat Edit.');
  unwrap(await db('jobs').delete().eq('id', id));
  res.status(204).end();
}

module.exports = { loadAdmin, requireCompany, getCompany, saveCompany, stats, listApplications, getApplication, setStatus, listJobs, saveJob, deleteJob };
