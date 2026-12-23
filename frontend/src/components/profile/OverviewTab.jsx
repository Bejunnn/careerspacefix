import { Link } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { formatDate } from '../../lib/format';
import CompanyAvatar from '../CompanyAvatar';
import StateMessage from '../StateMessage';
import { Card, StatusBadge } from './shared';

export default function OverviewTab({ profile }) {
  const applications = useFetch('/applications/me');
  const items = applications.data;
  const count = (...statuses) => items?.filter((item) => statuses.includes(item.status)).length ?? '–';

  const kpis = [
    ['Total lamaran', items?.length ?? '–'],
    ['Dalam proses', count('Administrasi', 'Wawancara')],
    ['Diterima', count('Diterima')],
  ];
  const name = profile.full_name || 'Lengkapi nama Anda';

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center gap-4">
          <CompanyAvatar name={profile.full_name || profile.email} />
          <div className="min-w-0">
            <h2 className="break-words text-lg font-bold">{name}</h2>
            <p className="text-sm text-secondary">{profile.headline || 'Belum ada headline'}</p>
            <p className="mt-2 inline-block rounded-full bg-surface-subtle px-2.5 py-0.5 text-xs font-medium text-secondary">
              {profile.availability_status || 'Ketersediaan belum diatur'}
            </p>
          </div>
        </div>
      </Card>

      <dl className="grid grid-cols-3 gap-3">
        {kpis.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end rounded-xl border bg-surface-card p-4">
            <dt className="text-xs text-muted sm:text-sm">{label}</dt>
            <dd className="num text-2xl font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <Card title="Lamaran terbaru" action={<Link to="/profil?tab=status" className="text-sm font-semibold text-primary">Lihat semua</Link>}>
        {applications.error ? (
          <StateMessage type="error" message={applications.error.message} onRetry={applications.reload} />
        ) : !items ? (
          <StateMessage type="loading" message="Memuat lamaran…" />
        ) : items.length === 0 ? (
          <p className="text-sm text-muted">
            Belum ada lamaran. <Link to="/lowongan" className="font-semibold text-primary">Cari lowongan</Link>
          </p>
        ) : (
          <ul className="divide-y">
            {items.slice(0, 3).map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="font-semibold">{item.job.title}</p>
                  <p className="text-sm text-muted">{item.job.company.name} · <span className="num">{formatDate(item.applied_at)}</span></p>
                </div>
                <StatusBadge status={item.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
