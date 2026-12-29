import { useId } from 'react';
import { inputClass } from './ui';

/** Input berlabel dengan pesan error/petunjuk. as: 'input' | 'textarea' | 'select'. */
export default function Field({ label, hint, error, as: Control = 'input', className = '', ...props }) {
  const id = useId();
  const help = error || hint;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <Control
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={help ? `${id}-help` : undefined}
        className={`${inputClass} ${Control === 'textarea' ? '!h-24 py-2' : ''} ${props.readOnly ? '!bg-surface-subtle !text-secondary' : ''} ${error ? '!border-status-rejected' : ''}`}
        {...props}
      />
      {help && <p id={`${id}-help`} className={`mt-1 text-xs ${error ? 'text-status-rejected' : 'text-muted'}`}>{help}</p>}
    </div>
  );
}
