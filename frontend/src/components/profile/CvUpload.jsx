import { useRef, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { api } from '../../lib/api';
import { secondaryButton } from '../ui';

const TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_SIZE = 5 * 1024 * 1024;

export default function CvUpload({ hasCv, onUploaded, onBusyChange }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // file yang sama bisa dipilih ulang
    if (!file) return;
    if (!TYPES.includes(file.type)) return setMessage({ error: true, text: 'Format file harus PDF, JPG, atau PNG.' });
    if (file.size > MAX_SIZE) return setMessage({ error: true, text: 'Ukuran file maksimal 5 MB.' });

    setBusy(true);
    onBusyChange?.(true);
    setMessage(null);
    try {
      const body = new FormData();
      body.append('cv', file);
      const { cv_url } = await api.post('/profile/upload-cv', body);
      onUploaded(cv_url);
      setMessage({ error: false, text: 'CV berhasil diunggah.' });
    } catch (error) {
      setMessage({ error: true, text: error.message });
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  };

  return (
    <div className="space-y-2">
      <input ref={input} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={upload} className="hidden" />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={busy} onClick={() => input.current.click()} className={`${secondaryButton} inline-flex items-center gap-2`}>
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Upload size={16} aria-hidden="true" />}
          {busy ? 'Mengunggah…' : hasCv ? 'Ganti file CV' : 'Upload File CV'}
        </button>
      </div>
      <p className="text-xs text-muted">PDF, JPG, atau PNG, maksimal 5 MB. Siapa pun yang memiliki tautan file dapat membukanya.</p>
      {message && (
        <p role={message.error ? 'alert' : 'status'} className={`text-sm ${message.error ? 'text-status-rejected' : 'text-status-open'}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
