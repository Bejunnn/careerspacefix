import { useEffect, useState } from 'react';

/**
 * true selama halaman sedang di-scroll melewati `threshold`.
 * Kembali false setelah `idle` ms tanpa scroll, atau saat dekat puncak halaman.
 */
export function useScrollCollapse({ threshold = 40, idle = 1000 } = {}) {
  const [collapsed, setCollapsed] = useState(false);
  const [timer] = useState({ id: 0 });

  useEffect(() => {
    const onScroll = () => {
      clearTimeout(timer.id);
      const past = window.scrollY >= threshold;
      setCollapsed(past);
      if (past) timer.id = setTimeout(() => setCollapsed(false), idle);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(timer.id);
    };
  }, [threshold, idle, timer]);

  const expand = () => {
    clearTimeout(timer.id);
    setCollapsed(false);
  };

  return [collapsed, expand];
}
