import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Briefcase,
  FileCheck2,
  Search,
  Send,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ApiStatus from '../components/ApiStatus';
import { primaryButton, secondaryButton } from '../components/ui';

const STEPS = [
  {
    icon: FileCheck2,
    title: 'Lengkapi profil & CV',
    description:
      'Unggah CV terbaru sekali di profil Anda. Berkas tersimpan aman dan siap dipakai ulang.',
  },
  {
    icon: Send,
    title: 'Lamar cepat satu klik',
    description:
      'Pilih lowongan yang sesuai dari perusahaan terverifikasi tanpa mengisi ulang biodata.',
  },
  {
    icon: TrendingUp,
    title: 'Pantau status seleksi',
    description:
      'Lihat perkembangan lamaran Anda secara transparan mulai dari administrasi hingga diterima.',
  },
];

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');

  const handleSearch = (event) => {
    event.preventDefault();
    const query = keyword.trim();
    navigate(query ? `/lowongan?q=${encodeURIComponent(query)}` : '/lowongan');
  };

  return (
    <div className="space-y-12 pb-8">
      {/* Hero Section */}
      <section className="rounded-3xl border bg-surface-card p-6 sm:p-10 lg:p-12">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">
            Portal Karier &amp; Rekrutmen
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-5xl">
            Temukan pekerjaan yang tepat, kelola lamaran lebih rapi.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-secondary">
            Jelajahi perusahaan partner, kirim lamaran dengan CV aktif Anda, dan pantau setiap tahap seleksi dalam satu tempat.
          </p>

          {/* Form Pencarian Cepat */}
          <form
            onSubmit={handleSearch}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Cari posisi, divisi, atau perusahaan…"
                aria-label="Cari posisi, divisi, atau perusahaan"
                className="h-11 w-full rounded-xl border border-border-strong bg-white pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <button type="submit" className={`${primaryButton} h-11 shrink-0 px-6`}>
              Cari Lowongan
            </button>
          </form>

          {/* Tombol Sekunder */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link to="/perusahaan" className={secondaryButton}>
              Lihat Perusahaan
            </Link>
            {user ? (
              <Link
                to={user.role === 'admin_hr' ? '/admin-hr' : '/profil'}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
              >
                {user.role === 'admin_hr' ? 'Buka Panel Admin HR' : 'Kelola Profil & CV'}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
              >
                Buat akun kandidat
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Cara Kerja */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-ink sm:text-2xl">
            Proses melamar yang ringkas
          </h2>
          <p className="mt-1 text-sm text-secondary">
            Dirancang agar kandidat fokus pada kualifikasi, bukan pengisian formulir berulang.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border bg-surface-card p-6 transition-colors hover:border-border-strong"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-status-screening-bg text-primary">
                <Icon size={20} aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-bold text-ink">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-secondary">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Akses Cepat Direktori */}
      <section className="grid gap-4 md:grid-cols-2">
        <Link
          to="/lowongan"
          className="group flex items-start justify-between gap-4 rounded-2xl border bg-surface-card p-6 transition-colors hover:border-primary/40"
        >
          <div>
            <div className="flex items-center gap-2 text-primary">
              <Briefcase size={18} aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Lowongan
              </span>
            </div>
            <h3 className="mt-2 text-lg font-bold text-ink">
              Jelajahi posisi aktif
            </h3>
            <p className="mt-1 text-sm text-secondary">
              Filter berdasarkan sistem kerja WFO, Hybrid, atau Remote sesuai preferensi Anda.
            </p>
          </div>
          <ArrowRight
            size={20}
            aria-hidden="true"
            className="mt-1 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary"
          />
        </Link>

        <Link
          to="/perusahaan"
          className="group flex items-start justify-between gap-4 rounded-2xl border bg-surface-card p-6 transition-colors hover:border-primary/40"
        >
          <div>
            <div className="flex items-center gap-2 text-primary">
              <Building2 size={18} aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Perusahaan
              </span>
            </div>
            <h3 className="mt-2 text-lg font-bold text-ink">
              Kenali profil perusahaan
            </h3>
            <p className="mt-1 text-sm text-secondary">
              Pelajari latar belakang, lokasi, dan kebutuhan talenta dari setiap perusahaan partner.
            </p>
          </div>
          <ArrowRight
            size={20}
            aria-hidden="true"
            className="mt-1 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary"
          />
        </Link>
      </section>

      {/* Banner Ajakan */}
      {!user && (
        <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border bg-status-screening-bg/60 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-lg font-bold text-ink">
              Siap mengirim lamaran pertama Anda?
            </h2>
            <p className="mt-1 text-sm text-secondary">
              Daftar sekarang untuk menyimpan CV dan memantau status seleksi kapan saja.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <Link to="/login" className={secondaryButton}>
              Masuk
            </Link>
            <Link to="/register" className={primaryButton}>
              Daftar
            </Link>
          </div>
        </section>
      )}

      {/* Status Koneksi Backend */}
      <div className="border-t pt-6">
        <ApiStatus />
      </div>
    </div>
  );
}
