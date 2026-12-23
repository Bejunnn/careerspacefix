const { getSupabase } = require('../config/supabase');
const { httpError, isUuid, unwrap } = require('../utils/http');
const { validateProfile, validateSkill, validateExperience } = require('../utils/validateProfile');

const PROFILE_FIELDS = 'id, full_name, phone, city, headline, availability_status, default_cv_url';

function check({ errors, value }) {
  if (errors) throw httpError(400, 'Periksa kembali isian Anda.', errors);
  return value;
}

/** Ambil id profil milik user; buat profil kosong bila belum ada. */
async function ensureProfileId(userId) {
  const supabase = getSupabase();
  unwrap(
    await supabase
      .from('candidate_profiles')
      .upsert({ user_id: userId, full_name: '' }, { onConflict: 'user_id', ignoreDuplicates: true })
  );
  return unwrap(await supabase.from('candidate_profiles').select('id').eq('user_id', userId).single()).id;
}

async function getProfile(req, res) {
  const supabase = getSupabase();
  const user = unwrap(await supabase.from('users').select('email').eq('id', req.userId).maybeSingle());
  if (!user) throw httpError(401, 'Akun tidak ditemukan. Silakan masuk lagi.');

  const profile = unwrap(
    await supabase
      .from('candidate_profiles')
      .select(`${PROFILE_FIELDS}, skills:candidate_skills(id, skill_name), experiences(*)`)
      .eq('user_id', req.userId)
      .order('skill_name', { referencedTable: 'candidate_skills' })
      .order('start_date', { referencedTable: 'experiences', ascending: false })
      .maybeSingle()
  );

  res.json({ data: { full_name: '', skills: [], experiences: [], ...profile, email: user.email } });
}

async function updateProfile(req, res) {
  const value = check(validateProfile(req.body));
  const data = unwrap(
    await getSupabase()
      .from('candidate_profiles')
      .upsert({ ...value, user_id: req.userId }, { onConflict: 'user_id' })
      .select(PROFILE_FIELDS)
      .single()
  );
  res.json({ data });
}

/** CRUD untuk tabel anak profil. Selalu dibatasi pada profile_id milik user. */
function childResource(table, validate, { orderBy, ascending = true, uniqueColumn }) {
  const assertUnique = async (profileId, value, ignoreId) => {
    if (!uniqueColumn) return;
    const rows = unwrap(await getSupabase().from(table).select(`id, ${uniqueColumn}`).eq('profile_id', profileId));
    const wanted = value[uniqueColumn].toLowerCase();
    if (rows.some((row) => row.id !== ignoreId && row[uniqueColumn].toLowerCase() === wanted)) {
      throw httpError(409, 'Data tersebut sudah ada.');
    }
  };

  const found = (row) => {
    if (!row) throw httpError(404, 'Data tidak ditemukan.');
    return row;
  };

  const assertId = (id) => {
    if (!isUuid(id)) throw httpError(404, 'Data tidak ditemukan.');
  };

  return {
    async list(req, res) {
      const profileId = await ensureProfileId(req.userId);
      const data = unwrap(
        await getSupabase().from(table).select('*').eq('profile_id', profileId).order(orderBy, { ascending })
      );
      res.json({ data });
    },

    async create(req, res) {
      const value = check(validate(req.body));
      const profileId = await ensureProfileId(req.userId);
      await assertUnique(profileId, value);
      const data = unwrap(
        await getSupabase().from(table).insert({ ...value, profile_id: profileId }).select().single()
      );
      res.status(201).json({ data });
    },

    async update(req, res) {
      assertId(req.params.id);
      const value = check(validate(req.body));
      const profileId = await ensureProfileId(req.userId);
      await assertUnique(profileId, value, req.params.id);
      const data = unwrap(
        await getSupabase()
          .from(table)
          .update(value)
          .eq('id', req.params.id)
          .eq('profile_id', profileId)
          .select()
          .maybeSingle()
      );
      res.json({ data: found(data) });
    },

    async remove(req, res) {
      assertId(req.params.id);
      const profileId = await ensureProfileId(req.userId);
      const data = unwrap(
        await getSupabase()
          .from(table)
          .delete()
          .eq('id', req.params.id)
          .eq('profile_id', profileId)
          .select('id')
          .maybeSingle()
      );
      found(data);
      res.status(204).end();
    },
  };
}

module.exports = {
  getProfile,
  updateProfile,
  skills: childResource('candidate_skills', validateSkill, { orderBy: 'skill_name', uniqueColumn: 'skill_name' }),
  experiences: childResource('experiences', validateExperience, { orderBy: 'start_date', ascending: false }),
};
