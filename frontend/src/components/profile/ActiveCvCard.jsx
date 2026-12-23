import { ExternalLink, FileText } from 'lucide-react';
import { describeCv } from '../../lib/cv';
import { secondaryButton } from '../ui';
import { Card } from './shared';

export default function ActiveCvCard({ profile }) {
  const cv = describeCv(profile.default_cv_url, profile.full_name);

  return (
    <Card title="CV Aktif">
      {cv ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-status-screening-bg text-primary">
              <FileText size={20} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{cv.name}</p>
              <p className="truncate text-xs text-muted">{cv.detail}</p>
            </div>
          </div>
          <a href={cv.href} target="_blank" rel="noopener noreferrer" className={`${secondaryButton} inline-flex items-center gap-2`}>
            Lihat CV <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      ) : (
        <p className="text-sm text-muted">Belum ada CV. Unggah file atau tempel tautan di bagian Biodata.</p>
      )}
    </Card>
  );
}
