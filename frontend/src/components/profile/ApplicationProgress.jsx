import { Check } from 'lucide-react';

const STAGES = ['Administrasi', 'Wawancara', 'Diterima'];

export default function ApplicationProgress({ status }) {
  const current = STAGES.indexOf(status); // -1 untuk Ditolak: semua tahap redup

  return (
    <ol aria-label="Progres seleksi" className="grid grid-cols-3">
      {STAGES.map((stage, index) => {
        const reached = index <= current;
        const complete = index < current || status === 'Diterima';
        return (
          <li key={stage} aria-current={index === current ? 'step' : undefined} className="relative flex flex-col items-center gap-1.5">
            {index > 0 && (
              <span aria-hidden="true" className={`absolute right-1/2 top-3.5 h-0.5 w-full -translate-y-1/2 ${reached ? 'bg-primary' : 'bg-border'}`} />
            )}
            <span
              aria-hidden="true"
              className={`num relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-medium ${
                complete ? 'border-primary bg-primary text-white' : reached ? 'border-primary bg-surface-card text-primary' : 'bg-surface-card text-muted'
              }`}
            >
              {complete ? <Check size={14} /> : index + 1}
            </span>
            <span className={`text-xs ${reached ? 'font-semibold text-ink' : 'text-muted'}`}>{stage}</span>
          </li>
        );
      })}
    </ol>
  );
}
