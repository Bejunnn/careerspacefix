import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { api } from '../../lib/api';
import { isUploadedCv } from '../../lib/cv';
import Field from '../Field';
import { focusRing, primaryButton } from '../ui';
import CvUpload from './CvUpload';
import { Card } from './shared';

const KEYS = ['full_name', 'phone', 'city', 'headline', 'availability_status', 'default_cv_url'];

export default function BiodataForm({ profile, onSaved }) {
  const [values, setValues] = useState(() => Object.fromEntries(KEYS.map((key) => [key, profile[key] ?? ''])));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  // File unggahan terakhir, dipakai lagi bila kolom tautan dikosongkan
  const [uploadedUrl, setUploadedUrl] = useState(() => (isUploadedCv(profile.default_cv_url) ? profile.default_cv_url : ''));

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => {
      setValues((current) => ({ ...current, [name]: event.target.value }));
      setErrors((current) => ({ ...current, [name]: undefined }));
      setMessage(null);
    },
  });

  // CV sudah tersimpan di server; samakan isi form agar tidak tertimpa tautan lama
  const handleCvUploaded = (url) => {
    setUploadedUrl(url);
    setLinkOpen(false);
    setValues((current) => ({ ...current, default_cv_url: url }));
    setErrors((current) => ({ ...current, default_cv_url: undefined }));
    setMessage(null);
    onSaved();
  };

  // URL panjang file unggahan tidak ditampilkan di kolom tautan
  const externalLink = isUploadedCv(values.default_cv_url) ? '' : values.default_cv_url;
  const showLink = linkOpen || Boolean(errors.default_cv_url);

  const handleLinkChange = (event) => {
    setValues((current) => ({ ...current, default_cv_url: event.target.value || uploadedUrl }));
    setErrors((current) => ({ ...current, default_cv_url: undefined }));
    setMessage(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await api.put('/profile', values);
      setErrors({});
      setMessage({ ok: true, text: 'Profil tersimpan.' });
      onSaved();
    } catch (error) {
      setErrors(error.fields ?? {});
      setMessage({ ok: false, text: error.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Biodata">
      <form noValidate onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <Field {...field('full_name')} label="Nama lengkap" autoComplete="name" maxLength={100} />
        <Field {...field('phone')} label="Nomor telepon" type="tel" autoComplete="tel" maxLength={20} />
        <Field {...field('city')} label="Kota" maxLength={100} />
        <Field {...field('availability_status')} label="Status ketersediaan" as="select">
          <option value="">Belum diatur</option>
          <option>Aktif mencari</option>
          <option>Terbuka untuk tawaran</option>
          <option>Tidak mencari</option>
        </Field>
        <Field {...field('headline')} label="Headline" placeholder="Contoh: Frontend Developer" maxLength={120} className="sm:col-span-2" />
        <div className="space-y-3 border-t pt-4 sm:col-span-2">
          <h3 className="text-sm font-semibold">{values.default_cv_url ? 'Perbarui CV' : 'Tambahkan CV'}</h3>
          <CvUpload hasCv={Boolean(values.default_cv_url)} onUploaded={handleCvUploaded} onBusyChange={setUploading} />
          <button
            type="button"
            aria-expanded={showLink}
            onClick={() => setLinkOpen((open) => !open)}
            className={`inline-flex items-center gap-1 rounded text-left text-sm font-medium text-primary ${focusRing}`}
          >
            Atau tempel tautan eksternal (Google Drive / LinkedIn)
            <ChevronDown size={16} aria-hidden="true" className={`shrink-0 ${showLink ? 'rotate-180' : ''}`} />
          </button>
          {showLink && (
            <Field
              {...field('default_cv_url')}
              value={externalLink}
              onChange={handleLinkChange}
              label="Tautan CV eksternal"
              type="url"
              placeholder="https://drive.google.com/…"
              hint="Klik Simpan profil untuk memakai tautan ini."
              maxLength={2048}
            />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={saving || uploading} className={primaryButton}>{saving ? 'Menyimpan…' : 'Simpan profil'}</button>
          {message && (
            <p role={message.ok ? 'status' : 'alert'} className={`text-sm ${message.ok ? 'text-status-open' : 'text-status-rejected'}`}>{message.text}</p>
          )}
        </div>
      </form>
    </Card>
  );
}
