import { useEffect, useState } from 'react';
import { api } from '../lib/api';

const STATES = {
  loading: { text: 'Memeriksa koneksi API…', style: 'bg-surface-subtle text-secondary' },
  online: { text: 'API terhubung', style: 'bg-status-open-bg text-status-open' },
  offline: { text: 'API tidak terjangkau', style: 'bg-status-rejected-bg text-status-rejected' },
};

export default function ApiStatus() {
  const [state, setState] = useState('loading');

  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/health', { signal: controller.signal })
      .then(() => setState('online'))
      .catch((error) => error.name !== 'AbortError' && setState('offline'));
    return () => controller.abort();
  }, []);

  return (
    <p role="status" className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${STATES[state].style}`}>
      {STATES[state].text}
    </p>
  );
}
