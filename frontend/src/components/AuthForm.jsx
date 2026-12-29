import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Field from './Field';
import { primaryButton } from './ui';

/** Kartu bersama halaman masuk & daftar. */
export default function AuthForm({ title, subtitle, initial, submit, submitLabel, busyLabel, alt, children }) {
  const { user } = useAuth();
  const { state, pathname } = useLocation();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  // Sudah masuk (termasuk baru saja berhasil): kembali ke halaman asal yang sesuai role
  if (user) {
    const from = state?.from;
    const isAdminHr = user.role === 'admin_hr';
    const home = isAdminHr ? '/admin-hr' : '/profil';

    const fromPath = from ? `${from.pathname}${from.search}` : '';
    const isInvalidForRole =
      (isAdminHr && from?.pathname?.startsWith('/profil')) ||
      (!isAdminHr && from?.pathname?.startsWith('/admin-hr'));

    const target = fromPath && !isInvalidForRole ? fromPath : home;
    return <Navigate to={target} replace />;
  }

  const onChange = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
  };
  const field = (name) => ({ name, value: values[name], error: errors[name], onChange, required: true });

  const onSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await submit(values);
    } catch (error) {
      setErrors(error.fields ?? {});
      setMessage(error.message);
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-4 sm:py-10">
      <div className="rounded-2xl border bg-surface-card p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        <p className="mt-1 text-sm text-secondary">{subtitle}</p>
        {pathname === '/login' && state?.message && (
          <p role="alert" className="mt-4 rounded-lg border border-amber-200 bg-status-interview-bg px-3 py-2 text-sm text-status-interview">
            {state.message}
          </p>
        )}
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {children({ field, values, onChange })}
          {message && (
            <p role="alert" className="rounded-lg bg-status-rejected-bg px-3 py-2 text-sm text-status-rejected">{message}</p>
          )}
          <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
            {busy ? busyLabel : submitLabel}
          </button>
        </form>
      </div>
      <p className="mt-4 text-center text-sm text-secondary">
        {alt.text}{' '}
        <Link to={alt.to} state={state} className="font-semibold text-primary hover:text-primary-hover">{alt.label}</Link>
      </p>
    </div>
  );
}
