import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ApplicantModal from '../components/admin/ApplicantModal';
import Field from '../components/Field';
import StateMessage from '../components/StateMessage';
import { inputClass, primaryButton, secondaryButton } from '../components/ui';
import { useDebounce } from '../hooks/useDebounce';
import { useFetch } from '../hooks/useFetch';
import { api } from '../lib/api';
import { safeHttpUrl } from '../lib/url';

const TABS = { statistik: 'Statistik Pelamar', pelamar: 'Kelola Pelamar & Seleksi', lowongan: 'Lowongan & Kualifikasi', perusahaan: 'Profil Perusahaan' };
const STATUS = {
  Administrasi: 'bg-status-screening-bg text-status-screening',
  Wawancara: 'bg-status-interview-bg text-status-interview',
  Diterima: 'bg-status-open-bg text-status-open',
  Ditolak: 'bg-status-rejected-bg text-status-rejected',
};
const card = 'rounded-2xl border bg-surface-card p-5';
const alertClass = 'rounded-lg bg-status-rejected-bg px-3 py-2 text-sm text-status-rejected';

function Load({ query, children }) {
  if (query.error) return <StateMessage type="error" message={query.error.message} onRetry={query.reload} />;
  if (query.loading && !query.data) return <StateMessage type="loading" message="Memuat…" />;
  return children(query.data);
}

function Bars({ title, rows }) {
  const max = Math.max(1, ...rows.map((r) => r.total));
  return (
    <section className={card}>
      <h2 className="font-bold">{title}</h2>
      {!rows.length && <p className="mt-2 text-sm text-muted">Belum ada lowongan aktif.</p>}
      {rows.map((r, i) => (
        <div key={i} className="mt-3 text-sm">
          <div className="flex justify-between gap-3"><span>{r.label}</span><b>{r.total}</b></div>
          <div className="mt-1 h-2 rounded-full bg-surface-subtle"><div className="h-2 rounded-full bg-primary" style={{ width: `${(r.total / max) * 100}%` }} /></div>
        </div>
      ))}
    </section>
  );
}

function Stats() {
  const query = useFetch('/admin/stats');
  return (
    <Load query={query}>
      {(d) => (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[{ label: 'Total Pelamar', total: d.total }, ...d.funnel.slice(0, 3)].map((k) => (
              <div key={k.label} className={card}>
                <p className="text-sm text-muted">{k.label}</p>
                <p className="font-heading text-3xl font-extrabold">{k.total}</p>
                {k.label === 'Diterima' && <p className="text-xs text-status-open">Konversi {d.conversion}%</p>}
              </div>
            ))}
          </div>
          <div className="grid gap-4 xl:grid-cols-2">
            <Bars title="Corong seleksi" rows={d.funnel} />
            <Bars title="Pelamar per lowongan aktif" rows={d.per_job} />
          </div>
          <section className={card}>
            <h2 className="font-bold">Pelamar terbaru</h2>
            {!d.recent.length && <p className="mt-2 text-sm text-muted">Belum ada pelamar.</p>}
            {d.recent.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 border-b py-2.5 text-sm last:border-0">
                <span className="min-w-0"><b>{a.applicant_name}</b><span className="block truncate text-muted">{a.job.title}</span></span>
                <span className={`rounded-full px-2.5 py-0.5 font-semibold ${STATUS[a.status]}`}>{a.status}</span>
              </div>
            ))}
          </section>
        </div>
      )}
    </Load>
  );
}

