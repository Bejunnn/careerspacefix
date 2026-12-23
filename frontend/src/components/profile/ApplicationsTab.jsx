import { useState } from 'react';
import { ExternalLink, Info, MessageSquare } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';
import { formatDate } from '../../lib/format';
import { safeHttpUrl } from '../../lib/url';
import StateMessage from '../StateMessage';
import { focusRing } from '../ui';
import ApplicationProgress from './ApplicationProgress';
import { Card, StatusBadge } from './shared';

const FILTERS = ['Semua', 'Administrasi', 'Wawancara', 'Diterima', 'Ditolak'];

export default function ApplicationsTab() {
  const { data, error, reload } = useFetch('/applications/me');
  const [filter, setFilter] = useState('Semua');

  if (error) return <StateMessage type="error" message={error.message} onRetry={reload} />;
  if (!data) return <StateMessage type="loading" message="Memuat lamaran…" />;

  const visible = filter === 'Semua' ? data : data.filter((item) => item.status === filter);

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Filter status" className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
            className={`h-9 rounded-full border px-3 text-sm font-medium ${focusRing} ${filter === item ? 'border-primary bg-status-screening-bg text-primary' : 'bg-surface-card text-secondary'}`}
          >
            {item} <span className="num text-xs">{item === 'Semua' ? data.length : data.filter((a) => a.status === item).length}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <StateMessage type="empty" message={data.length ? 'Tidak ada lamaran dengan status ini.' : 'Anda belum mengirim lamaran.'} />
      ) : (
        visible.map((item) => {
          const cvUrl = safeHttpUrl(item.cv_url);
          return (
            <Card key={item.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-bold">{item.job.title}</h2>
                  <p className="text-sm text-secondary">{item.job.company.name} · {item.job.city} · {item.job.work_model}</p>
                  <p className="mt-1 text-xs text-muted">Dikirim <span className="num">{formatDate(item.applied_at)}</span></p>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="my-5"><ApplicationProgress status={item.status} /></div>

              {item.hr_message && (
                <section className="mb-4 rounded-lg border bg-surface-subtle p-3">
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    <MessageSquare size={16} aria-hidden="true" className="shrink-0 text-primary" />
                    Catatan dari HR Perusahaan
                  </h3>
                  <p className="mt-1.5 whitespace-pre-line break-words text-sm text-secondary">{item.hr_message}</p>
                  {item.hr_updated_at && (
                    <p className="mt-2 text-xs text-muted">Diperbarui <span className="num">{formatDate(item.hr_updated_at)}</span></p>
                  )}
                </section>
              )}

              {item.status === 'Ditolak' && (
                <p className="mb-4 flex gap-2 rounded-lg bg-status-rejected-bg p-3 text-sm text-status-rejected">
                  <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                  Lamaran ini belum berlanjut. Anda tetap bisa melamar posisi lain.
                </p>
              )}

              {cvUrl && (
                <a href={cvUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 rounded text-sm font-semibold text-primary ${focusRing}`}>
                  Lihat CV terkirim <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}
            </Card>
          );
        })
      )}
    </div>
  );
}
