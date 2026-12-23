const { getSupabase } = require('../config/supabase');
const { httpError, isUuid, queryText, containsPattern, unwrap } = require('../utils/http');

const JOB_FIELDS =
  'id, company_id, title, department, city, work_model, employment_type, salary_range, summary, created_at, company:companies!inner(id, name, city, is_verified)';

async function listJobs(req, res) {
  const supabase = getSupabase();
  const search = queryText(req.query.search);
  const city = queryText(req.query.city);
  const workModel = queryText(req.query.work_model);
  const companyId = queryText(req.query.company_id);

  if (workModel && !['WFO', 'Hybrid', 'Remote'].includes(workModel)) {
    throw httpError(400, 'work_model harus WFO, Hybrid, atau Remote.');
  }
  if (companyId && !isUuid(companyId)) throw httpError(400, 'company_id tidak valid.');

  let query = supabase
    .from('jobs')
    .select(JOB_FIELDS)
    .eq('is_active', true)
    .eq('company.is_verified', true)
    .order('created_at', { ascending: false })
    .limit(100);

  if (city) query = query.eq('city', city);
  if (workModel) query = query.eq('work_model', workModel);
  if (companyId) query = query.eq('company_id', companyId);

  if (search) {
    // Cari di judul, divisi, dan nama perusahaan
    const pattern = containsPattern(search);
    const matches = unwrap(await supabase.from('companies').select('id').ilike('name', pattern));
    const filters = [`title.ilike."${pattern}"`, `department.ilike."${pattern}"`];
    if (matches.length) filters.push(`company_id.in.(${matches.map((c) => c.id).join(',')})`);
    query = query.or(filters.join(','));
  }

  res.json({ data: unwrap(await query) });
}

async function getJob(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) throw httpError(404, 'Lowongan tidak ditemukan.');

  const job = unwrap(
    await getSupabase()
      .from('jobs')
      .select(`${JOB_FIELDS}, job_requirements(id, requirement_text)`)
      .eq('id', id)
      .eq('is_active', true)
      .eq('company.is_verified', true)
      .maybeSingle()
  );
  if (!job) throw httpError(404, 'Lowongan tidak ditemukan.');

  res.json({ data: job });
}

module.exports = { listJobs, getJob };
