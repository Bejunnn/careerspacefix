import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import JobRow from '../components/JobRow';
import QuickApplyModal from '../components/QuickApplyModal';
import StateMessage from '../components/StateMessage';
import { focusRing, inputClass } from '../components/ui';
import { useDebounce } from '../hooks/useDebounce';
import { useFetch } from '../hooks/useFetch';
import { useSaved } from '../hooks/useSaved';
import { withQuery } from '../lib/url';

export default function JobsPage() {
  // Filter disimpan di URL agar bisa dibagikan dan mengikuti tombol back
  const [params, setParams] = useSearchParams();
  const filters = {
    search: params.get('search') ?? params.get('q') ?? '', // ?q= dipakai tautan dari halaman Tools
    city: params.get('city') ?? '',
    work_model: params.get('work_model') ?? '',
    company_id: params.get('company_id') ?? '',
  };

  const setFilter = (key, value) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (key === 'search') next.delete('q');
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  const [search, setSearch] = useState(filters.search);
  const debouncedSearch = useDebounce(search);
  useEffect(() => {
    if (debouncedSearch.trim() !== filters.search) setFilter('search', debouncedSearch.trim());
  }, [debouncedSearch]);

  const all = useFetch('/jobs'); // untuk opsi kota
  const list = useFetch(withQuery('/jobs', filters));
  const { isSaved, toggle, actionError } = useSaved('jobs');
  const [selectedJob, setSelectedJob] = useState(null);

  const cities = [...new Set((all.data ?? []).map((job) => job.city))].sort();
  const companyName = (all.data ?? []).find((job) => job.company_id === filters.company_id)?.company.name;

  return (
    <>
      <div className="space-y-5">
        <header>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Lowongan</h1>
          <p className="mt-1 text-secondary">Pilih posisi yang sesuai lalu kirim lamaran dengan tautan CV.</p>
        </header>

        <form role="search" onSubmit={(event) => event.preventDefault()} className="grid gap-3 md:grid-cols-[1fr_200px] lg:grid-cols-[1fr_200px_auto]">
          <label className="relative">
            <span className="sr-only">Cari posisi, divisi, atau perusahaan</span>
            <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari posisi, divisi, atau perusahaan" className={`${inputClass} pl-10`} />
          </label>
          <select aria-label="Kota" value={filters.city} onChange={(e) => setFilter('city', e.target.value)} className={inputClass}>
            <option value="">Semua kota</option>
            {cities.map((city) => <option key={city}>{city}</option>)}
          </select>
          <div role="group" aria-label="Model kerja" className="grid grid-cols-4 gap-1 md:col-span-2 lg:col-span-1 rounded-lg border border-border-strong bg-surface-card p-1">
            {['', 'WFO', 'Hybrid', 'Remote'].map((model) => (
              <button
                key={model || 'semua'}
                type="button"
                aria-pressed={filters.work_model === model}
                onClick={() => setFilter('work_model', model)}
                className={`h-[34px] rounded-md px-3 text-sm font-medium ${focusRing} ${filters.work_model === model ? 'bg-status-screening-bg text-primary' : 'text-secondary hover:bg-surface-subtle'}`}
              >
                {model || 'Semua'}
              </button>
            ))}
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <p role="status">
            {list.data && <><span className="num">{list.data.length}</span> lowongan ditemukan</>}
          </p>
          {filters.company_id && (
            <button type="button" onClick={() => setFilter('company_id', '')} className={`inline-flex items-center gap-1.5 rounded-full bg-status-screening-bg px-3 py-1 font-medium text-primary ${focusRing}`}>
              {companyName ?? 'Satu perusahaan'} <X size={14} aria-label="Hapus filter perusahaan" role="img" />
            </button>
          )}
        </div>

        {actionError && <p role="alert" className="text-sm text-status-rejected">{actionError}</p>}

      {list.error ? (
          <StateMessage type="error" message={list.error.message} onRetry={() => { list.reload(); all.reload(); }} />
        ) : !list.data ? (
          <StateMessage type="loading" message="Memuat lowongan…" />
        ) : list.data.length === 0 ? (
          <StateMessage type="empty" message="Tidak ada lowongan yang cocok dengan filter." />
        ) : (
          <ul aria-busy={list.loading} className="divide-y rounded-xl border bg-surface-card">
            {list.data.map((job) => (
              <JobRow key={job.id} job={job} saved={isSaved(job.id)} onToggleSave={toggle} onApply={setSelectedJob} />
            ))}
          </ul>
        )}
      </div>

    {/* Di luar space-y agar margin dialog tidak tertimpa */}
    {selectedJob && <QuickApplyModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
    </>
  );
}
