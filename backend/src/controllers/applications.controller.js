const { getSupabase } = require('../config/supabase');
const { httpError, unwrap } = require('../utils/http');
const { validateApplication } = require('../utils/validateApplication');

async function createApplication(req, res) {
  const { errors, value } = validateApplication(req.body);
  if (errors) throw httpError(400, 'Periksa kembali isian Anda.', errors);

  const supabase = getSupabase();
  const job = unwrap(
    await supabase.from('jobs').select('id').eq('id', value.job_id).eq('is_active', true).maybeSingle()
  );
  if (!job) throw httpError(404, 'Lowongan tidak ditemukan atau sudah ditutup.');

  const result = await supabase
    .from('applications')
    .insert({ ...value, user_id: req.userId, status: 'Administrasi' })
    .select('id, job_id, status, applied_at')
    .single();

  // 23505 = melanggar partial unique index (masih ada lamaran aktif / belum ditolak)
  if (result.error?.code === '23505') {
    throw httpError(409, 'Email ini masih memiliki lamaran aktif pada lowongan tersebut.');
  }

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
