const { getSupabase } = require('../config/supabase');
const { httpError, unwrap } = require('../utils/http');
const { validateApplication } = require('../utils/validateApplication');

const DUPLICATE_MESSAGE = 'Anda masih memiliki lamaran aktif pada lowongan ini.';
const REJECTED = ['ditolak', 'rejected'];

async function createApplication(req, res) {
  const supabase = getSupabase();
  // Identitas dan role dibaca dari database berdasarkan token, bukan dari req.body
  const account = unwrap(
    await supabase.from('users').select('id, email, full_name, role').eq('id', req.userId).maybeSingle()
  );
  if (!account) throw httpError(401, 'Akun tidak ditemukan. Silakan masuk lagi.');
  if (account.role !== 'candidate') throw httpError(403, 'Hanya akun kandidat yang dapat mengirim lamaran.');

  const { errors, value } = validateApplication({
    ...req.body,
    applicant_name: account.full_name,
    applicant_email: account.email,
  });
  if (errors) throw httpError(400, 'Periksa kembali isian Anda.', errors);

  const job = unwrap(
    await supabase.from('jobs').select('id').eq('id', value.job_id).eq('is_active', true).maybeSingle()
  );
  if (!job) throw httpError(404, 'Lowongan tidak ditemukan atau sudah ditutup.');

  const previous = unwrap(
    await supabase.from('applications').select('status').eq('job_id', value.job_id).eq('user_id', account.id)
  );
  if (previous.some((item) => !REJECTED.includes(String(item.status).toLowerCase()))) {
    throw httpError(409, DUPLICATE_MESSAGE);
  }

  const result = await supabase
    .from('applications')
    .insert({ ...value, user_id: account.id, status: 'Administrasi' })
    .select('id, job_id, status, applied_at')
    .single();

  // 23505 = partial unique index: dua permintaan bersamaan
  if (result.error?.code === '23505') throw httpError(409, DUPLICATE_MESSAGE);

  res.status(201).json({ data: unwrap(result) });
}

async function listMyApplications(req, res) {
  const data = unwrap(
    await getSupabase()
      .from('applications')
      .select(
        'id, applicant_name, applicant_email, cv_url, note_for_hr, status, applied_at, updated_at, hr_message, hr_updated_at, job:jobs(id, title, city, work_model, employment_type, salary_range, is_active, company:companies(id, name))'
      )
      .eq('user_id', req.userId)
      .order('applied_at', { ascending: false })
  );
  res.json({ data });
}

module.exports = { createApplication, listMyApplications };
