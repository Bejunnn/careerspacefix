export default function CompanyAvatar({ name }) {
  const initials = name.split(' ').slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  return (
    <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-status-screening-bg font-heading text-sm font-bold text-primary">
      {initials}
    </span>
  );
}
