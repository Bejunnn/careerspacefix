import AuthForm from '../components/AuthForm';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  { value: 'candidate', label: 'Calon Karyawan', hint: 'Cari lowongan dan melamar' },
  { value: 'admin_hr', label: 'Admin HR', hint: 'Kelola rekrutmen' },
];

export default function RegisterPage() {
  const { register } = useAuth();
  return (
    <AuthForm
      title="Buat akun"
      subtitle="Gratis. Pilih peran sesuai kebutuhan Anda."
      initial={{ full_name: '', email: '', password: '', role: 'candidate' }}
      submit={register}
      submitLabel="Buat akun"
      busyLabel="Membuat akun…"
      alt={{ text: 'Sudah punya akun?', to: '/login', label: 'Masuk' }}
    >
      {({ field, values, onChange }) => (
        <>
          <fieldset>
            <legend className="mb-1 text-sm font-semibold">Daftar sebagai</legend>
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map(({ value, label, hint }) => (
                <label key={value} className={`cursor-pointer rounded-lg border p-3 focus-within:outline focus-within:outline-2 focus-within:outline-primary ${values.role === value ? 'border-primary bg-status-screening-bg' : ''}`}>
                  <input type="radio" name="role" value={value} checked={values.role === value} onChange={onChange} className="sr-only" />
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="block text-xs text-muted">{hint}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <Field {...field('full_name')} label="Nama lengkap" autoComplete="name" minLength={2} maxLength={100} />
          <Field {...field('email')} label="Email" type="email" autoComplete="email" maxLength={254} />
          <Field {...field('password')} label="Kata sandi" type="password" autoComplete="new-password" minLength={8} maxLength={72} hint="Minimal 8 karakter." />
        </>
      )}
    </AuthForm>
  );
}
