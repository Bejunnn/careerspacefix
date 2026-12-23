const { isUuid } = require('./http');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Kembalikan URL yang sudah dinormalisasi jika http/https, selain itu null. */
function sanitizeHttpUrl(value) {
  if (!/^https?:\/\//i.test(value) || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (!url.hostname.includes('.') || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

const text = (value) => (typeof value === 'string' ? value.trim() : '');

function validateApplication(body = {}) {
  const jobId = text(body.job_id);
  const name = text(body.applicant_name);
  const email = text(body.applicant_email).toLowerCase();
  const cvUrl = sanitizeHttpUrl(text(body.cv_url));
  const note = text(body.note_for_hr);
  const errors = {};

  if (!isUuid(jobId)) errors.job_id = 'Lowongan tidak valid.';
  if (name.length < 2 || name.length > 100) errors.applicant_name = 'Nama harus 2–100 karakter.';
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) errors.applicant_email = 'Format email tidak valid.';
  if (!cvUrl) errors.cv_url = 'Masukkan tautan CV yang diawali http:// atau https://.';
  if (note.length > 1000) errors.note_for_hr = 'Catatan maksimal 1000 karakter.';

  // status sengaja tidak dibaca dari body
  return {
    errors: Object.keys(errors).length ? errors : null,
    value: { job_id: jobId, applicant_name: name, applicant_email: email, cv_url: cvUrl, note_for_hr: note || null },
  };
}

module.exports = { validateApplication, sanitizeHttpUrl };
