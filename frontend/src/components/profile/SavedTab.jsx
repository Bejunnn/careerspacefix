import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookmarkX } from 'lucide-react';
import { useSaved } from '../../hooks/useSaved';
import CompanyAvatar from '../CompanyAvatar';
import QuickApplyModal from '../QuickApplyModal';
import StateMessage from '../StateMessage';
import { primaryButton, secondaryButton } from '../ui';
import { Card } from './shared';

function SavedList({ title, saved, emptyText, emptyLink, renderItem }) {
  const { items, error, actionError, reload, toggle } = saved;

  return (
    <Card title={title}>
      {actionError && <p role="alert" className="mb-3 text-sm text-status-rejected">{actionError}</p>}
      {error ? (
        <StateMessage type="error" message={error.message} onRetry={reload} />
      ) : !items ? (
        <StateMessage type="loading" message="Memuat…" />
      ) : items.length === 0 ? (
        <p className="text-sm text-muted">{emptyText} <Link to={emptyLink} className="font-semibold text-primary">Jelajahi</Link></p>
      ) : (
        <ul className="divide-y">
          {items.map((item) => (
            <li key={item.id} className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              {renderItem(item, (
                <button type="button" onClick={() => toggle(item.id)} className={secondaryButton}>
                  <BookmarkX size={16} aria-hidden="true" />Hapus
                </button>
              ))}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function SavedTab() {
  const companies = useSaved('companies');
  const jobs = useSaved('jobs');
  const [selectedJob, setSelectedJob] = useState(null);

  return (
    <>
      <div className="space-y-4">
        <SavedList
          title="Lowongan tersimpan"
          saved={jobs}
          emptyText="Belum ada lowongan tersimpan."
          emptyLink="/lowongan"
          renderItem={(job, removeButton) => (
            <>
              <div className="min-w-0">
                <h3 className="font-semibold">{job.title}</h3>
                <p className="text-sm text-muted">{job.company.name} · {job.city} · {job.work_model}</p>
                {job.salary_range && <p className="num mt-1 text-xs">{job.salary_range}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {removeButton}
                {job.is_active ? (
                  <button type="button" onClick={() => setSelectedJob(job)} className={primaryButton}>Lamar Cepat</button>
                ) : (
                  <span className="text-sm text-muted">Ditutup</span>
                )}
              </div>
            </>
          )}
        />
        <SavedList
          title="Perusahaan tersimpan"
          saved={companies}
          emptyText="Belum ada perusahaan tersimpan."
          emptyLink="/perusahaan"
          renderItem={(company, removeButton) => (
            <>
              <div className="flex min-w-0 items-center gap-3">
                <CompanyAvatar name={company.name} />
                <div className="min-w-0">
                  <h3 className="font-semibold">{company.name}</h3>
                  <p className="text-sm text-muted">{company.industry} · {company.city}</p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                {removeButton}
                <Link to={`/lowongan?company_id=${company.id}`} className={secondaryButton}>Lihat lowongan</Link>
              </div>
            </>
          )}
        />
      </div>
      {selectedJob && <QuickApplyModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
    </>
  );
}
