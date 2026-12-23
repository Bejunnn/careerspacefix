const { createClient } = require('@supabase/supabase-js');

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;

const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

// Service role key melewati Row Level Security: hanya boleh dipakai di backend.
// Jika env belum diisi, server tetap bisa berjalan (supabase = null).
const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

/** Dipakai route yang membutuhkan database. */
function getSupabase() {
  if (!supabase) {
    const error = new Error(
      'Supabase belum dikonfigurasi. Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di backend/.env'
    );
    error.status = 503;
    error.expose = true;
    throw error;
  }
  return supabase;
}

module.exports = { getSupabase, isSupabaseConfigured };
