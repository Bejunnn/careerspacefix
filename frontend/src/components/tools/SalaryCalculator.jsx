import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { estimateSalary, LEVELS, LOCATIONS, POSITIONS } from '../../lib/salary';
import { withQuery } from '../../lib/url';
import { focusRing, inputClass } from '../ui';

const rupiah = (value) => `Rp ${value} jt`;

export default function SalaryCalculator() {
  const navigate = useNavigate();
  const [position, setPosition] = useState(POSITIONS[0]);
  const [levelId, setLevelId] = useState('mid');
  const [location, setLocation] = useState(LOCATIONS[0].label);

  const level = LEVELS.find((item) => item.id === levelId);
  const { min, mid, max } = estimateSalary(position, levelId, location);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <form onSubmit={(event) => event.preventDefault()} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-bold">Estimasi Gaji Bulanan</h2>
        <p className="mt-1 text-sm text-secondary">
          Pilih bidang posisi, tingkat pengalaman, dan lokasi kerja untuk melihat referensi kisaran gaji bruto bulanan.
        </p>

        <div className="mt-5 space-y-5">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Posisi / Bidang</span>
            <select value={position} onChange={(e) => setPosition(e.target.value)} className={inputClass}>
              {POSITIONS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>

          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold">Tingkat Pengalaman</legend>
            <div className="grid grid-cols-2 gap-2">
              {LEVELS.map((item) => {
                const selected = item.id === levelId;
                return (
                  <label
                    key={item.id}
                    className={`cursor-pointer rounded-xl border p-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#2554e8] ${
                      selected ? 'border-[#2554e8] ring-1 ring-[#2554e8]' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="level"
                      value={item.id}
                      checked={selected}
                      onChange={() => setLevelId(item.id)}
                      className="sr-only"
                    />
                    <span className={`block text-sm font-semibold ${selected ? 'text-[#2554e8]' : 'text-ink'}`}>{item.label}</span>
                    <span className="block text-xs text-muted">{item.years}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Lokasi / Skema Kerja</span>
            <select value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass}>
              {LOCATIONS.map((item) => <option key={item.label}>{item.label}</option>)}
            </select>
          </label>
        </div>
      </form>

      <section aria-label="Hasil estimasi" className="rounded-2xl bg-[#0f172a] p-5 text-white sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Referensi Pasar 2026</p>
        <h2 className="mt-2 text-2xl font-bold">{position}</h2>
        <p className="mt-1 text-sm text-slate-300">{level.label} · {location}</p>

        <div aria-live="polite" aria-atomic="true">
          <p className="mt-8 text-sm text-slate-400">Estimasi nilai tengah per bulan</p>
          <p className="num mt-1 text-4xl font-bold text-[#34d399] sm:text-5xl">{rupiah(mid)}</p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5">
            {[['Batas bawah', min], ['Batas atas', max]].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-slate-400">{label}</dt>
                <dd className="num mt-1 text-lg font-semibold">{rupiah(value)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-slate-400">
          Angka di atas merupakan acuan bruto bulanan untuk industri teknologi &amp; korporat digital Indonesia di luar bonus
          tahunan maupun tunjangan saham.
        </p>

        <button
          type="button"
          onClick={() => navigate(withQuery('/lowongan', { q: position }))}
          className={`mt-5 flex h-11 w-full items-center justify-center rounded-xl bg-[#2554e8] text-sm font-semibold text-white transition-colors hover:bg-[#1d44c4] ${focusRing} focus-visible:outline-white`}
        >
          Lihat Lowongan Terkait →
        </button>
      </section>
    </div>
  );
}
