import { useEffect, useMemo, useState } from 'react';
import axiosClient, { extractApiError } from '../../api/axiosClient';

function getTodayIso() {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
}

const STATUS_BADGES = {
  PENDIENTE: 'text-bg-warning',
  COMPLETADA: 'text-bg-success',
  CANCELADA: 'text-bg-danger',
};

export default function AppointmentsPage() {
  const today = getTodayIso();

  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [branches, setBranches] = useState([]);
  const [barbers, setBarbers] = useState([]);

  const [filterDate, setFilterDate] = useState(today);
  const [filterStatus, setFilterStatus] = useState('');

  const [form, setForm] = useState({
    clientName: '',
    clientPhone: '',
    appointmentDate: today,
    appointmentTime: '10:00',
    serviceId: '',
    branchId: '',
    barberId: '',
    notes: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadCatalogs = async () => {
    try {
      const [srvRes, brRes, barRes] = await Promise.all([
        axiosClient.get('/api/services/active'),
        axiosClient.get('/api/branches/active'),
        axiosClient.get('/api/users/barbers'),
      ]);
      setServices(srvRes.data);
      setBranches(brRes.data);
      setBarbers(barRes.data);

      setForm((prev) => ({
        ...prev,
        serviceId: prev.serviceId || (srvRes.data[0]?.id ? String(srvRes.data[0].id) : ''),
        branchId: prev.branchId || (brRes.data[0]?.id ? String(brRes.data[0].id) : ''),
        barberId: prev.barberId || (barRes.data[0]?.id ? String(barRes.data[0].id) : ''),
      }));
    } catch (err) {
      setError(extractApiError(err, 'No se pudieron cargar los catalogos para agendar citas.'));
    }
  };

  const loadAppointments = async (dateVal = filterDate, statusVal = filterStatus) => {
    setLoading(true);
    try {
      const params = {};
      if (dateVal) params.date = dateVal;
      if (statusVal) params.status = statusVal;
      const { data } = await axiosClient.get('/api/appointments', { params });
      setAppointments(data);
    } catch (err) {
      setError(extractApiError(err, 'No se pudo cargar la agenda de citas.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalogs();
  }, []);

  useEffect(() => {
    loadAppointments(filterDate, filterStatus);
  }, [filterDate, filterStatus]);

  const stats = useMemo(() => {
    return appointments.reduce(
      (acc, item) => {
        acc.total += 1;
        if (item.status === 'PENDIENTE') acc.pending += 1;
        if (item.status === 'COMPLETADA') acc.completed += 1;
        if (item.status === 'CANCELADA') acc.cancelled += 1;
        return acc;
      },
      { total: 0, pending: 0, completed: 0, cancelled: 0 }
    );
  }, [appointments]);

  const handleSchedule = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload = {
        clientName: form.clientName,
        clientPhone: form.clientPhone,
        appointmentDate: form.appointmentDate,
        appointmentTime: form.appointmentTime,
        serviceId: Number(form.serviceId),
        branchId: Number(form.branchId),
        barberId: Number(form.barberId),
        notes: form.notes,
      };
      await axiosClient.post('/api/appointments', payload);
      setSuccess('Cita agendada correctamente sin empalmes.');
      setForm((prev) => ({ ...prev, clientName: '', clientPhone: '', notes: '' }));
      setFilterDate(form.appointmentDate);
      await loadAppointments(form.appointmentDate, filterStatus);
    } catch (err) {
      setError(extractApiError(err, 'No se pudo agendar la cita.'));
    } finally {
      setSaving(false);
    }
  };

  const handleChangeStatus = async (id, status) => {
    setError('');
    setSuccess('');
    setUpdatingId(id);
    try {
      await axiosClient.patch(`/api/appointments/${id}/status`, { status });
      setSuccess(`Cita marcada como ${status}.`);
      await loadAppointments();
    } catch (err) {
      setError(extractApiError(err, 'No se pudo actualizar el estado de la cita.'));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="row g-4">
      <div className="col-12 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h2 className="h4 fw-bold mb-1">
            <i className="bi bi-calendar2-check-fill text-warning me-2"></i>
            Agenda Operativa de Citas
          </h2>
          <p className="text-muted small mb-0">
            Agenda turnos validando disponibilidad por barbero y controla el avance diario en un clic.
          </p>
        </div>
      </div>

      {/* KPIs del dia */}
      <div className="col-6 col-md-3">
        <div className="card kpi-card p-3">
          <small className="text-muted">Total mostradas</small>
          <div className="fs-3 fw-bold">{stats.total}</div>
        </div>
      </div>
      <div className="col-6 col-md-3">
        <div className="card kpi-card p-3 border-start border-4 border-warning">
          <small className="text-muted">Pendientes</small>
          <div className="fs-3 fw-bold text-warning-emphasis">{stats.pending}</div>
        </div>
      </div>
      <div className="col-6 col-md-3">
        <div className="card kpi-card p-3 border-start border-4 border-success">
          <small className="text-muted">Completadas</small>
          <div className="fs-3 fw-bold text-success">{stats.completed}</div>
        </div>
      </div>
      <div className="col-6 col-md-3">
        <div className="card kpi-card p-3 border-start border-4 border-danger">
          <small className="text-muted">Canceladas</small>
          <div className="fs-3 fw-bold text-danger">{stats.cancelled}</div>
        </div>
      </div>

      {error && (
        <div className="col-12">
          <div className="alert alert-danger alert-dismissible fade show mb-0" role="alert">
            <i className="bi bi-exclamation-octagon me-2"></i>
            {error}
            <button type="button" className="btn-close" onClick={() => setError('')}></button>
          </div>
        </div>
      )}
      {success && (
        <div className="col-12">
          <div className="alert alert-success alert-dismissible fade show mb-0" role="alert">
            <i className="bi bi-check-circle me-2"></i>
            {success}
            <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
          </div>
        </div>
      )}

      {/* Formulario Nueva Cita */}
      <div className="col-lg-4">
        <div className="card card-clean">
          <div className="card-header bg-white py-3 fw-semibold">
            <i className="bi bi-plus-circle me-2 text-warning"></i>
            Agendar Nueva Cita
          </div>
          <div className="card-body">
            <form onSubmit={handleSchedule}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Nombre del cliente</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ej. Roberto Sanchez"
                  value={form.clientName}
                  onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Telefono del cliente</label>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="7771234567"
                  value={form.clientPhone}
                  onChange={(e) => setForm({ ...form, clientPhone: e.target.value })}
                  required
                />
              </div>
              <div className="row g-2 mb-3">
                <div className="col-7">
                  <label className="form-label small fw-semibold">Fecha</label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.appointmentDate}
                    onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                    required
                  />
                </div>
                <div className="col-5">
                  <label className="form-label small fw-semibold">Hora</label>
                  <input
                    type="time"
                    className="form-control"
                    value={form.appointmentTime}
                    onChange={(e) => setForm({ ...form, appointmentTime: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Sucursal</label>
                <select
                  className="form-select"
                  value={form.branchId}
                  onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                  required
                >
                  <option value="">Selecciona una sucursal</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.openTime?.slice(0, 5)} - {b.closeTime?.slice(0, 5)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Servicio</label>
                <select
                  className="form-select"
                  value={form.serviceId}
                  onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
                  required
                >
                  <option value="">Selecciona un servicio</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} - ${Number(s.price).toFixed(2)} ({s.durationMinutes} min)
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Barbero asignado</label>
                <select
                  className="form-select"
                  value={form.barberId}
                  onChange={(e) => setForm({ ...form, barberId: e.target.value })}
                  required
                >
                  <option value="">Selecciona un barbero</option>
                  {barbers.map((barber) => (
                    <option key={barber.id} value={barber.id}>
                      {barber.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Notas (opcional)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Preferencia de corte o comentario"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-barber w-100" disabled={saving}>
                {saving ? 'Agendando...' : 'Agendar Cita'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Listado y Filtros */}
      <div className="col-lg-8">
        <div className="card card-clean">
          <div className="card-header bg-white py-3">
            <div className="row g-2 align-items-end">
              <div className="col-sm-5">
                <label className="form-label small fw-semibold mb-1">Filtrar por fecha</label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                />
              </div>
              <div className="col-sm-4">
                <label className="form-label small fw-semibold mb-1">Filtrar por estado</label>
                <select
                  className="form-select form-select-sm"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="">Todos los estados</option>
                  <option value="PENDIENTE">PENDIENTE</option>
                  <option value="COMPLETADA">COMPLETADA</option>
                  <option value="CANCELADA">CANCELADA</option>
                </select>
              </div>
              <div className="col-sm-3 d-flex gap-1">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary flex-grow-1"
                  onClick={() => {
                    setFilterDate(today);
                    setFilterStatus('');
                  }}
                >
                  Hoy
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark"
                  onClick={() => loadAppointments()}
                  title="Recargar"
                >
                  <i className="bi bi-arrow-clockwise"></i>
                </button>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Hora</th>
                  <th>Cliente</th>
                  <th>Servicio / Sucursal</th>
                  <th>Barbero</th>
                  <th>Estado</th>
                  <th className="text-end">Accion rapida</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">
                      Cargando citas...
                    </td>
                  </tr>
                ) : appointments.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">
                      No hay citas para los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  appointments.map((apt) => (
                    <tr key={apt.id}>
                      <td>
                        <div className="fw-bold">{apt.appointmentTime?.slice(0, 5)}</div>
                        <small className="text-muted">{apt.appointmentDate}</small>
                      </td>
                      <td>
                        <div className="fw-semibold">{apt.clientName}</div>
                        <small className="text-muted">
                          <i className="bi bi-telephone me-1"></i>
                          {apt.clientPhone}
                        </small>
                      </td>
                      <td>
                        <div className="fw-semibold">
                          {apt.serviceName} (${Number(apt.servicePrice).toFixed(0)})
                        </div>
                        <small className="text-muted">{apt.branchName}</small>
                      </td>
                      <td>{apt.barberName}</td>
                      <td>
                        <span className={`badge ${STATUS_BADGES[apt.status] || 'text-bg-secondary'}`}>
                          {apt.status}
                        </span>
                      </td>
                      <td className="text-end">
                        {apt.status === 'PENDIENTE' ? (
                          <div className="btn-group btn-group-sm">
                            <button
                              type="button"
                              className="btn btn-success"
                              disabled={updatingId === apt.id}
                              onClick={() => handleChangeStatus(apt.id, 'COMPLETADA')}
                              title="Marcar completada"
                            >
                              <i className="bi bi-check-lg me-1"></i>Completar
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              disabled={updatingId === apt.id}
                              onClick={() => handleChangeStatus(apt.id, 'CANCELADA')}
                              title="Cancelar cita"
                            >
                              <i className="bi bi-x-lg"></i>
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted small">Finalizada</span>
                        )}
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

