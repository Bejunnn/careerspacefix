import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

/** Ambil CV profil saat modal dibuka, lalu serahkan ke onLoaded(url). */
export function useCvAutofill(isOpen, onLoaded) {
  const { user } = useAuth();
  const isCandidate = user?.role === 'candidate';
  const callback = useRef(onLoaded);
  callback.current = onLoaded;

  useEffect(() => {
    if (!isOpen || !isCandidate) return undefined;
    let cancelled = false;
    api
      .get('/profile/cv')
      .then(({ cv_url }) => {
        if (!cancelled && cv_url) callback.current(cv_url);
      })
      .catch(() => {}); // gagal auto-fill: kolom tetap bisa diisi manual
    return () => {
      cancelled = true;
    };
  }, [isOpen, isCandidate]);
}
