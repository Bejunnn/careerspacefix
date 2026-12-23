const { getSupabase } = require('../config/supabase');
const { httpError, isUuid, queryText, containsPattern, unwrap } = require('../utils/http');

const toListItem = ({ jobs, ...company }) => ({ ...company, active_jobs_count: jobs?.[0]?.count ?? 0 });

async function listCompanies(req, res) {
  const search = queryText(req.query.search);

  let query = getSupabase()
    .from('companies')
    .select('id, name, industry, category, city, employee_scale, website_url, short_description, is_verified, jobs(count)')
    .eq('is_verified', true)
    .eq('jobs.is_active', true)
    .order('name')
    .limit(100);

  if (search) query = query.ilike('name', containsPattern(search));
  for (const column of ['city', 'industry', 'category']) {
    const value = queryText(req.query[column]);
    if (value) query = query.eq(column, value);
  }

  res.json({ data: unwrap(await query).map(toListItem) });
}

async function getCompany(req, res) {
  const { id } = req.params;
  if (!isUuid(id)) throw httpError(404, 'Perusahaan tidak ditemukan.');

  const company = unwrap(
    await getSupabase()
      .from('companies')
      .select(
        '*, benefits:company_benefits(id, benefit_name), jobs(id, title, department, city, work_model, employment_type, salary_range, summary, created_at)'
      )
      .eq('id', id)
      .eq('is_verified', true)
      .eq('jobs.is_active', true)
      .order('created_at', { referencedTable: 'jobs', ascending: false })
      .maybeSingle()
  );
  if (!company) throw httpError(404, 'Perusahaan tidak ditemukan.');

  res.json({ data: company });
}

module.exports = { listCompanies, getCompany };
