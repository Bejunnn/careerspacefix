const path = require('node:path');

// Harus dimuat sebelum modul lain yang membaca process.env
require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const express = require('express');
const cors = require('cors');
const { isSupabaseConfigured } = require('./config/supabase');
const apiRoutes = require('./routes');
const profileCvRoutes = require('./routes/profileCv');

const PORT = Number(process.env.PORT) || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

const app = express();
app.disable('x-powered-by');
// Di Vercel request lewat proxy: tanpa ini semua pengunjung terhitung satu IP
if (process.env.VERCEL) app.set('trust proxy', 1);

// --- Middleware ---
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: '100kb' }));

// --- Routes ---
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'careerspace-api',
    // Hanya memeriksa keberadaan env, belum menguji koneksi ke database
    supabase: isSupabaseConfigured ? 'configured' : 'not_configured',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/profile', profileCvRoutes);
app.use('/api', apiRoutes);

// --- 404 ---
app.use((req, res) => {
  res.status(404).json({
    error: { message: `Endpoint tidak ditemukan: ${req.method} ${req.originalUrl}` },
  });
});

// --- Error handler (wajib 4 argumen) ---
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);

  let message = 'Terjadi kesalahan pada server';
  if (err.type === 'entity.parse.failed') message = 'Format JSON tidak valid';
  else if (status < 500 || err.expose) message = err.message;

  res.status(status).json({ error: { message, fields: err.fields } });
});

// --- Start ---
if (require.main === module) {
  app.listen(PORT, (error) => {
    if (error) {
      console.error(
        error.code === 'EADDRINUSE'
          ? `Port ${PORT} sudah dipakai proses lain.`
          : error
      );
      process.exit(1);
    }
    console.log(`careerspace. API berjalan di http://localhost:${PORT}`);
    console.log(`CORS origin: ${CORS_ORIGIN}`);
    if (!isSupabaseConfigured) {
      console.warn('Peringatan: Supabase belum dikonfigurasi (lihat .env.example).');
    }
  });
}

module.exports = app;
