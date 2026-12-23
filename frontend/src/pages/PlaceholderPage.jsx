export default function PlaceholderPage({ title, description, children }) {
  return (
    <section className="rounded-xl border bg-surface-card p-6 sm:p-8">
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      <p className="mt-2 max-w-prose text-secondary">{description}</p>
      {children && <div className="mt-6">{children}</div>}
    </section>
  );
}
