import { useState } from 'react';
import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { clearHistory, readHistory } from '../../lib/storage';
import { secondaryButton } from '../ui';
import { Card } from './shared';

const timeFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

export default function ToolsHistoryTab() {
  const { user } = useAuth();
  const [items, setItems] = useState(() => readHistory(user?.id));

  const clear = () => {
    clearHistory(user?.id);
    setItems([]);
  };

  return (
    <Card
      title="Riwayat Tools"
      action={items.length > 0 && <button type="button" onClick={clear} className={secondaryButton}>Hapus riwayat</button>}
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <History size={24} aria-hidden="true" className="text-muted" />
          <p className="mt-3 text-sm text-secondary">
            Belum ada riwayat penggunaan tools. Mulai gunakan Kalkulator Gaji atau CV Builder ATS.
          </p>
          <Link to="/tools" className={`${secondaryButton} mt-4`}>Buka Tools</Link>
        </div>
      ) : (
        <>
          <ul className="divide-y">
            {items.map((item) => (
              <li key={`${item.at}-${item.summary}`} className="py-3 text-sm">
                <p className="font-semibold">{item.tool}</p>
                <p className="break-words text-secondary">{item.summary}</p>
                <p className="mt-0.5 text-xs text-muted">{timeFormat.format(item.at)}</p>
              </li>
            ))}
          </ul>
          <Link to="/tools" className={`${secondaryButton} mt-4`}>Buka Tools</Link>
        </>
      )}
    </Card>
  );
}
