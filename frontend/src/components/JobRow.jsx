import { Bookmark, BookmarkCheck, MapPin } from 'lucide-react';
import CompanyAvatar from './CompanyAvatar';
import { focusRing, primaryButton } from './ui';

export default function JobRow({ job, saved, onToggleSave, onApply }) {
  const SaveIcon = saved ? BookmarkCheck : Bookmark;

  return (
    <li className="grid gap-3 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_240px_auto] lg:items-center lg:gap-6">
      <div className="flex min-w-0 gap-3">
        <CompanyAvatar name={job.company.name} />
        <div className="min-w-0">
          <h2 className="text-base font-bold">{job.title}</h2>
          <p className="text-sm text-secondary">{job.company.name}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1"><MapPin size={13} aria-hidden="true" />{job.city}</span>
            <span className="rounded bg-surface-subtle px-2 py-0.5 font-medium text-secondary">{job.work_model}</span>
            <span className="rounded bg-surface-subtle px-2 py-0.5 font-medium text-secondary">{job.employment_type}</span>
          </p>
        </div>
      </div>
      <p className="num text-sm text-ink">{job.salary_range || 'Gaji tidak dicantumkan'}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onToggleSave(job.id)}
          aria-pressed={saved}
          aria-label={`Simpan lowongan ${job.title}`}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${focusRing} ${saved ? 'border-primary bg-status-screening-bg text-primary' : 'text-muted hover:text-ink'}`}
        >
          <SaveIcon size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onApply(job)} className={`${primaryButton} flex-1 whitespace-nowrap`}>
          Lamar Cepat
        </button>
      </div>
    </li>
  );
}
