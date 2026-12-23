export const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export const inputClass = `h-11 w-full rounded-lg border border-border-strong bg-surface-card px-3 text-base sm:text-sm text-ink placeholder:text-slate-500 ${focusRing}`;

export const primaryButton = `inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

export const secondaryButton = `inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border-strong bg-surface-card px-4 text-sm font-semibold text-ink hover:bg-surface-subtle ${focusRing}`;
