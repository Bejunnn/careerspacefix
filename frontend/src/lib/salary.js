// BASE berisi angka contoh (ilustrasi), BUKAN hasil survei gaji.
// Hanya dipakai sebagai cadangan bila lowongan tidak mencantumkan gaji atau API gagal.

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

// Acuan terakhir bila tidak ada satu pun lowongan yang mencantumkan gaji
const DEFAULT_RANGE = [8, 14];

/** "Rp 8.000.000 - Rp 12.000.000" atau "8–12 juta" menjadi [8, 12] (juta). null bila tidak terbaca. */
export function parseSalaryRange(text) {
  if (!text || /usd|\$/i.test(text)) return null;
  const inMillions = /jt|juta/i.test(text);
  const values = (text.match(/\d+(?:[.,]\d+)*/g) ?? [])
    .map((raw) =>
      Number(/^\d{1,3}([.,]\d{3})+$/.test(raw) ? raw.replace(/[.,]/g, '') : raw.replace(',', '.'))
    )
    .map((value) => (value >= 100000 ? value / 1e6 : inMillions ? value : 0))
    .filter((value) => value > 0)
    .slice(0, 2);
  if (!values.length) return null;
  return [Math.min(...values), Math.max(...values)];
}

const average = (ranges) =>
  [0, 1].map((side) => ranges.reduce((sum, range) => sum + range[side], 0) / ranges.length);

// Faktor kota asal lowongan, agar pengali lokasi tidak terhitung dua kali
function cityFactor(city = '') {
  if (/bandung|surabaya/i.test(city)) return 0.85;
  if (/yogya|jogja|semarang|solo|surakarta|magelang/i.test(city)) return 0.7;
  return 1;
}

// Disetarakan ke tingkat Menengah, Jabodetabek
const jobRange = (job) => {
  const range = parseSalaryRange(job.salary_range);
  return range && range.map((value) => value / cityFactor(job.city));
};

/** Kelompokkan lowongan berdasarkan judul, tanpa membedakan huruf besar/kecil. */
export function groupByTitle(jobs) {
  const groups = new Map();
  for (const job of jobs) {
    const title = job.title?.trim();
    if (!title) continue;
    const key = title.toLowerCase();
    if (!groups.has(key)) groups.set(key, { title, jobs: [] });
    groups.get(key).jobs.push(job);
  }
  return [...groups.values()].sort((a, b) => a.title.localeCompare(b.title, 'id'));
}

export function estimateSalary({ position, matches, allJobs, levelId, locationLabel }) {
  const level = LEVELS.find((item) => item.id === levelId);
  const location = LOCATIONS.find((item) => item.label === locationLabel);

  const own = matches.map(jobRange).filter(Boolean);
  const market = allJobs.map(jobRange).filter(Boolean);
  // Urutan acuan: lowongan posisi ini, tabel contoh, rata-rata semua lowongan, angka default
  let source = 'jobs';
  let base = own.length ? average(own) : null;
  if (!base) {
    source = BASE[position] ? 'table' : market.length ? 'market' : 'default';
    base = BASE[position] ?? (market.length ? average(market) : DEFAULT_RANGE);
  }

  const [min, max] = base.map((value) => value * level.factor * location.factor);
  const round = (value) => Math.round(value * 10) / 10;
  return { min: round(min), mid: round((min + max) / 2), max: round(max), source, withSalary: own.length };
}
