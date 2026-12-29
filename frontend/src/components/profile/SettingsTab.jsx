import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { readJson, storageKey, writeJson } from '../../lib/storage';
import { Card } from './shared';

const KEY = 'careerspace_notifications';
const DEFAULTS = { email: true, status: true, jobs: true, tips: false };
const OPTIONS = [
  ['email', 'Notifikasi lewat email'],
  ['status', 'Perubahan status lamaran'],
  ['jobs', 'Lowongan baru dari perusahaan tersimpan'],
  ['tips', 'Tips karier'],
];
const ROLES = { candidate: 'Kandidat', admin_hr: 'Admin HR' };

export default function SettingsTab() {
  const { user } = useAuth();
  const key = storageKey(KEY, user.id);
  const [preferences, setPreferences] = useState(() => ({ ...DEFAULTS, ...readJson(key, {}) }));
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!feedback) return undefined;
    const id = setTimeout(() => setFeedback(null), 2500);
    return () => clearTimeout(id);
  }, [feedback]);

  const toggle = (name) => {
    const next = { ...preferences, [name]: !preferences[name] };
    setPreferences(next);
    const saved = writeJson(key, next);
    setFeedback({ text: saved ? 'Preferensi disimpan.' : 'Gagal menyimpan. Pilihan hanya berlaku di sesi ini.' });
  };

  return (
    <div className="space-y-4">
      <Card title="Akun">
        <dl className="text-sm">
          <dt className="text-muted">Email</dt>
          <dd className="break-words font-semibold">{user.email}</dd>
          <dt className="mt-3 text-muted">Peran akun</dt>
          <dd className="font-semibold">{ROLES[user.role] ?? user.role}</dd>
        </dl>
      </Card>
      <Card title="Notifikasi">
        <ul className="divide-y">
          {OPTIONS.map(([key, label]) => (
            <li key={key}>
              <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 py-2 text-sm">
                {label}
                <input type="checkbox" checked={preferences[key]} onChange={() => toggle(key)} className="h-5 w-5 shrink-0 accent-primary" />
              </label>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">Pilihan disimpan di perangkat ini. Pengiriman notifikasi belum aktif.</p>
        <p role="status" className="mt-2 min-h-5 text-sm font-semibold text-status-open">{feedback?.text}</p>
      </Card>
    </div>
  );
}
