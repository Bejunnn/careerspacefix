import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import SessionRedirect from './components/SessionRedirect';
import AdminHrPage from './pages/AdminHrPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CompaniesPage from './pages/CompaniesPage';
import CandidateProfilePage from './pages/CandidateProfilePage';
import JobsPage from './pages/JobsPage';
import PlaceholderPage from './pages/PlaceholderPage';
import ToolsPage from './pages/ToolsPage';
import TipsKarirPage from './pages/TipsKarirPage';

export default function App() {
  return (
    <BrowserRouter>
      <SessionRedirect />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="perusahaan" element={<CompaniesPage />} />
          <Route path="lowongan" element={<JobsPage />} />
          <Route path="tools" element={<ToolsPage />} />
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
          <Route path="tips-karir" element={<TipsKarirPage />} />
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
