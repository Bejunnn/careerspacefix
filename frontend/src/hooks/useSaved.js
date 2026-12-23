import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { useFetch } from './useFetch';

/** Bookmark lowongan atau perusahaan (type: 'jobs' | 'companies'). Optimistis, dibatalkan bila gagal. */
export function useSaved(type) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { data, error, loading, reload } = useFetch(user ? `/saved/${type}` : null);
  const [overrides, setOverrides] = useState({});
  const [actionError, setActionError] = useState('');

  useEffect(() => setOverrides({}), [user?.id]);

  const isSaved = (id) => Boolean(user) && (overrides[id] ?? Boolean(data?.some((item) => item.id === id)));

  const toggle = async (id) => {
    if (!user) return navigate('/login', { state: { from: location } });
    const next = !isSaved(id);
    setOverrides((current) => ({ ...current, [id]: next }));
    setActionError('');
    try {
      await (next ? api.put(`/saved/${type}/${id}`) : api.delete(`/saved/${type}/${id}`));
    } catch (failure) {
      setOverrides((current) => ({ ...current, [id]: !next }));
      setActionError(failure.message);
    }
  };

  return {
    items: data?.filter((item) => isSaved(item.id)),
    error,
    actionError,
    loading,
    reload,
    isSaved,
    toggle,
  };
}
