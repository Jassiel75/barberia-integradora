import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import OfflineBanner from './components/OfflineBanner';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import BranchesPage from './pages/admin/BranchesPage';
import ServicesPage from './pages/admin/ServicesPage';
import UsersPage from './pages/admin/UsersPage';
import AppointmentsPage from './pages/employee/AppointmentsPage';
import LoginPage from './pages/LoginPage';

export default function App() {
  const basePath = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '') || '/';

  return (
    <AuthProvider>
      <OfflineBanner />
      <BrowserRouter basename={basePath}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'EMPLEADO']} />}>
            <Route element={<Layout />}>
              <Route path="/appointments" element={<AppointmentsPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
            <Route element={<Layout />}>
              <Route path="/admin/users" element={<UsersPage />} />
              <Route path="/admin/services" element={<ServicesPage />} />
              <Route path="/admin/branches" element={<BranchesPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
