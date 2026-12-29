import { useRef, useState } from 'react';
import { Calculator, Compass, FileText, MessageSquare } from 'lucide-react';
import FloatingTabPill from '../components/FloatingTabPill';
import SalaryCalculator from '../components/tools/SalaryCalculator';
import { focusRing } from '../components/ui';

// Isi `content` saat komponen tab lain sudah siap
const TABS = [
  { id: 'gaji', label: 'Kalkulator Gaji', icon: Calculator, content: <SalaryCalculator /> },
  { id: 'cv', label: 'CV Builder ATS', icon: FileText },
  { id: 'wawancara', label: 'Simulasi Wawancara', icon: MessageSquare },
  { id: 'minat', label: 'Tes Minat & Bakat', icon: Compass },
];

export default function ToolsPage() {
  const [activeId, setActiveId] = useState(TABS[0].id);
  const buttons = useRef({});

  // Navigasi keyboard standar untuk tab: panah kiri/kanan, Home, End
  const handleKeyDown = (event) => {
    const index = TABS.findIndex((tab) => tab.id === activeId);
    const target = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setActiveId(TABS[target].id);
    buttons.current[TABS[target].id].focus();
  };

  return (
    <div className="pb-24 lg:pb-16">
      <header>
        <h1 className="text-2xl font-extrabold sm:text-3xl">Tools Persiapan Karier</h1>
        <p className="mt-2 max-w-2xl text-secondary">
          Perangkat kerja interaktif untuk menyiapkan CV yang bersih, melatih jawaban wawancara, dan mengukur kisaran
          kompensasi yang wajar sebelum melamar.
        </p>
      </header>

      {/* Desktop (lg ke atas) */}
      <div
        role="tablist"
        aria-label="Tools persiapan karier"
        onKeyDown={handleKeyDown}
        className="mt-6 hidden lg:flex lg:flex-wrap lg:gap-3"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = id === activeId;
          return (
            <button
              key={id}
              ref={(node) => { buttons.current[id] = node; }}
              id={`tab-${id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`panel-${id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setActiveId(id)}
              className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-4 text-sm font-semibold transition-colors ${focusRing} focus-visible:-outline-offset-2 ${
                active
                  ? 'border-[#2554e8] bg-[#2554e8] text-white'
                  : 'border-slate-200 bg-white text-secondary hover:bg-slate-50 hover:text-ink'
              }`}
            >
              <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      {TABS.map(({ id, label, content }) => (
        <div key={id} id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`} hidden={id !== activeId} className="mt-5">
          {content ?? (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="text-lg font-bold">{label}</h2>
              <p className="mt-1 text-sm text-muted">Fitur ini sedang disiapkan.</p>
            </section>
          )}
        </div>
      ))}

      {/* Mobile & tablet (< lg) */}
      <FloatingTabPill label="Tools persiapan karier" items={TABS} activeId={activeId} onSelect={setActiveId} />
    </div>
  );
}
