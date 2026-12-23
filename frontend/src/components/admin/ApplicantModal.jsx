import { useEffect, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { api } from '../../lib/api';
import { formatDate, formatPeriod } from '../../lib/format';
import { safeHttpUrl } from '../../lib/url';
import StateMessage from '../StateMessage';
import { focusRing, inputClass, primaryButton, secondaryButton } from '../ui';

const PLACEHOLDERS = {
  Administrasi: 'Contoh: Berkas Anda sedang kami tinjau. Mohon menunggu kabar selanjutnya...',
  Wawancara: 'Contoh: Jadwal wawancara Selasa pukul 10.00 WIB via Google Meet. Harap siapkan portofolio...',
  Diterima: 'Contoh: Selamat bergabung! HR akan menghubungi Anda untuk offering & dokumen onboarding...',
  Ditolak: 'Contoh: Terima kasih telah melamar. Saat ini kualifikasi belum sesuai...',
};

function Section({ title, children }) {
  return (
    <section className="rounded-2xl border bg-surface-card p-4">
      <h3 className="mb-2 font-bold">{title}</h3>
      {children}
    </section>
  );
}

const Empty = ({ children }) => <p className="text-sm text-muted">{children}</p>;

function Detail({ id }) {
  const { data, error, reload } = useFetch(`/admin/applications/${id}`);
  if (error) return <StateMessage type="error" message={error.message} onRetry={reload} />;
  if (!data) return <StateMessage type="loading" message="Memuat detail pelamar…" />;
  const cvUrl = safeHttpUrl(data.cv_url);
  const contact = [data.applicant_email, data.phone, data.city].filter(Boolean).join(', ');

  return (
    <div className="space-y-3">
      <Section title={data.headline || 'Headline belum diisi'}>
        <p className="break-words text-sm text-secondary">{contact}</p>
        <p className="mt-1 text-sm text-secondary">Ketersediaan: {data.availability_status || 'belum diisi'}</p>
        <p className="mt-1 text-xs text-muted">Melamar pada {formatDate(data.applied_at)}</p>
        {cvUrl && (
          <a href={cvUrl} target="_blank" rel="noopener noreferrer" className={`${secondaryButton} mt-3`}>
            Buka CV <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </Section>

      <div className="grid gap-3 md:grid-cols-2">
        <Section title="Kualifikasi lowongan">
          {!data.job_requirements.length && <Empty>Lowongan ini belum punya daftar kualifikasi.</Empty>}
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {data.job_requirements.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </Section>
        <Section title="Skill pelamar">
          {!data.skills.length && <Empty>Pelamar belum menambahkan skill.</Empty>}
          <ul className="flex flex-wrap gap-2">
            {data.skills.map((s) => <li key={s.id} className="rounded-full bg-status-screening-bg px-3 py-1 text-sm text-primary">{s.skill_name}</li>)}
          </ul>
        </Section>
      </div>

      <Section title="Pengalaman kerja">
        {!data.experiences.length && <Empty>Belum ada pengalaman kerja.</Empty>}
        <ul className="space-y-3 text-sm">
          {data.experiences.map((x) => (
            <li key={x.id}>
              <p className="font-semibold">{x.position}, {x.company_name}</p>
              <p className="text-xs text-muted">{formatPeriod(x.start_date, x.end_date)}</p>
              {x.description && <p className="mt-1 whitespace-pre-line text-secondary">{x.description}</p>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Catatan dari pelamar">
        {data.note ? <p className="whitespace-pre-line break-words text-sm">{data.note}</p> : <Empty>Pelamar tidak menulis catatan.</Empty>}
      </Section>
    </div>
  );
}

function StatusForm({ application, initialStatus, onClose, onSaved }) {
  // Pesan lama hanya diisikan ulang bila tahapnya tidak berubah
  const messageFor = (next) => (next === application.status ? application.hr_message ?? '' : '');
  const [status, setStatus] = useState(initialStatus);
  const [message, setMessage] = useState(() => messageFor(initialStatus));
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  const changeStatus = (next) => {
    // Teks yang sudah diketik HR dipertahankan
    if (message === messageFor(status)) setMessage(messageFor(next));
    setStatus(next);
  };
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setFailure('');
    try {
      await api.patch(`/admin/applications/${application.id}/status`, { status, hr_message: message });
      onSaved();
    } catch (error) {
      setFailure(error.fields?.hr_message ?? error.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border bg-surface-card p-4">
      <label className="block text-sm font-semibold">
        Tahap seleksi
        <select value={status} onChange={(e) => changeStatus(e.target.value)} className={`${inputClass} mt-1`}>
          {Object.keys(PLACEHOLDERS).map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold">
        Pesan / Saran untuk Pelamar <span className="font-normal text-muted">(opsional)</span>
        <textarea rows={4} maxLength={2000} value={message} placeholder={PLACEHOLDERS[status]} onChange={(e) => setMessage(e.target.value)} className={`${inputClass} mt-1 h-auto py-2 font-normal`} />
      </label>
      {failure && <p role="alert" className="text-sm text-status-rejected">{failure}</p>}
      <div className="flex gap-2">
        <button disabled={busy} className={primaryButton}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
        <button type="button" onClick={onClose} className={secondaryButton}>Batal</button>
      </div>
    </form>
  );
}

export default function ApplicantModal({ application, mode, status, onClose, onSaved }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      aria-labelledby="applicant-title"
      className={`m-auto max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border bg-[#F5F7FC] p-4 text-ink backdrop:bg-ink/40 sm:p-5 ${mode === 'detail' ? 'max-w-3xl' : 'max-w-lg'}`}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="applicant-title" className="text-lg font-extrabold">{application.applicant_name}</h2>
          <p className="text-sm text-muted">{application.job.title}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Tutup" className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg hover:bg-surface-subtle ${focusRing}`}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="space-y-3">
        {mode === 'detail' && <Detail id={application.id} />}
        <StatusForm application={application} initialStatus={status} onClose={onClose} onSaved={onSaved} />
      </div>
    </dialog>
  );
}
