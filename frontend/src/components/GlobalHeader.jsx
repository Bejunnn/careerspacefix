import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { getNavItems } from '../lib/navigation';
import Wordmark from './Wordmark';
import { useAuth } from '../context/AuthContext';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary';

const ctaClass = `items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover ${focusRing}`;

export default function GlobalHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const close = () => setIsOpen(false);
  const { user, logout } = useAuth();

  const handleLogout = () => {
    close();
    logout();
    navigate('/login', { replace: true });
  };

  // Sembunyikan Tools & Tips Karir saat di halaman login / register
  const isAuthPage = pathname === '/login' || pathname === '/register';
  const navItems = getNavItems(user?.role).filter((item) =>
    isAuthPage ? item.to !== '/tools' && item.to !== '/tips-karir' : true
  );

  const name = user?.full_name || user?.email || '';
  const initials = name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  const outline = `items-center justify-center rounded-lg border border-border-strong px-3 text-sm font-semibold text-ink hover:bg-surface-subtle ${focusRing}`;
  const avatar = (
    <span title={name} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-status-screening-bg text-xs font-bold text-primary">
      {initials}
    </span>
  );

  // Tutup drawer saat pindah halaman (termasuk tombol back browser)
  useEffect(close, [pathname]);

  // Saat drawer terbuka: kunci scroll, tutup dengan Escape atau saat layar melebar
  useEffect(() => {
    if (!isOpen) return undefined;

    const desktop = window.matchMedia('(min-width: 1024px)');
    const onKeyDown = (event) => event.key === 'Escape' && close();
    const onResize = (event) => event.matches && close();

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onResize);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onResize);
    };
  }, [isOpen]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 h-16 border-b bg-white/95 backdrop-blur-sm">
        {/* Kolom kiri & kanan sama lebar (1fr) sehingga menu selalu tepat di tengah */}
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <div className="justify-self-start">
            <Wordmark />
          </div>

          <nav aria-label="Menu utama" className="hidden h-full lg:block">
            <ul className="flex h-full flex-nowrap">
              {navItems.map(({ to, label, width }) => (
                <li key={to} className={`${width} shrink-0`}>
                  <NavLink
                    to={to}
                    end={to === '/'}
                    className={({ isActive }) =>
                      `relative flex h-full items-center justify-center whitespace-nowrap text-sm font-medium transition-colors ${focusRing} ${
                        isActive
                          ? 'text-primary after:absolute after:inset-x-3 after:bottom-0 after:h-[2.5px] after:bg-primary'
                          : 'text-secondary hover:text-ink'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 justify-self-end">
            {user ? (
              <div className="hidden items-center gap-2 lg:flex">
                {avatar}
                <span className="hidden max-w-[120px] truncate text-sm font-medium xl:block">{name}</span>
                <span className="sr-only xl:hidden">{name}</span>
                <button type="button" onClick={handleLogout} className={`inline-flex h-9 ${outline}`}>Keluar</button>
              </div>
            ) : (
              <>
                <Link to="/login" className={`hidden h-9 lg:inline-flex ${outline}`}>Masuk</Link>
                <Link to="/register" className={`hidden h-9 whitespace-nowrap lg:inline-flex ${ctaClass}`}>Daftar</Link>
              </>
            )}
            <button
              type="button"
              onClick={() => setIsOpen((value) => !value)}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label={isOpen ? 'Tutup menu' : 'Buka menu'}
              className={`-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink hover:bg-surface-subtle lg:hidden ${focusRing}`}
            >
              {isOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Di luar <header>: backdrop-blur akan "mengurung" elemen fixed di dalamnya */}
      {isOpen && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/30" onClick={close} aria-hidden="true" />
          <nav
            id="mobile-menu"
            aria-label="Menu utama"
            className="absolute inset-y-0 right-0 flex w-full max-w-xs flex-col overflow-y-auto border-l bg-surface-card"
          >
            <ul className="p-3">
              {navItems.map(({ to, label }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={to === '/'}
                    onClick={close}
                    className={({ isActive }) =>
                      `flex h-11 items-center rounded-lg px-3 text-[15px] font-medium ${focusRing} ${
                        isActive
                          ? 'bg-status-screening-bg text-primary'
                          : 'text-secondary hover:bg-surface-subtle'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-auto border-t p-4">
              {user ? (
                <div className="flex items-center gap-3">
                  {avatar}
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{name}</span>
                  <button type="button" onClick={handleLogout} className={`inline-flex h-11 ${outline}`}>Keluar</button>
                </div>
              ) : (
                <div className="grid gap-2">
                  <Link to="/login" onClick={close} className={`flex h-11 ${outline}`}>Masuk</Link>
                  <Link to="/register" onClick={close} className={`flex h-11 ${ctaClass}`}>Daftar</Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
