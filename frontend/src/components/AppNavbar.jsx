import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AppNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const handler = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const isAdmin = user?.role === 'SUPER_ADMIN';

  return (
    <nav className="navbar navbar-expand-lg navbar-dark barber-navbar shadow-sm">
      <div className="container">
        <NavLink className="navbar-brand barber-brand d-flex align-items-center gap-2" to={isAdmin ? '/admin/users' : '/appointments'}>
          <i className="bi bi-scissors barber-brand-accent fs-4"></i>
          <span>
            Barberia <span className="barber-brand-accent">Pro</span>
          </span>
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Abrir navegacion"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink className="nav-link" to="/appointments">
                <i className="bi bi-calendar2-check me-1"></i>Citas
              </NavLink>
            </li>
            {isAdmin && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/admin/users">
                    <i className="bi bi-people me-1"></i>Usuarios / Barberos
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/admin/services">
                    <i className="bi bi-card-checklist me-1"></i>Servicios
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/admin/branches">
                    <i className="bi bi-shop me-1"></i>Sucursales
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            {installPrompt && (
              <button
                type="button"
                className="btn btn-sm btn-barber"
                onClick={handleInstall}
              >
                <i className="bi bi-download me-1"></i>Instalar App
              </button>
            )}
            <span className="badge text-bg-secondary py-2 px-3">
              <i className="bi bi-person-badge me-1"></i>
              {user?.fullName} ({user?.role})
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-light"
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right me-1"></i>Salir
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

