import { AlertCircle, Loader2, SearchX } from 'lucide-react';
import { secondaryButton } from './ui';

const ICONS = { loading: Loader2, error: AlertCircle, empty: SearchX };

export default function StateMessage({ type, message, onRetry }) {
  const Icon = ICONS[type];
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className="flex flex-col items-center gap-3 rounded-xl border bg-surface-card px-6 py-12 text-center">
      <Icon size={24} aria-hidden="true" className={type === 'loading' ? 'animate-spin text-primary' : 'text-muted'} />
      <p className="text-sm text-secondary">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={secondaryButton}>
          Coba lagi
        </button>
      )}
    </div>
  );
}
