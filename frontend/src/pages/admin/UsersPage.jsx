import { useEffect, useState } from 'react';
import axiosClient, { extractApiError } from '../../api/axiosClient';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  password: '',
  phone: '',
  role: 'EMPLEADO',
  active: true,
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/api/users');
      setUsers(data);
    } catch (err) {
      setError(extractApiError(err, 'No se pudo cargar la lista de usuarios.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleEdit = (u) => {
    setError('');
    setSuccess('');
    setEditingId(u.id);
    setForm({
      fullName: u.fullName,
      email: u.email,
      password: '',
      phone: u.phone || '',
      role: u.role,
      active: u.active,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      if (editingId) {
        const payload = {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          role: form.role,
          active: form.active,
          ...(form.password.trim() ? { password: form.password } : {}),
        };
        await axiosClient.put(`/api/users/${editingId}`, payload);
        setSuccess('Usuario actualizado correctamente.');
      } else {
        await axiosClient.post('/api/users', form);
        setSuccess('Usuario registrado correctamente.');
      }
      resetForm();
      await loadUsers();
    } catch (err) {
      setError(extractApiError(err, 'No se pudo guardar el usuario.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (id) => {
    setError('');
    setSuccess('');
    try {
      await axiosClient.patch(`/api/users/${id}/toggle-status`);
      setSuccess('Estado del usuario actualizado.');
      await loadUsers();
    } catch (err) {
      setError(extractApiError(err, 'No se pudo cambiar el estado del usuario.'));
    }
  };

  return (
    <div className="row g-4">
      <div className="col-12">
        <h2 className="h4 fw-bold mb-1">
          <i className="bi bi-people-fill text-warning me-2"></i>
          Usuarios y Barberos
        </h2>
        <p className="text-muted small mb-0">
          Administra los accesos de administradores y barberos disponibles para agendar citas.
        </p>
      </div>

      {error && (
        <div className="col-12">
          <div className="alert alert-danger alert-dismissible fade show mb-0" role="alert">
            {error}
            <button type="button" className="btn-close" onClick={() => setError('')}></button>
          </div>
        </div>
      )}
      {success && (
        <div className="col-12">
          <div className="alert alert-success alert-dismissible fade show mb-0" role="alert">
            {success}
            <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
          </div>
        </div>
      )}

      <div className="col-lg-4">
        <div className="card card-clean">
          <div className="card-header bg-white py-3 fw-semibold">
            {editingId ? 'Editar Usuario' : 'Nuevo Usuario / Barbero'}
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Nombre completo</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Correo electronico</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">
                  Contrasena {editingId && <span className="text-muted fw-normal">(dejar vacia para conservar)</span>}
                </label>
                <input
                  type="password"
                  className="form-control"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!editingId}
                  minLength={editingId ? undefined : 6}
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Telefono</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="7771234567"
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Rol</label>
                <select
                  className="form-select"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="EMPLEADO">EMPLEADO (Recepcion / Barbero)</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-barber flex-grow-1" disabled={saving}>
                  {saving ? 'Guardando...' : editingId ? 'Actualizar' : 'Crear Usuario'}
                </button>
                {editingId && (
                  <button type="button" className="btn btn-outline-secondary" onClick={resetForm}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="col-lg-8">
        <div className="card card-clean">
          <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <span className="fw-semibold">Listado de Usuarios ({users.length})</span>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={loadUsers}>
              <i className="bi bi-arrow-clockwise me-1"></i>Actualizar
            </button>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      Cargando usuarios...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      No hay usuarios registrados.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="fw-semibold">{u.fullName}</div>
                        <small className="text-muted">{u.phone || 'Sin telefono'}</small>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'SUPER_ADMIN' ? 'text-bg-dark' : 'text-bg-info'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.active ? 'text-bg-success' : 'text-bg-secondary'}`}>
                          {u.active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={() => handleEdit(u)}
                            title="Editar"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            type="button"
                            className={`btn ${u.active ? 'btn-outline-danger' : 'btn-outline-success'}`}
                            onClick={() => handleToggleStatus(u.id)}
                            title={u.active ? 'Desactivar' : 'Activar'}
                          >
                            <i className={`bi ${u.active ? 'bi-person-slash' : 'bi-person-check'}`}></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

