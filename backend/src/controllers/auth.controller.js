const bcrypt = require('bcrypt');
const { getSupabase } = require('../config/supabase');
const { httpError, unwrap } = require('../utils/http');
const { jwtSecret, signToken } = require('../middleware/auth');

const USER_FIELDS = 'id, email, full_name, role, created_at';
const ROLES = ['candidate', 'admin_hr'];
// Pembanding saat email tidak ada, agar waktu respons login tidak membocorkannya
const DUMMY_HASH = bcrypt.hashSync('tidak-dipakai', 12);

const text = (value) => (typeof value === 'string' ? value : '');

async function register(req, res) {
  const body = req.body ?? {};
  const full_name = text(body.full_name).trim();
  const email = text(body.email).trim().toLowerCase();
  const password = text(body.password);
  const role = body.role;
  const errors = {};
  if (full_name.length < 2 || full_name.length > 100) errors.full_name = 'Nama harus 2–100 karakter.';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Format email tidak valid.';
  // bcrypt hanya membaca 72 byte pertama
  if (password.length < 8 || Buffer.byteLength(password) > 72) errors.password = 'Kata sandi 8–72 karakter.';
  if (!ROLES.includes(role)) errors.role = 'Pilih peran akun.';
  if (Object.keys(errors).length) throw httpError(400, 'Periksa kembali isian Anda.', errors);

  jwtSecret(); // gagal sebelum akun dibuat bila server belum dikonfigurasi
  const supabase = getSupabase();
  const password_hash = await bcrypt.hash(password, 12);
  const result = await supabase
    .from('users')
    .insert({ full_name, email, password_hash, role })
    .select(USER_FIELDS)
    .single();
  if (result.error?.code === '23505') throw httpError(409, 'Email sudah terdaftar.', { email: 'Email sudah terdaftar.' });
  const user = unwrap(result);

  if (role === 'candidate') {
    const profile = await supabase.from('candidate_profiles').insert({ user_id: user.id, full_name });
    if (profile.error) {
      await supabase.from('users').delete().eq('id', user.id); // batalkan akun setengah jadi
      unwrap(profile);
    }
  }
  res.status(201).json({ data: { token: signToken(user), user } });
}

async function login(req, res) {
  const email = text(req.body?.email).trim().toLowerCase();
  const password = text(req.body?.password);
  if (!email || !password) throw httpError(400, 'Email dan kata sandi wajib diisi.');

  const row = unwrap(
    await getSupabase().from('users').select(`${USER_FIELDS}, password_hash`).eq('email', email).maybeSingle()
  );
  const matches = await bcrypt.compare(password, row?.password_hash || DUMMY_HASH);
  if (!row || !matches) throw httpError(401, 'Email atau kata sandi salah.');

  const { password_hash, ...user } = row;
  res.json({ data: { token: signToken(user), user } });
}

async function me(req, res) {
  const user = unwrap(await getSupabase().from('users').select(USER_FIELDS).eq('id', req.userId).maybeSingle());
  if (!user) throw httpError(401, 'Akun tidak ditemukan. Silakan masuk lagi.');
  res.json({ data: user });
}

module.exports = { register, login, me };
