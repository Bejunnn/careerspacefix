import { Link } from 'react-router-dom';
import { Brain, Calculator, FileText, MessagesSquare } from 'lucide-react';
import { focusRing } from './ui';

const TOOLS = [
  { icon: FileText, name: 'CV Builder ATS', note: 'Susun CV yang mudah dibaca sistem' },
  { icon: MessagesSquare, name: 'Simulasi Wawancara', note: 'Latih jawaban sebelum hari H' },
  { icon: Brain, name: 'Tes Minat & Bakat', note: 'Kenali arah karier Anda' },
  { icon: Calculator, name: 'Kalkulator Gaji', note: 'Perkirakan penghasilan bersih' },
];

export default function CareerToolsRail() {
  return (
    <aside aria-labelledby="tools-title" className="h-fit rounded-xl border bg-white p-5 lg:sticky lg:top-20">
      <h2 id="tools-title" className="text-sm font-bold">Tools Persiapan Karier</h2>
      <ul className="mt-2 grid divide-y sm:grid-cols-2 sm:gap-x-4 sm:divide-y-0 lg:grid-cols-1 lg:divide-y">
        {TOOLS.map(({ icon: Icon, name, note }) => (
          <li key={name}>
            <Link to="/tools" className={`group flex gap-3 rounded py-3 ${focusRing}`}>
              <Icon size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
              <span>
                <span className="block text-sm font-semibold group-hover:text-primary">{name}</span>
                <span className="block text-xs text-muted">{note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
