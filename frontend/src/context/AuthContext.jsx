import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, TOKEN_KEY } from '../lib/api';

const USER_KEY = 'careerspace.user';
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

  const save = useCallback((next, token) => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (next) localStorage.setItem(USER_KEY, JSON.stringify(next));
    else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
    setUser(next);
  }, []);

  const logout = useCallback(() => save(null), [save]);

  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY)) {
      api
        .get('/auth/me')
        .then(({ data }) => localStorage.getItem(TOKEN_KEY) && save(data))
        .catch(() => {}) // 401 ditangani lewat auth:expired
        .finally(() => setChecking(false));
    }
    const sync = () => setUser(readUser()); // login/logout di tab lain
    window.addEventListener('auth:expired', logout);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('auth:expired', logout);
      window.removeEventListener('storage', sync);
    };
  }, [save, logout]);

  const authenticate = async (path, values) => {
    const { data } = await api.post(path, values);
    save(data.user, data.token);
  };

  const value = {
    user,
    checking,
    logout,
    login: (values) => authenticate('/auth/login', values),
    register: (values) => authenticate('/auth/register', values),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
