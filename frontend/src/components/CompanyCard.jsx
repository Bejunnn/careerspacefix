import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Bookmark, BookmarkCheck, ExternalLink, MapPin, Users } from 'lucide-react';
import { safeHttpUrl } from '../lib/url';
import CompanyAvatar from './CompanyAvatar';
import { focusRing } from './ui';

export default function CompanyCard({ company, view, saved, onToggleSave }) {
  const website = safeHttpUrl(company.website_url);
  const isList = view === 'list';
  const SaveIcon = saved ? BookmarkCheck : Bookmark;

  return (
    <article className={`flex min-w-0 flex-col gap-4 rounded-xl border bg-surface-card p-5 ${isList ? 'md:flex-row md:items-center' : ''}`}>
      <div className={`min-w-0 ${isList ? 'md:flex-1' : ''}`}>
        <div className="flex items-start gap-3">
          <CompanyAvatar name={company.name} />
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-1.5 text-base font-bold">
              <span className="truncate">{company.name}</span>
              {company.is_verified && <BadgeCheck size={16} className="shrink-0 text-primary" aria-label="Terverifikasi" role="img" />}
            </h3>
            <p className="text-sm text-muted">{company.industry}</p>
          </div>
          <button
            type="button"
            onClick={() => onToggleSave(company.id)}
            aria-pressed={saved}
            aria-label={`Simpan perusahaan ${company.name}`}
            className={`-mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${focusRing} ${saved ? 'bg-status-screening-bg text-primary' : 'text-muted hover:text-ink'}`}
          >
            <SaveIcon size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-3 text-sm text-secondary">{company.short_description}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5"><MapPin size={14} aria-hidden="true" />{company.city}</span>
          {company.employee_scale && (
            <span className="inline-flex items-center gap-1.5">
              <Users size={14} aria-hidden="true" />
              <span><span className="num">{company.employee_scale}</span> karyawan</span>
            </span>
          )}
        </div>
      </div>

      <div className={`mt-auto flex items-center justify-between gap-4 border-t pt-4 ${isList ? 'md:mt-0 md:w-48 md:flex-col md:items-end md:border-t-0 md:pt-0' : ''}`}>
        {website ? (
          <a href={website} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 rounded text-sm text-secondary hover:text-ink ${focusRing}`}>
            Website <ExternalLink size={14} aria-hidden="true" />
          </a>
        ) : <span />}
        <Link to={`/lowongan?company_id=${company.id}`} className={`inline-flex items-center gap-1.5 rounded text-sm font-semibold text-primary hover:text-primary-hover ${focusRing}`}>
          <span><span className="num">{company.active_jobs_count}</span> lowongan</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
