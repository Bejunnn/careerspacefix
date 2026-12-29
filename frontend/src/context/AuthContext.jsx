import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, TOKEN_KEY } from '../lib/api';
import {
  clearSession, expireSession, isHiddenTooLong, markHidden,
  EXPIRED_KEY, HIDDEN_KEY, USER_KEY,
} from '../lib/session';

// Dicek sekali sebelum render: tab/browser yang ditutup terlalu lama tidak dipulihkan
const expiredOnLoad = isHiddenTooLong();
if (expiredOnLoad) expireSession();

const AuthContext = createContext(null);

function readUser() {
  try {
    return localStorage.getItem(TOKEN_KEY) ? JSON.parse(localStorage.getItem(USER_KEY)) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  // Selama token tersimpan belum dicek ke server, route terproteksi menunggu
  const [checking, setChecking] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  // true = sesi baru saja berakhir dan pengguna perlu diarahkan ke /login
  const [sessionEnded, setSessionEnded] = useState(expiredOnLoad);

  const save = useCallback((next, token) => {
    if (token) {
      // Login baru: buang sisa sesi sebelumnya
      localStorage.removeItem(HIDDEN_KEY);
      localStorage.removeItem(EXPIRED_KEY);
      localStorage.setItem(TOKEN_KEY, token);
      setSessionEnded(false);
    }
    if (next) localStorage.setItem(USER_KEY, JSON.stringify(next));
    else clearSession();
    setUser(next);
  }, []);

  const logout = useCallback(() => save(null), [save]);

  const expire = useCallback(() => {
    localStorage.setItem(EXPIRED_KEY, '1'); // ditulis dulu agar tab lain ikut tahu
    logout();
    setSessionEnded(true);
  }, [logout]);

  useEffect(() => {
    const check = () => {
      if (isHiddenTooLong()) expire();
      else localStorage.removeItem(HIDDEN_KEY);
    };
    const onVisibility = () => (document.visibilityState === 'hidden' ? markHidden() : check());
    // Jendela CareerSpace lain disembunyikan, tetapi yang ini masih terlihat: pengguna belum pergi
    const onStorage = ({ key, newValue }) => {
      if (key === HIDDEN_KEY && newValue && document.visibilityState === 'visible') {
        localStorage.removeItem(HIDDEN_KEY);
      }
    };

    if (document.visibilityState === 'visible') check();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('storage', onStorage);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('storage', onStorage);
    };
  }, [expire]);

  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY)) {
      api
        .get('/auth/me')
        .then(({ data }) => localStorage.getItem(TOKEN_KEY) && save(data))
        .catch(() => {}) // 401 ditangani lewat auth:expired
        .finally(() => setChecking(false));
    }
    // login/logout di tab lain; key lain (mis. lastHiddenAt) diabaikan agar form tidak ter-render ulang
    const sync = ({ key }) => {
      if (key !== null && key !== TOKEN_KEY && key !== USER_KEY) return;
      const next = readUser();
      setUser(next);
      if (next) setSessionEnded(false);
      else if (localStorage.getItem(EXPIRED_KEY)) setSessionEnded(true);
    };
    window.addEventListener('auth:expired', expire);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('auth:expired', expire);
      window.removeEventListener('storage', sync);
    };
  }, [save, expire]);

  const authenticate = async (path, values) => {
    const { data } = await api.post(path, values);
    save(data.user, data.token);
  };

  const value = {
    user,
    checking,
    logout,
    sessionEnded,
    setSessionEnded,
    login: (values) => authenticate('/auth/login', values),
    register: (values) => authenticate('/auth/register', values),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
