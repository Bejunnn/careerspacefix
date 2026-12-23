import { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCvAutofill } from '../hooks/useCvAutofill';
import { useFetch } from '../hooks/useFetch';
import { api } from '../lib/api';
import { safeHttpUrl } from '../lib/url';
import Field from './Field';
import { focusRing, primaryButton, secondaryButton } from './ui';

const EMPTY = { applicant_name: '', applicant_email: '', cv_url: '', note_for_hr: '' };

// Validasi cepat di browser; backend tetap memvalidasi ulang
function validate(values) {
  const errors = {};
  if (values.applicant_name.trim().length < 2) errors.applicant_name = 'Nama minimal 2 karakter.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.applicant_email.trim())) errors.applicant_email = 'Format email tidak valid.';
  if (!safeHttpUrl(values.cv_url.trim())) errors.cv_url = 'Masukkan tautan CV yang diawali http:// atau https://.';
  return errors;
}

export default function QuickApplyModal({ job, onClose }) {
  const dialogRef = useRef(null);
  const detail = useFetch(`/jobs/${job.id}`);
  const { user } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState(() => ({ ...EMPTY, applicant_name: user?.full_name ?? '', applicant_email: user?.email ?? '' }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  // Modal hanya di-mount saat terbuka. Isian pelamar tidak ditimpa.
  useCvAutofill(true, (url) => {
    setValues((current) => (current.cv_url ? current : { ...current, cv_url: url }));
    setErrors((current) => ({ ...current, cv_url: undefined }));
  });

  // <dialog> menyediakan focus trap, tombol Escape, dan lapisan teratas
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      dialog.close();
    };
  }, []);

  const handleChange = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending) return;
    setFormError('');

    const found = validate(values);
    setErrors(found);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      event.target.elements[firstInvalid].focus();
      return;
    }

    setSending(true);
    try {
      await api.post('/applications', { job_id: job.id, ...values });
      setSent(true);
    } catch (error) {
      setErrors(error.fields ?? {});
      setFormError(error.message);
    } finally {
      setSending(false);
    }
  };

  const requirements = detail.data?.job_requirements ?? [];
  const field = (name) => ({ name, value: values[name], error: errors[name], onChange: handleChange });

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="apply-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border bg-surface-card p-0 text-ink backdrop:bg-ink/40 sm:m-auto sm:max-w-lg sm:rounded-2xl"
    >
      <div className="sticky top-0 flex items-start justify-between gap-4 border-b bg-surface-card px-5 py-4">
        <div className="min-w-0">
          <h2 id="apply-title" className="text-lg font-bold">Lamar {job.title}</h2>
          <p className="text-sm text-muted">{job.company.name} · {job.city} · {job.work_model}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Tutup" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface-subtle ${focusRing}`}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      {!user ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm text-secondary">Masuk dulu untuk mengirim lamaran dan memantau statusnya.</p>
          <Link to="/login" state={{ from: location }} className={`${primaryButton} mt-5`}>Masuk</Link>
        </div>
      ) : sent ? (
        <div role="status" className="flex flex-col items-center px-6 py-10 text-center">
          <CheckCircle2 size={40} aria-hidden="true" className="text-status-open" />
          <p className="mt-3 font-heading text-lg font-bold">Lamaran terkirim</p>
          <p className="mt-1 text-sm text-secondary">
            Tahap saat ini:{' '}
            <span className="rounded-full bg-status-screening-bg px-2.5 py-0.5 font-semibold text-status-screening">Administrasi</span>
          </p>
          <button type="button" onClick={onClose} autoFocus className={`${primaryButton} mt-6`}>Selesai</button>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit} className="space-y-4 p-5">
          <section aria-label="Kualifikasi utama" className="rounded-lg bg-surface p-4">
            <h3 className="text-sm font-bold">Kualifikasi utama</h3>
            {detail.loading ? (
              <p className="mt-2 text-sm text-muted">Memuat kualifikasi…</p>
            ) : detail.error ? (
              <p className="mt-2 text-sm text-status-rejected">
                {detail.error.message}{' '}
                <button type="button" onClick={detail.reload} className="font-semibold underline">Coba lagi</button>
              </p>
            ) : requirements.length ? (
              <ul className="mt-2 space-y-1.5">
                {requirements.map((item) => (
                  <li key={item.id} className="flex gap-2 text-sm text-secondary">
                    <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                    {item.requirement_text}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">Belum ada kualifikasi yang dicantumkan.</p>
            )}
          </section>

          <Field {...field('applicant_name')} label="Nama lengkap" autoComplete="name" maxLength={100} required />
          <Field {...field('applicant_email')} label="Email" type="email" autoComplete="email" maxLength={254} required />
          <Field {...field('cv_url')} label="Tautan CV" type="url" inputMode="url" placeholder="https://drive.google.com/…" hint="Google Drive, PDF, atau LinkedIn. Pastikan bisa dibuka oleh HR." maxLength={2048} required />
          <Field {...field('note_for_hr')} label="Catatan untuk HR (opsional)" as="textarea" maxLength={1000} />

          {formError && (
            <p role="alert" className="rounded-lg bg-status-rejected-bg px-3 py-2 text-sm text-status-rejected">{formError}</p>
          )}

          <div className="flex gap-3">
            <button type="button" onClick={onClose} className={secondaryButton}>Batal</button>
            <button type="submit" disabled={sending} className={`${primaryButton} flex-1`}>
              {sending ? 'Mengirim…' : 'Kirim Lamaran'}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
