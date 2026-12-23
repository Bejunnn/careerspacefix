const { sanitizeHttpUrl } = require('./validateApplication');

const AVAILABILITY = ['Aktif mencari', 'Terbuka untuk tawaran', 'Tidak mencari'];

const text = (value) => (typeof value === 'string' ? value.trim() : '');
const result = (errors, value) => ({ errors: Object.keys(errors).length ? errors : null, value });

/** Tanggal YYYY-MM-DD yang benar-benar ada (menolak mis. 2025-02-30). */
function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function validateProfile(body = {}) {
  const fullName = text(body.full_name);
  const phone = text(body.phone);
  const city = text(body.city);
  const headline = text(body.headline);
  const availability = text(body.availability_status);
  const rawCv = text(body.default_cv_url);
  const cvUrl = rawCv ? sanitizeHttpUrl(rawCv) : null;
  const errors = {};

  if (fullName.length < 2 || fullName.length > 100) errors.full_name = 'Nama harus 2–100 karakter.';
  if (phone && !/^\+?[\d\s-]{8,20}$/.test(phone)) errors.phone = 'Nomor telepon tidak valid.';
  if (city.length > 100) errors.city = 'Kota maksimal 100 karakter.';
  if (headline.length > 120) errors.headline = 'Headline maksimal 120 karakter.';
  if (availability && !AVAILABILITY.includes(availability)) errors.availability_status = 'Status tidak dikenal.';
  if (rawCv && !cvUrl) errors.default_cv_url = 'Tautan harus diawali http:// atau https://.';

  return result(errors, {
    full_name: fullName,
    phone: phone || null,
    city: city || null,
    headline: headline || null,
    availability_status: availability || null,
    default_cv_url: cvUrl,
  });
}

function validateSkill(body = {}) {
  const name = text(body.skill_name);
  const errors = {};
  if (!name || name.length > 50) errors.skill_name = 'Keahlian harus 1–50 karakter.';
  return result(errors, { skill_name: name });
}

function validateExperience(body = {}) {
  const company = text(body.company_name);
  const position = text(body.position);
  const start = text(body.start_date);
  const end = text(body.end_date);
  const description = text(body.description);
  const errors = {};

  if (!company || company.length > 100) errors.company_name = 'Nama perusahaan wajib diisi (maks. 100).';
  if (!position || position.length > 100) errors.position = 'Posisi wajib diisi (maks. 100).';
  if (!isDate(start)) errors.start_date = 'Tanggal mulai wajib diisi.';
  if (end && !isDate(end)) errors.end_date = 'Tanggal selesai tidak valid.';
  else if (end && isDate(start) && end < start) errors.end_date = 'Tidak boleh sebelum tanggal mulai.';
  if (description.length > 2000) errors.description = 'Deskripsi maksimal 2000 karakter.';

  return result(errors, {
    company_name: company,
    position,
    start_date: start,
    end_date: end || null,
    description: description || null,
  });
}

module.exports = { validateProfile, validateSkill, validateExperience };