function Applicants() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(null); // { application, mode, status }
  const term = useDebounce(search);
  const query = useFetch(`/admin/applications?${new URLSearchParams({ search: term, status })}`);
  const show = (application, mode, next = application.status) => setOpen({ application, mode, status: next });
  const options = Object.keys(STATUS).map((s) => <option key={s}>{s}</option>);
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-[1fr_200px]">
        <input aria-label="Cari pelamar" placeholder="Cari nama, email, atau posisi" value={search} onChange={(e) => setSearch(e.target.value)} className={inputClass} />
        <select aria-label="Filter tahap" value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}><option value="">Semua tahap</option>{options}</select>
      </div>
      <Load query={query}>
        {(rows) => !rows.length ? <p className={`${card} text-sm text-muted`}>Tidak ada pelamar yang cocok.</p> : (
          <div className="md:overflow-x-auto md:rounded-2xl md:border md:bg-surface-card">
            <table className="block w-full text-left text-sm md:table">
              <thead className="hidden text-muted md:table-header-group">
                <tr>{['Pelamar', 'Posisi', 'CV', 'Tahap', 'Aksi'].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody className="block space-y-3 md:table-row-group">
                {rows.map((a) => (
                  <tr key={a.id} className="block space-y-2 rounded-2xl border bg-surface-card p-4 md:table-row md:rounded-none md:border-0 md:border-t">
                    <td className="block md:table-cell md:p-3">
                      <b>{a.applicant_name}</b><span className="block break-all text-muted">{a.applicant_email}</span>
                    </td>
                    <td className="block md:table-cell md:p-3">{a.job.title}</td>
                    <td className="block md:table-cell md:p-3">
                      {safeHttpUrl(a.cv_url) && <a href={safeHttpUrl(a.cv_url)} target="_blank" rel="noopener noreferrer" className={secondaryButton}>Buka CV</a>}
                    </td>
                    <td className="block md:table-cell md:p-3">
                      <select aria-label={`Tahap ${a.applicant_name}`} value={a.status} onChange={(e) => show(a, 'status', e.target.value)} className={`h-10 rounded-lg px-2 font-semibold ${STATUS[a.status]}`}>{options}</select>
                    </td>
                    <td className="block md:table-cell md:p-3">
                      <button type="button" onClick={() => show(a, 'detail')} className={`${secondaryButton} whitespace-nowrap`}>Detail / Nilai</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Load>
      {open && <ApplicantModal {...open} onClose={() => setOpen(null)} onSaved={() => { setOpen(null); query.reload(); }} />}
    </div>
  );
}

/** Form generik: fields = [name, label, props] */
function Editor({ fields, initial, onSave, onCancel, children }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setErrors({});
    try {
      await onSave(values);
      setMessage('Tersimpan.');
    } catch (error) {
      setErrors(error.fields ?? {});
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className={`${card} grid gap-4 sm:grid-cols-2`}>
      {fields.map(([name, label, props = {}]) => (
        <Field key={name} label={label} name={name} value={values[name] ?? ''} error={errors[name]} onChange={(e) => set(name, e.target.value)} className={props.as === 'textarea' ? 'sm:col-span-2' : ''} {...props} />
      ))}
      {children(values, set)}
      {message && <p role="status" className="text-sm font-semibold sm:col-span-2">{message}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button disabled={busy} className={primaryButton}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
        {onCancel && <button type="button" onClick={onCancel} className={secondaryButton}>Batal</button>}
      </div>
    </form>
  );
}

const choices = (list) => ({ as: 'select', required: true, children: [<option key="" value="">Pilih…</option>, ...list.map((x) => <option key={x}>{x}</option>)] });
const JOB_FIELDS = [
  ['title', 'Judul posisi', { required: true }], ['department', 'Departemen'], ['city', 'Kota', { required: true }],
  ['work_model', 'Model kerja', choices(['WFO', 'Hybrid', 'Remote'])],
  ['employment_type', 'Tipe kerja', choices(['Full-time', 'Contract', 'Internship'])],
  ['salary_range', 'Rentang gaji'], ['summary', 'Ringkasan', { as: 'textarea' }],
  ['requirements', 'Kualifikasi (satu poin per baris)', { as: 'textarea' }],
];

function Jobs() {
  const query = useFetch('/admin/jobs');
  const [editing, setEditing] = useState(null);
  const [failure, setFailure] = useState('');
  const save = async (values) => {
    const body = { ...values, requirements: (values.requirements ?? '').split('\n') };
    await (editing.id ? api.put(`/admin/jobs/${editing.id}`, body) : api.post('/admin/jobs', body));
    setEditing(null);
    query.reload();
  };
  const remove = async (job) => {
    if (!window.confirm(`Hapus lowongan "${job.title}"?`)) return;
    setFailure('');
    try {
      await api.delete(`/admin/jobs/${job.id}`);
      query.reload();
    } catch (error) {
      setFailure(error.message);
    }
  };
  if (editing) {
    return (
      <Editor key={editing.id ?? 'new'} fields={JOB_FIELDS} initial={editing} onSave={save} onCancel={() => setEditing(null)}>
        {(values, set) => (
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={values.is_active} onChange={(e) => set('is_active', e.target.checked)} /> Tayang untuk pelamar
          </label>
        )}
      </Editor>
    );
  }
  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setEditing({ is_active: true })} className={primaryButton}>Buat lowongan</button>
      {failure && <p role="alert" className={alertClass}>{failure}</p>}
      <Load query={query}>
        {(jobs) => !jobs.length ? <p className={`${card} text-sm text-muted`}>Belum ada lowongan.</p> : jobs.map((job) => (
          <article key={job.id} className={`${card} flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <h2 className="font-bold">{job.title}</h2>
              <p className="text-sm text-muted">{job.city}, {job.work_model}, {job.employment_type}. {job.is_active ? 'Tayang' : 'Nonaktif'}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" className={secondaryButton} onClick={() => setEditing({ ...job, requirements: job.requirements.map((r) => r.requirement_text).join('\n') })}>Edit</button>
              <button type="button" className={secondaryButton} onClick={() => remove(job)}>Hapus</button>
            </div>
          </article>
        ))}
      </Load>
    </div>
  );
}

const COMPANY_FIELDS = [
  ['name', 'Nama perusahaan', { required: true }], ['industry', 'Industri', { required: true }],
  ['category', 'Kategori', { required: true }], ['city', 'Kota', { required: true }],
  ['employee_scale', 'Skala karyawan'], ['website_url', 'Website', { type: 'url' }],
  ['short_description', 'Deskripsi singkat', { as: 'textarea', maxLength: 300 }],
  ['full_description', 'Deskripsi lengkap', { as: 'textarea', maxLength: 3000 }],
];

function Benefits({ items, onChange }) {
  const [text, setText] = useState('');
  const add = () => {
    const next = text.trim();
    if (next && !items.includes(next)) onChange([...items, next]);
    setText('');
  };
  return (
    <fieldset className="sm:col-span-2">
      <legend className="mb-1 text-sm font-semibold">Benefit</legend>
      <div className="flex gap-2">
        <input aria-label="Benefit baru" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} className={inputClass} />
        <button type="button" onClick={add} className={secondaryButton}>Tambah</button>
      </div>
      <ul className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item}><button type="button" aria-label={`Hapus ${item}`} onClick={() => onChange(items.filter((x) => x !== item))} className="rounded-full bg-surface-subtle px-3 py-1 text-sm">{item} ×</button></li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-muted">Perubahan benefit berlaku setelah Simpan.</p>
    </fieldset>
  );
}

export default function AdminHrPage() {
  const [params] = useSearchParams();
  const company = useFetch('/admin/company');
  const [saved, setSaved] = useState(null);
  const data = saved ?? company.data;
  const requested = TABS[params.get('tab')] ? params.get('tab') : 'statistik';
  const active = data ? requested : 'perusahaan';

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Admin HR</h1>
      <Load query={company}>
        {() => (
          <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
            <nav aria-label="Menu Admin HR" className="min-w-0 rounded-2xl border bg-surface-card p-1.5">
              <ul className="flex gap-1 overflow-x-auto lg:flex-col">
                {Object.entries(TABS).filter(([id]) => data || id === 'perusahaan').map(([id, label]) => (
                  <li key={id} className="shrink-0">
                    <Link to={`?tab=${id}`} aria-current={active === id ? 'page' : undefined} className={`flex h-10 items-center whitespace-nowrap rounded-lg px-3 text-sm font-medium ${active === id ? 'bg-status-screening-bg text-primary' : 'text-secondary hover:bg-surface-subtle'}`}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="min-w-0 space-y-3">
              {active === 'statistik' && <Stats />}
              {active === 'pelamar' && <Applicants />}
              {active === 'lowongan' && <Jobs />}
              {active === 'perusahaan' && (
                <>
                  {!data && <p className="text-sm text-secondary">Langkah pertama: buat profil perusahaan Anda untuk membuka menu lainnya.</p>}
                  <Editor
                    fields={COMPANY_FIELDS}
                    initial={{ ...data, benefits: data?.benefits.map((b) => b.benefit_name) ?? [] }}
                    onSave={async (values) => setSaved((await api.put('/admin/company', values)).data)}
                  >
                    {(values, set) => <Benefits items={values.benefits} onChange={(next) => set('benefits', next)} />}
                  </Editor>
                </>
              )}
            </div>
          </div>
        )}
      </Load>
    </div>
  );
}
