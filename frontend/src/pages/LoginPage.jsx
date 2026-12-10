import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { extractApiError } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isAuthenticated, user, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={user.role === 'SUPER_ADMIN' ? '/admin/users' : '/appointments'} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(email.trim(), password);
      navigate(loggedUser.role === 'SUPER_ADMIN' ? '/admin/users' : '/appointments', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Credenciales invalidas. Verifica tu correo y contrasena.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell d-flex align-items-center justify-content-center p-3">
      <div className="card login-card shadow-lg w-100" style={{ maxWidth: '420px' }}>
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-dark text-warning mb-3" style={{ width: '60px', height: '60px' }}>
              <i className="bi bi-scissors fs-2"></i>
            </div>
            <h1 className="h4 fw-bold mb-1">Barberia Lite</h1>
            <p className="text-muted small mb-0">Sistema de Gestion de Citas y Servicios</p>
          </div>

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              <i className="bi bi-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="email" className="form-label fw-semibold small">
                Correo electronico
              </label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-envelope"></i>
                </span>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  placeholder="usuario@barberia.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label fw-semibold small">
                Contrasena
              </label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-lock"></i>
                </span>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-barber w-100 py-2"
              disabled={loading || !email.trim() || !password}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Iniciando sesion...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2"></i>
                  Iniciar sesion
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

