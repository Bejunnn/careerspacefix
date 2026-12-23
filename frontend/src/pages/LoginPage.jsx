import AuthForm from '../components/AuthForm';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  return (
    <AuthForm
      title="Masuk"
      subtitle="Lanjutkan ke akun careerspace. Anda."
      initial={{ email: '', password: '' }}
      submit={login}
      submitLabel="Masuk"
      busyLabel="Memeriksa…"
      alt={{ text: 'Belum punya akun?', to: '/register', label: 'Daftar' }}
    >
      {({ field }) => (
        <>
          <Field {...field('email')} label="Email" type="email" autoComplete="email" />
          <Field {...field('password')} label="Kata sandi" type="password" autoComplete="current-password" />
        </>
      )}
    </AuthForm>
  );
}
