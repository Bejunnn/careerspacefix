const dateFormat = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const monthFormat = new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export const formatDate = (value) => dateFormat.format(new Date(value));
export const formatPeriod = (start, end) =>
  `${monthFormat.format(new Date(start))} – ${end ? monthFormat.format(new Date(end)) : 'Sekarang'}`;
