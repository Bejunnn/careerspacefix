import { useState } from 'react';
import { LayoutGrid, List, Search } from 'lucide-react';
import CareerToolsRail from '../components/CareerToolsRail';
import CompanyCard from '../components/CompanyCard';
import StateMessage from '../components/StateMessage';
import { focusRing, inputClass } from '../components/ui';
import { useDebounce } from '../hooks/useDebounce';
import { useFetch } from '../hooks/useFetch';
import { useSaved } from '../hooks/useSaved';
import { withQuery } from '../lib/url';

const unique = (items, key) => [...new Set((items ?? []).map((item) => item[key]))].sort();

export default function CompaniesPage() {
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [industry, setIndustry] = useState('');
  const [category, setCategory] = useState('');
  const [view, setView] = useState('grid');
  const { isSaved, toggle, actionError } = useSaved('companies');
  const debouncedSearch = useDebounce(search.trim());

  const all = useFetch('/companies'); // untuk opsi filter dan ringkasan
  const list = useFetch(withQuery('/companies', { search: debouncedSearch, city, industry, category }));

  const stats = [
    ['Perusahaan terverifikasi', all.data?.length],
    ['Lowongan aktif', all.data?.reduce((sum, item) => sum + item.active_jobs_count, 0)],
    ['Kota', all.data && unique(all.data, 'city').length],
  ];

  return (
    <div className="space-y-6">
      <section className="grid overflow-hidden rounded-xl border bg-surface-card lg:grid-cols-[3fr_2fr]">
        <div className="p-6 sm:p-10">
          <h1 className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl">
            Kenali perusahaannya sebelum melamar<span className="text-primary">.</span>
          </h1>
          <p className="mt-3 max-w-lg text-secondary">
            Jelajahi profil perusahaan terverifikasi di Indonesia, lihat bidang usahanya, dan temukan posisi yang sedang dibuka.
          </p>
        </div>
        <dl className="grid grid-cols-3 divide-x border-t lg:grid-cols-1 lg:divide-x-0 lg:divide-y lg:border-l lg:border-t-0">
          {stats.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse justify-center p-4 lg:px-8">
              <dt className="text-xs text-muted sm:text-sm">{label}</dt>
              <dd className="num text-2xl font-medium">{value ?? '–'}</dd>
            </div>
          ))}
        </dl>
      </section>

      <form role="search" onSubmit={(event) => event.preventDefault()} className="grid gap-3 md:grid-cols-[1fr_200px_220px]">
        <label className="relative">
          <span className="sr-only">Cari nama perusahaan</span>
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama perusahaan" className={`${inputClass} pl-10`} />
        </label>
        <select aria-label="Kota" value={city} onChange={(e) => setCity(e.target.value)} className={inputClass}>
          <option value="">Semua kota</option>
          {unique(all.data, 'city').map((item) => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Industri" value={industry} onChange={(e) => setIndustry(e.target.value)} className={inputClass}>
          <option value="">Semua industri</option>
          {unique(all.data, 'industry').map((item) => <option key={item}>{item}</option>)}
        </select>
      </form>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <section aria-label="Daftar perusahaan" className="min-w-0 space-y-4">
          <div className="flex items-center gap-3 border-b">
            <div role="group" aria-label="Kategori" className="flex min-w-0 flex-1 overflow-x-auto">
              {['', ...unique(all.data, 'category')].map((item) => (
                <button
                  key={item || 'semua'}
                  type="button"
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                  className={`h-11 shrink-0 whitespace-nowrap border-b-[2.5px] px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${
                    category === item ? 'border-primary text-primary' : 'border-transparent text-secondary hover:text-ink'
                  }`}
                >
                  {item || 'Semua'}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Tampilan" className="mb-1 flex shrink-0 rounded-lg border bg-surface-card p-0.5">
              {[['grid', LayoutGrid, 'Tampilan grid'], ['list', List, 'Tampilan daftar']].map(([value, Icon, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-label={label}
                  aria-pressed={view === value}
                  onClick={() => setView(value)}
                  className={`flex h-8 w-8 items-center justify-center rounded-md ${focusRing} ${view === value ? 'bg-status-screening-bg text-primary' : 'text-muted'}`}
                >
                  <Icon size={16} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          {actionError && <p role="alert" className="text-sm text-status-rejected">{actionError}</p>}

          {list.error ? (
            <StateMessage type="error" message={list.error.message} onRetry={() => { list.reload(); all.reload(); }} />
          ) : !list.data ? (
            <StateMessage type="loading" message="Memuat perusahaan…" />
          ) : list.data.length === 0 ? (
            <StateMessage type="empty" message="Tidak ada perusahaan yang cocok dengan filter." />
          ) : (
            <div aria-busy={list.loading} className={view === 'grid' ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-3'}>
              {list.data.map((company) => <CompanyCard key={company.id} company={company} view={view} saved={isSaved(company.id)} onToggleSave={toggle} />)}
            </div>
          )}
        </section>

        <CareerToolsRail />
      </div>
    </div>
  );
}
