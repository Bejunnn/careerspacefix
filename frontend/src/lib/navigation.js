// width: lebar tiap menu dikunci agar posisinya tidak pernah bergeser
export const NAV_ITEMS = [
  { to: '/', label: 'Beranda', width: 'w-[84px]' },
  { to: '/perusahaan', label: 'Perusahaan', width: 'w-[104px]' },
  { to: '/lowongan', label: 'Lowongan', width: 'w-[96px]' },
  { to: '/tools', label: 'Tools', width: 'w-[64px]', role: 'candidate' },
  { to: '/tips-karir', label: 'Tips Karir', width: 'w-[92px]', role: 'candidate' },
  { to: '/profil', label: 'Profil', width: 'w-[64px]', role: 'candidate' },
  { to: '/admin-hr', label: 'Admin HR', width: 'w-[92px]', role: 'admin_hr' },
];

/** Menu tanpa `role` tampil untuk semua; sisanya hanya untuk role yang cocok. */
export const getNavItems = (role) =>
  NAV_ITEMS.filter((item) => !item.role || item.role === role);
