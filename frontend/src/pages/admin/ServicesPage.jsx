import { useEffect, useState } from 'react';
import axiosClient, { extractApiError } from '../../api/axiosClient';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  durationMinutes: '',
  active: true,
};

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadServices = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/api/services');
      setServices(data);
    } catch (err) {
      setError(extractApiError(err, 'No se pudieron cargar los servicios.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleEdit = (item) => {
    setError('');
    setSuccess('');
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description || '',
      price: String(item.price),
      durationMinutes: String(item.durationMinutes),
      active: item.active,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      durationMinutes: Number(form.durationMinutes),
      active: form.active,
    };
    try {
      if (editingId) {
        await axiosClient.put(`/api/services/${editingId}`, payload);
        setSuccess('Servicio actualizado correctamente.');
      } else {
        await axiosClient.post('/api/services', payload);
        setSuccess('Servicio creado correctamente.');
      }
      resetForm();
      await loadServices();
    } catch (err) {
      setError(extractApiError(err, 'No se pudo guardar el servicio.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (id) => {
    setError('');
    setSuccess('');
    try {
      await axiosClient.patch(`/api/services/${id}/toggle-status`);
      setSuccess('Estado del servicio actualizado.');
      await loadServices();
    } catch (err) {
      setError(extractApiError(err, 'No se pudo cambiar el estado del servicio.'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este servicio permanentemente?')) return;
    setError('');
    setSuccess('');
    try {
      await axiosClient.delete(`/api/services/${id}`);
      setSuccess('Servicio eliminado.');
      await loadServices();
    } catch (err) {
      setError(extractApiError(err, 'No se pudo eliminar el servicio (puede estar asociado a citas).'));
    }
  };

  return (
    <div className="row g-4">
      <div className="col-12">
        <h2 className="h4 fw-bold mb-1">
          <i className="bi bi-card-checklist text-warning me-2"></i>
          Catalogo de Servicios
        </h2>
        <p className="text-muted small mb-0">
          Gestiona cortes, perfilado de barba y paquetes con precio y duracion en minutos.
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
            {editingId ? 'Editar Servicio' : 'Nuevo Servicio'}
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Nombre</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ej. Corte + Barba"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Descripcion</label>
                <textarea
                  className="form-control"
                  rows="2"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                ></textarea>
              </div>
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Precio (MXN)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    className="form-control"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Duracion (min)</label>
                  <input
                    type="number"
                    min="5"
                    className="form-control"
                    value={form.durationMinutes}
                    onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-barber flex-grow-1" disabled={saving}>
                  {saving ? 'Guardando...' : editingId ? 'Actualizar' : 'Crear Servicio'}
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
            <span className="fw-semibold">Servicios Registrados ({services.length})</span>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={loadServices}>
              <i className="bi bi-arrow-clockwise me-1"></i>Actualizar
            </button>
          </div>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Servicio</th>
                  <th>Precio</th>
                  <th>Duracion</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      Cargando servicios...
                    </td>
                  </tr>
                ) : services.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted">
                      No hay servicios registrados.
                    </td>
                  </tr>
                ) : (
                  services.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <div className="fw-semibold">{s.name}</div>
                        <small className="text-muted">{s.description || 'Sin descripcion'}</small>
                      </td>
                      <td className="fw-semibold">${Number(s.price).toFixed(2)}</td>
                      <td>{s.durationMinutes} min</td>
                      <td>
                        <span className={`badge ${s.active ? 'text-bg-success' : 'text-bg-secondary'}`}>
                          {s.active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <button type="button" className="btn btn-outline-primary" onClick={() => handleEdit(s)} title="Editar">
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            type="button"
                            className={`btn ${s.active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                            onClick={() => handleToggleStatus(s.id)}
                            title={s.active ? 'Desactivar' : 'Activar'}
                          >
                            <i className={`bi ${s.active ? 'bi-pause-circle' : 'bi-play-circle'}`}></i>
                          </button>
                          <button type="button" className="btn btn-outline-danger" onClick={() => handleDelete(s.id)} title="Eliminar">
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

