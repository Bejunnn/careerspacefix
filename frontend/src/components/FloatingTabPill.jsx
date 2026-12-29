import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useScrollCollapse } from '../hooks/useScrollCollapse';

/**
 * Navigasi tab melayang untuk mobile & tablet (< lg).
 * `items`: [{ id, label, icon, to? }]. Item dengan `to` dirender sebagai Link.
 */
export default function FloatingTabPill({ label, items, activeId, onSelect }) {
  const [collapsed, expand] = useScrollCollapse();
  const scroller = useRef(null);

  // Setelah pill melebar, geser agar tab aktif berada di tengah (tanpa menggeser halaman)
  useEffect(() => {
    if (collapsed) return undefined;
    const id = setTimeout(() => {
      const box = scroller.current;
      const active = box?.querySelector('[data-active="true"]');
      if (!active) return;
      box.scrollTo({ left: active.offsetLeft - (box.clientWidth - active.offsetWidth) / 2, behavior: 'smooth' });
    }, 320); // sedikit lebih lama dari durasi transisi
    return () => clearTimeout(id);
  }, [collapsed, activeId]);

  return (
    // z-30: di atas konten, tetapi di bawah drawer menu navbar (z-40)
    <nav
      aria-label={label}
      className="fixed bottom-5 left-1/2 z-30 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full border border-white/10 bg-[#0f172a]/95 p-1.5 shadow-xl shadow-slate-900/25 backdrop-blur-md lg:hidden"
    >
      <ul ref={scroller} className="no-scrollbar relative flex overflow-x-auto rounded-full">
        {items.map(({ id, label: text, icon: Icon, to }) => {
          const active = id === activeId;
          const hidden = collapsed && !active;
          const Item = to ? Link : 'button';
          return (
            <li
              key={id}
              data-active={active}
              inert={hidden}
              className={`shrink-0 overflow-hidden transition-[max-width,opacity] duration-300 motion-reduce:transition-none ${
                hidden ? 'max-w-0 opacity-0' : 'max-w-[18rem] opacity-100'
              }`}
            >
              <Item
                {...(to ? { to } : { type: 'button' })}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  if (collapsed) expand();
                  onSelect?.(id);
                }}
                className={`flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
                  active ? 'bg-[#2554e8] text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                {text}
              </Item>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
