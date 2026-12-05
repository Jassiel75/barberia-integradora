import { useEffect, useState } from 'react';
import axiosClient, { extractApiError } from '../../api/axiosClient';

const EMPTY_FORM = {
  name: '',
  address: '',
  openTime: '09:00',
  closeTime: '20:00',
  active: true,
};

function normalizeTime(value) {
  if (!value) return '';
  return value.length >= 5 ? value.slice(0, 5) : value;
}

export default function BranchesPage() {
  const [branches, setBranches] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBranches = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/api/branches');
      setBranches(data);
    } catch (err) {
      setError(extractApiError(err, 'No se pudieron cargar las sucursales.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBranches();
  }, []);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleEdit = (branch) => {
    setError('');
    setSuccess('');
    setEditingId(branch.id);
    setForm({
      name: branch.name,
      address: branch.address,
      openTime: normalizeTime(branch.openTime),
      closeTime: normalizeTime(branch.closeTime),
      active: branch.active,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      if (editingId) {
        await axiosClient.put(`/api/branches/${editingId}`, form);
        setSuccess('Sucursal actualizada correctamente.');
      } else {
        await axiosClient.post('/api/branches', form);
        setSuccess('Sucursal registrada correctamente.');
      }
      resetForm();
      await loadBranches();
    } catch (err) {
      setError(extractApiError(err, 'No se pudo guardar la sucursal.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (id) => {
    setError('');
    setSuccess('');
    try {
      await axiosClient.patch(`/api/branches/${id}/toggle-status`);
      setSuccess('Estado de la sucursal actualizado.');
      await loadBranches();
    } catch (err) {
      setError(extractApiError(err, 'No se pudo cambiar el estado de la sucursal.'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta sucursal permanentemente?')) return;
    setError('');
    setSuccess('');
    try {
      await axiosClient.delete(`/api/branches/${id}`);
      setSuccess('Sucursal eliminada.');
      await loadBranches();
    } catch (err) {
      setError(extractApiError(err, 'No se pudo eliminar la sucursal (puede tener citas registradas).'));
    }
  };

  return (
    <div className="row g-4">
      <div className="col-12">
        <h2 className="h4 fw-bold mb-1">
          <i className="bi bi-shop text-warning me-2"></i>
          Sucursales y Horarios
        </h2>
        <p className="text-muted small mb-0">
          Configura las sedes de la barberia y sus horarios de apertura y cierre.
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
            {editingId ? 'Editar Sucursal' : 'Nueva Sucursal'}
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Nombre</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ej. Sucursal Centro"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Direccion</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Calle, numero y colonia"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  required
                />
              </div>
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Apertura</label>
                  <input
                    type="time"
                    className="form-control"
                    value={form.openTime}
                    onChange={(e) => setForm({ ...form, openTime: e.target.value })}
                    required
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Cierre</label>
                  <input
                    type="time"
                    className="form-control"
                    value={form.closeTime}
                    onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-barber flex-grow-1" disabled={saving}>
                  {saving ? 'Guardando...' : editingId ? 'Actualizar' : 'Crear Sucursal'}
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
            <span className="fw-semibold">Sucursales Registradas ({branches.length})</span>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={loadBranches}>
              <i className="bi bi-arrow-clockwise me-1"></i>Actualizar
            </button>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Sucursal</th>
                  <th>Horario</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="text-center py-4 text-muted">
                      Cargando sucursales...
                    </td>
                  </tr>
                ) : branches.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-4 text-muted">
                      No hay sucursales registradas.
                    </td>
                  </tr>
                ) : (
                  branches.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <div className="fw-semibold">{b.name}</div>
                        <small className="text-muted">{b.address}</small>
                      </td>
                      <td>
                        <span className="badge text-bg-light border">
                          {normalizeTime(b.openTime)} - {normalizeTime(b.closeTime)}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${b.active ? 'text-bg-success' : 'text-bg-secondary'}`}>
                          {b.active ? 'Activa' : 'Inactiva'}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <button type="button" className="btn btn-outline-primary" onClick={() => handleEdit(b)} title="Editar">
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            type="button"
                            className={`btn ${b.active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                            onClick={() => handleToggleStatus(b.id)}
                            title={b.active ? 'Desactivar' : 'Activar'}
                          >
                            <i className={`bi ${b.active ? 'bi-pause-circle' : 'bi-play-circle'}`}></i>
                          </button>
                          <button type="button" className="btn btn-outline-danger" onClick={() => handleDelete(b.id)} title="Eliminar">
                            <i className="bi bi-trash"></i>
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

