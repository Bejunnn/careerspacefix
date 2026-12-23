const { getSupabase } = require('../config/supabase');
const { httpError, isUuid, unwrap } = require('../utils/http');

/** List, simpan, dan hapus bookmark. PUT & DELETE aman diulang (idempoten). */
function savedResource({ table, foreignKey, relation, select, label }) {
  const assertId = (id) => {
    if (!isUuid(id)) throw httpError(404, `${label} tidak ditemukan.`);
  };

  return {
    async list(req, res) {
      const rows = unwrap(
        await getSupabase()
          .from(table)
          .select(`saved_at, ${relation}(${select})`)
          .eq('user_id', req.userId)
          .order('saved_at', { ascending: false })
      );
      res.json({ data: rows.map((row) => ({ ...row[relation.split(':')[0]], saved_at: row.saved_at })) });
    },

    async save(req, res) {
      const { id } = req.params;
      assertId(id);
      const result = await getSupabase()
        .from(table)
        .upsert({ user_id: req.userId, [foreignKey]: id }, { onConflict: `user_id,${foreignKey}`, ignoreDuplicates: true });
      // 23503 = foreign key tidak ada
      if (result.error?.code === '23503') throw httpError(404, `${label} tidak ditemukan.`);
      unwrap(result);
      res.status(204).end();
    },

    async remove(req, res) {
      const { id } = req.params;
      assertId(id);
      unwrap(await getSupabase().from(table).delete().eq('user_id', req.userId).eq(foreignKey, id));
      res.status(204).end();
    },
  };
}

module.exports = {
  companies: savedResource({
    table: 'saved_companies',
    foreignKey: 'company_id',
    relation: 'company:companies',
    select: 'id, name, industry, city, short_description',
    label: 'Perusahaan',
  }),
  jobs: savedResource({
    table: 'saved_jobs',
    foreignKey: 'job_id',
    relation: 'job:jobs',
    select: 'id, title, city, work_model, employment_type, salary_range, is_active, company:companies(id, name)',
    label: 'Lowongan',
  }),
};
