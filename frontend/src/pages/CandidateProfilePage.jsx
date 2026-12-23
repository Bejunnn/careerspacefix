import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, ClipboardList, FileUser, History, LayoutDashboard, Settings } from 'lucide-react';
import ApplicationsTab from '../components/profile/ApplicationsTab';
import OverviewTab from '../components/profile/OverviewTab';
import ResumeTab from '../components/profile/ResumeTab';
import SavedTab from '../components/profile/SavedTab';
import SettingsTab from '../components/profile/SettingsTab';
import ToolsHistoryTab from '../components/profile/ToolsHistoryTab';
import StateMessage from '../components/StateMessage';
import { useFetch } from '../hooks/useFetch';

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan Profil', icon: LayoutDashboard },
  { id: 'cv', label: 'Kelola CV & Pengalaman', icon: FileUser },
  { id: 'status', label: 'Status Lamaran', icon: ClipboardList },
  { id: 'tersimpan', label: 'Tersimpan', icon: Bookmark },
  { id: 'riwayat', label: 'Riwayat Tools', icon: History },
  { id: 'pengaturan', label: 'Pengaturan Akun', icon: Settings },
];

export default function CandidateProfilePage() {
  const [params] = useSearchParams();
  const active = TABS.find((tab) => tab.id === params.get('tab'))?.id ?? 'ringkasan';
  const profile = useFetch('/profile');
  const activeRef = useRef(null);

  // Di mobile, pastikan tab aktif terlihat di baris yang bisa digeser
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active]);

  const renderTab = () => {
    if (active === 'status') return <ApplicationsTab />;
    if (active === 'tersimpan') return <SavedTab />;
    if (active === 'riwayat') return <ToolsHistoryTab />;

    // Tab di bawah ini membutuhkan data profil
    if (profile.error) return <StateMessage type="error" message={profile.error.message} onRetry={profile.reload} />;
    if (!profile.data) return <StateMessage type="loading" message="Memuat profil…" />;
    if (active === 'cv') return <ResumeTab profile={profile.data} onChange={profile.reload} />;
    if (active === 'pengaturan') return <SettingsTab email={profile.data.email} />;
    return <OverviewTab profile={profile.data} />;
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Profil</h1>
      <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
        <nav aria-label="Menu profil" className="min-w-0 rounded-xl border bg-surface-card p-1.5 lg:sticky lg:top-20">
          <ul className="flex gap-1 overflow-x-auto lg:flex-col">
            {TABS.map(({ id, label, icon: Icon }) => (
              <li key={id} ref={active === id ? activeRef : null} className="shrink-0">
                <Link
                  to={`/profil?tab=${id}`}
                  aria-current={active === id ? 'page' : undefined}
                  className={`flex h-10 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${
                    active === id ? 'bg-status-screening-bg text-primary' : 'text-secondary hover:bg-surface-subtle'
                  }`}
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">{renderTab()}</div>
      </div>
    </div>
  );
}
