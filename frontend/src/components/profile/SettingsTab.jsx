import { useState } from 'react';
import { Card } from './shared';

const KEY = 'careerspace:notifications';
const OPTIONS = [
  ['status', 'Perubahan status lamaran'],
  ['jobs', 'Lowongan baru dari perusahaan tersimpan'],
  ['tips', 'Tips karier'],
];

function read() {
  const defaults = { status: true, jobs: true, tips: false };
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return defaults;
  }
}

export default function SettingsTab({ email }) {
  const [preferences, setPreferences] = useState(read);

  const toggle = (key) => {
    const next = { ...preferences, [key]: !preferences[key] };
    setPreferences(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // penyimpanan tidak tersedia: pilihan hanya berlaku di sesi ini
    }
  };

  return (
    <div className="space-y-4">
      <Card title="Akun">
        <dl className="text-sm">
          <dt className="text-muted">Email</dt>
          <dd className="break-words font-semibold">{email}</dd>
        </dl>
        <p className="mt-3 text-sm text-muted">Ganti email dan kata sandi tersedia setelah fitur login dibuat.</p>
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
      </Card>
    </div>
  );
}
