import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';

/** GET dengan pembatalan otomatis. Data lama dipertahankan selama memuat filter baru. */
export function useFetch(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!path) {
      setState({ data: null, error: null, loading: false });
      return undefined;
    }
    const controller = new AbortController();
    setState((previous) => ({ ...previous, error: null, loading: true }));
    api
      .get(path, { signal: controller.signal })
      .then((response) => setState({ data: response.data, error: null, loading: false }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ data: null, error, loading: false });
      });
    return () => controller.abort();
  }, [path, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { ...state, reload };
}
