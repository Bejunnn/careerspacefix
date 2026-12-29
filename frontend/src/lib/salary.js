// Angka contoh (ilustrasi), BUKAN hasil survei gaji.
// Ganti dengan data dari sumber yang bisa dipertanggungjawabkan sebelum dipakai pengguna.

// [batas bawah, batas atas] dalam juta rupiah: tingkat Menengah, Jabodetabek
const BASE = {
  'Frontend Engineer': [14, 22],
  'Backend Engineer': [15, 24],
  'Fullstack Developer': [15, 25],
  'UI/UX Designer': [11, 18],
  'Data Analyst': [10, 17],
  'Product Manager': [18, 30],
};

export const POSITIONS = Object.keys(BASE);

export const LEVELS = [
  { id: 'junior', label: 'Junior', years: '0–2 tahun', factor: 0.6 },
  { id: 'mid', label: 'Menengah', years: '2–4 tahun', factor: 1 },
  { id: 'senior', label: 'Senior', years: '4–7 tahun', factor: 1.5 },
  { id: 'lead', label: 'Lead / Principal', years: '7+ tahun', factor: 2.1 },
];

export const LOCATIONS = [
  { label: 'Jabodetabek', factor: 1 },
  { label: 'Bandung / Surabaya', factor: 0.85 },
  { label: 'Yogyakarta / Jawa Tengah', factor: 0.7 },
  { label: 'Remote (Perusahaan Global)', factor: 1.6 },
];

export function estimateSalary(position, levelId, locationLabel) {
  const level = LEVELS.find((item) => item.id === levelId);
  const location = LOCATIONS.find((item) => item.label === locationLabel);
  const [min, max] = BASE[position].map((value) => Math.round(value * level.factor * location.factor));
  return { min, mid: Math.round((min + max) / 2), max };
}
