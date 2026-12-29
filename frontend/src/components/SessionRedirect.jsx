import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SESSION_EXPIRED_MESSAGE } from '../lib/session';

/** Mengarahkan ke /login beserta pesan saat sesi berakhir, dari halaman mana pun. */
export default function SessionRedirect() {
  const { sessionEnded, setSessionEnded } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!sessionEnded) return;
    const onLogin = location.pathname === '/login';
    // Penanda baru dilepas setelah pesan benar-benar sampai di /login
    if (onLogin && location.state?.message) setSessionEnded(false);
    else {
      const from = onLogin ? location.state?.from : location;
      navigate('/login', { replace: true, state: { message: SESSION_EXPIRED_MESSAGE, from } });
    }
  }, [sessionEnded, location]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
