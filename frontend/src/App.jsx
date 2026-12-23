import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminHrPage from './pages/AdminHrPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CompaniesPage from './pages/CompaniesPage';
import CandidateProfilePage from './pages/CandidateProfilePage';
import JobsPage from './pages/JobsPage';
import PlaceholderPage from './pages/PlaceholderPage';

const PAGES = [
  { path: 'tools', title: 'Tools', description: 'CV Builder ATS, Simulasi Wawancara, Tes Minat & Bakat, dan Kalkulator Gaji.' },
  { path: 'tips-karir', title: 'Tips Karir', description: 'Artikel dan panduan karier.' },
];

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="perusahaan" element={<CompaniesPage />} />
          <Route path="lowongan" element={<JobsPage />} />
          <Route path="profil" element={<ProtectedRoute><CandidateProfilePage /></ProtectedRoute>} />
          <Route
            path="admin-hr"
            element={
              <ProtectedRoute role="admin_hr">
                <AdminHrPage />
              </ProtectedRoute>
            }
          />
          <Route path="login" element={<LoginPage key="login" />} />
          <Route path="register" element={<RegisterPage key="register" />} />
          <Route path="daftar" element={<Navigate to="/register" replace />} />
          {PAGES.map(({ path, ...page }) => (
            <Route key={path} path={path} element={<PlaceholderPage {...page} />} />
          ))}
          <Route
            path="*"
            element={
              <PlaceholderPage title="Halaman tidak ditemukan" description="Alamat yang Anda buka tidak tersedia.">
                <Link to="/" className="font-semibold text-primary hover:text-primary-hover">
                  Kembali ke Beranda
                </Link>
              </PlaceholderPage>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
