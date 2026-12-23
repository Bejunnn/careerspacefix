const { randomUUID } = require('crypto');
const { getSupabase } = require('../config/supabase');
const { httpError, unwrap } = require('../utils/http');

const BUCKET = 'cvs';

// Jenis file ditentukan dari isinya, karena mimetype dari browser bisa dipalsukan
const TYPES = [
  { ext: 'pdf', mime: 'application/pdf', magic: Buffer.from('%PDF-') },
  { ext: 'jpg', mime: 'image/jpeg', magic: Buffer.from([0xff, 0xd8, 0xff]) },
  { ext: 'png', mime: 'image/png', magic: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) },
];
const detectType = (buffer) => TYPES.find((t) => buffer.subarray(0, t.magic.length).equals(t.magic));

async function uploadCvFile(req, res) {
  if (!req.file) throw httpError(400, 'Pilih file CV terlebih dahulu.');
  const type = detectType(req.file.buffer);
  if (!type) throw httpError(400, 'Isi file bukan PDF, JPG, atau PNG yang valid.');

  const supabase = getSupabase();
  // UUID membuat URL publik tidak bisa ditebak
  const path = `${req.userId}-${Date.now()}-${randomUUID()}.${type.ext}`;
  const bucket = supabase.storage.from(BUCKET);

  const { error } = await bucket.upload(path, req.file.buffer, { contentType: type.mime, upsert: false });
  if (error) {
    console.error('Upload CV gagal:', error);
    throw httpError(502, 'Gagal mengunggah CV. Coba lagi.');
  }
  const cv_url = bucket.getPublicUrl(path).data.publicUrl;

  const result = await supabase
    .from('candidate_profiles')
    .update({ default_cv_url: cv_url })
    .eq('user_id', req.userId)
    .select('id')
    .maybeSingle();

  if (result.error || !result.data) {
    await bucket.remove([path]); // jangan tinggalkan file yatim
    unwrap(result);
    throw httpError(404, 'Lengkapi dan simpan biodata terlebih dahulu.');
  }

  res.status(201).json({ cv_url });
}

async function getMyCv(req, res) {
  const profile = unwrap(
    await getSupabase().from('candidate_profiles').select('default_cv_url').eq('user_id', req.userId).maybeSingle()
  );
  res.json({ cv_url: profile?.default_cv_url ?? null });
}

module.exports = { uploadCvFile, getMyCv };
