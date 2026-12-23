import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { formatPeriod } from '../../lib/format';
import Field from '../Field';
import { focusRing, primaryButton, secondaryButton } from '../ui';
import { Card } from './shared';

const EMPTY = { company_name: '', position: '', start_date: '', end_date: '', description: '' };
const iconButton = `flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-surface-subtle ${focusRing}`;

function ExperienceForm({ initial, onSaved, onCancel }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(Object.keys(EMPTY).map((key) => [key, initial[key] ?? ''])),
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (initial.id) await api.put(`/profile/experiences/${initial.id}`, values);
      else await api.post('/profile/experiences', values);
      onSaved();
    } catch (error) {
      setErrors(error.fields ?? {});
      setFormError(error.message);
      setSaving(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4 rounded-lg bg-surface p-4 sm:grid-cols-2">
      <Field {...field('position')} label="Posisi" maxLength={100} autoFocus />
      <Field {...field('company_name')} label="Perusahaan" maxLength={100} />
      <Field {...field('start_date')} label="Tanggal mulai" type="date" />
      <Field {...field('end_date')} label="Tanggal selesai" type="date" hint="Kosongkan jika masih bekerja di sini." />
      <Field {...field('description')} label="Deskripsi (opsional)" as="textarea" maxLength={2000} className="sm:col-span-2" />
      {formError && <p role="alert" className="text-sm text-status-rejected sm:col-span-2">{formError}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <button type="submit" disabled={saving} className={primaryButton}>{saving ? 'Menyimpan…' : 'Simpan pengalaman'}</button>
        <button type="button" onClick={onCancel} className={secondaryButton}>Batal</button>
      </div>
    </form>
  );
}

export default function ExperienceEditor({ experiences, onChange }) {
  const [editingId, setEditingId] = useState(null); // id, 'new', atau null
  const [error, setError] = useState('');

  const done = () => {
    setEditingId(null);
    onChange();
  };

  const remove = async (item) => {
    if (!window.confirm(`Hapus pengalaman "${item.position}" di ${item.company_name}?`)) return;
    setError('');
    try {
      await api.delete(`/profile/experiences/${item.id}`);
      onChange();
    } catch (failure) {
      setError(failure.message);
    }
  };

  return (
    <Card
      title="Pengalaman kerja"
      action={
        <button type="button" onClick={() => setEditingId('new')} className={secondaryButton}>
          <Plus size={16} aria-hidden="true" />Tambah
        </button>
      }
    >
      {error && <p role="alert" className="mb-3 text-sm text-status-rejected">{error}</p>}
      {editingId === 'new' && <ExperienceForm initial={EMPTY} onSaved={done} onCancel={() => setEditingId(null)} />}
      {experiences.length === 0 && editingId !== 'new' && <p className="text-sm text-muted">Belum ada pengalaman kerja.</p>}
      <ul className="divide-y">
        {experiences.map((item) => (
          <li key={item.id} className="py-4 first:pt-0 last:pb-0">
            {editingId === item.id ? (
              <ExperienceForm initial={item} onSaved={done} onCancel={() => setEditingId(null)} />
            ) : (
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold">{item.position}</h3>
                  <p className="text-sm text-secondary">{item.company_name}</p>
                  <p className="num mt-1 text-xs text-muted">{formatPeriod(item.start_date, item.end_date)}</p>
                  {item.description && <p className="mt-2 whitespace-pre-line break-words text-sm text-secondary">{item.description}</p>}
                </div>
                <div className="flex shrink-0">
                  <button type="button" aria-label={`Ubah ${item.position}`} onClick={() => setEditingId(item.id)} className={iconButton}><Pencil size={16} aria-hidden="true" /></button>
                  <button type="button" aria-label={`Hapus ${item.position}`} onClick={() => remove(item)} className={iconButton}><Trash2 size={16} aria-hidden="true" /></button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
