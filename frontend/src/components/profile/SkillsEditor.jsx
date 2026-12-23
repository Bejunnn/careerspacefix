import { useState } from 'react';
import { Check, Pencil, Plus, X } from 'lucide-react';
import { api } from '../../lib/api';
import { focusRing, inputClass, primaryButton } from '../ui';
import { Card } from './shared';

const iconButton = `flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-surface-card hover:text-ink ${focusRing}`;

export default function SkillsEditor({ skills, onChange }) {
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(null); // { id, value }
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (action, onDone) => {
    setBusy(true);
    setError('');
    try {
      await action();
      onDone?.();
      onChange();
    } catch (failure) {
      setError(failure.fields?.skill_name ?? failure.message);
    } finally {
      setBusy(false);
    }
  };

  const add = (event) => {
    event.preventDefault();
    if (name.trim()) run(() => api.post('/profile/skills', { skill_name: name }), () => setName(''));
  };

  const rename = (event) => {
    event.preventDefault();
    run(() => api.put(`/profile/skills/${editing.id}`, { skill_name: editing.value }), () => setEditing(null));
  };

  return (
    <Card title="Keahlian">
      {skills.length === 0 && <p className="mb-3 text-sm text-muted">Belum ada keahlian.</p>}
      <ul className="mb-4 flex flex-wrap gap-2">
        {skills.map((skill) => (
          <li key={skill.id} className="flex min-h-9 items-center gap-1 rounded-lg bg-surface-subtle py-1 pl-3 pr-1 text-sm">
            {editing?.id === skill.id ? (
              <form onSubmit={rename} className="flex items-center gap-1">
                <input
                  autoFocus
                  aria-label="Nama keahlian"
                  value={editing.value}
                  maxLength={50}
                  onChange={(e) => setEditing({ id: skill.id, value: e.target.value })}
                  onKeyDown={(e) => e.key === 'Escape' && setEditing(null)}
                  className="w-32 rounded border bg-surface-card px-2 py-0.5"
                />
                <button type="submit" disabled={busy} aria-label="Simpan" className={iconButton}><Check size={14} aria-hidden="true" /></button>
              </form>
            ) : (
              <>
                <span>{skill.skill_name}</span>
                <button type="button" aria-label={`Ubah ${skill.skill_name}`} onClick={() => setEditing({ id: skill.id, value: skill.skill_name })} className={iconButton}>
                  <Pencil size={13} aria-hidden="true" />
                </button>
                <button type="button" disabled={busy} aria-label={`Hapus ${skill.skill_name}`} onClick={() => run(() => api.delete(`/profile/skills/${skill.id}`))} className={iconButton}>
                  <X size={14} aria-hidden="true" />
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="flex gap-2">
        <input aria-label="Keahlian baru" placeholder="Tambah keahlian" value={name} maxLength={50} onChange={(e) => setName(e.target.value)} className={inputClass} />
        <button type="submit" disabled={busy} className={`${primaryButton} !h-11`}><Plus size={16} aria-hidden="true" />Tambah</button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-status-rejected">{error}</p>}
    </Card>
  );
}
