export function Card({ title, action, children }) {
  return (
    <section className="rounded-xl border bg-surface-card p-5 sm:p-6">
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const STATUS_STYLES = {
  Administrasi: 'bg-status-screening-bg text-status-screening',
  Wawancara: 'bg-status-interview-bg text-status-interview',
  Diterima: 'bg-status-open-bg text-status-open',
  Ditolak: 'bg-status-rejected-bg text-status-rejected',
};

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}
