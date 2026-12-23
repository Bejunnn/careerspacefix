import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { secondaryButton } from '../ui';
import { Card } from './shared';

export default function ToolsHistoryTab() {
  return (
    <Card title="Riwayat Tools">
      <div className="flex flex-col items-center py-8 text-center">
        <History size={24} aria-hidden="true" className="text-muted" />
        <p className="mt-3 text-sm text-secondary">Belum ada riwayat. Tools persiapan karier belum tersedia.</p>
        <Link to="/tools" className={`${secondaryButton} mt-4`}>Buka halaman Tools</Link>
      </div>
    </Card>
  );
}
