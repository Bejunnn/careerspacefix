import { useEffect, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { addHistory, readJson, storageKey, writeJson } from '../../lib/storage';
import { inputClass, secondaryButton } from '../ui';

// Contoh untuk pengunjung yang belum login
const EXAMPLE = {
  name: 'Andi Saputra',
  role: 'Frontend Engineer',
  email: 'andi.saputra@email.id',
  summary:
    'Frontend engineer dengan 3 tahun pengalaman membangun aplikasi web berbasis React dan TypeScript yang cepat, responsif, dan mudah dipelihara.',
  achievement:
    'Mengoptimalkan waktu muat halaman utama sebesar 38% melalui pemisahan bundle dan audit performa komponen.',
};

const BLANK = { name: '', role: '', email: '', summary: '', achievement: '' };

/** Isian awal dari akun dan biodata. Hanya memakai data yang benar-benar ada. */
function fromAccount(user, profile) {
  const skills = profile?.skills?.map((item) => item.skill_name).join(', ');
  const intro = [profile?.headline, profile?.city && `berdomisili di ${profile.city}`].filter(Boolean).join(' ');
  return {
    ...BLANK,
    name: profile?.full_name || user.full_name || '',
    email: user.email || '',
    role: profile?.headline || '',
    summary: [intro && `${intro}.`, skills && `Keahlian: ${skills}.`].filter(Boolean).join(' '),
    achievement: profile?.experiences?.[0]?.description || '',
  };
}

const textareaClass = `${inputClass} !h-auto py-2.5 leading-relaxed`;
const cardClass = 'min-w-0 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-6';
const headingClass = 'text-xs font-bold uppercase tracking-wide text-[#0f172a]';

function Field({ label, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-semibold text-[#0f172a]">{label}</span>
      {children}
    </label>
  );
}

export default function CvBuilder() {
  const { user } = useAuth();
  // key: ganti akun = muat ulang draf milik akun tersebut
  return <CvForm key={user?.id ?? 'guest'} user={user} />;
}

function CvForm({ user }) {
  const draftKey = storageKey('careerspace_cv_draft', user?.id);
  const profile = useFetch(user?.role === 'candidate' ? '/profile' : null);
  // Yang disimpan hanya kolom yang diubah pengguna; sisanya tetap mengikuti profil
  const [edits, setEdits] = useState(() => readJson(draftKey, {}));
  const cv = { ...(user ? fromAccount(user, profile.data) : EXAMPLE), ...edits };
  const [status, setStatus] = useState('idle'); // idle | copied | failed

  // Kembalikan label tombol setelah 2 detik
  useEffect(() => {
    if (status === 'idle') return undefined;
    const id = setTimeout(() => setStatus('idle'), 2000);
    return () => clearTimeout(id);
  }, [status]);

  const bind = (key) => ({
    value: cv[key],
    placeholder: EXAMPLE[key],
    onChange: (event) => {
      const next = { ...edits, [key]: event.target.value };
      setEdits(next);
      writeJson(draftKey, next);
    },
  });

  const contact = [cv.role.trim(), cv.email.trim()].filter(Boolean).join(' · ');
  // Satu baris di textarea = satu poin pencapaian
  const achievements = cv.achievement.split('\n').map((line) => line.trim()).filter(Boolean);

  const record = (action) =>
    addHistory(user?.id, 'CV Builder ATS', `${action} · Target posisi: ${cv.role.trim() || 'belum diisi'}`);

  // Kelas di body membuat aturan cetak hanya aktif lewat tombol ini
  const download = () => {
    record('Unduh PDF');
    document.body.classList.add('printing-cv');
    window.addEventListener('afterprint', () => document.body.classList.remove('printing-cv'), { once: true });
    window.print();
  };

  const copy = async () => {
    const text = [
      cv.name.trim(),
      contact,
      ...(cv.summary.trim() ? ['', 'RINGKASAN PROFIL', cv.summary.trim()] : []),
      ...(achievements.length ? ['', 'PENCAPAIAN UTAMA', ...achievements.map((item) => `— ${item}`)] : []),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
      record('Teks disalin');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <section className={cardClass}>
        <h2 className="text-lg font-bold text-[#0f172a]">Ringkasan CV ATS-Friendly</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          Isi data inti di bawah untuk langsung melihat pratinjau format satu kolom yang mudah dipindai sistem ATS dan
          perekrut.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Nama Lengkap">
            <input type="text" autoComplete="name" className={inputClass} {...bind('name')} />
          </Field>
          <Field label="Target Posisi">
            <input type="text" className={inputClass} {...bind('role')} />
          </Field>
          <Field label="Email Profesional" className="sm:col-span-2">
            <input type="email" autoComplete="email" className={inputClass} {...bind('email')} />
          </Field>
          <Field label="Ringkasan Profil (2–3 kalimat)" className="sm:col-span-2">
            <textarea rows={4} className={textareaClass} {...bind('summary')} />
          </Field>
          <Field label="Contoh Poin Pencapaian Terukur" className="sm:col-span-2">
            <textarea rows={4} className={textareaClass} {...bind('achievement')} />
          </Field>
        </div>
      </section>

      <section id="cv-preview" aria-label="Pratinjau CV" className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="min-w-0 break-words">
            <h2 className="text-2xl font-bold text-[#0f172a]">{cv.name || 'Nama Lengkap'}</h2>
            <p className="mt-1 text-sm text-slate-600">{contact}</p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button type="button" onClick={copy} className={`${secondaryButton} shrink-0`}>
              {status === 'copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              <span aria-live="polite">
                {{ idle: 'Salin Teks', copied: 'Tersalin', failed: 'Gagal menyalin' }[status]}
              </span>
            </button>
            <button type="button" onClick={download} className={`${secondaryButton} shrink-0`}>
              <Download size={16} aria-hidden="true" />
              Unduh PDF
            </button>
          </div>
        </div>

        <div className="mt-5 break-words text-sm leading-relaxed text-slate-700">
          {cv.summary.trim() && (
            <>
              <h3 className={headingClass}>Ringkasan Profil</h3>
              <p className="mt-2 whitespace-pre-line">{cv.summary}</p>
            </>
          )}
          {achievements.length > 0 && (
            <>
              <h3 className={`${headingClass} mt-6`}>Pencapaian Utama</h3>
              <ul className="mt-2 space-y-1.5">
                {achievements.map((item, index) => (
                  <li key={index}>— {item}</li>
                ))}
              </ul>
            </>
          )}
        </div>

        <p className="mt-8 border-t border-slate-100 pt-4 text-xs text-slate-500 print:hidden">
          Format satu kolom standar tanpa grafik atau ikon dekoratif agar terbaca sempurna oleh sistem ATS.
        </p>
      </section>
    </div>
  );
}
