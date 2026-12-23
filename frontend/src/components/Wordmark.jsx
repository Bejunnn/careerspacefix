import { Link } from 'react-router-dom';

export default function Wordmark() {
  return (
    <Link
      to="/"
      aria-label="careerspace. — ke Beranda"
      className="rounded font-heading text-xl font-extrabold tracking-tight text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      careerspace<span className="text-primary">.</span>
    </Link>
  );
}
