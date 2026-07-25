import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, MoreHorizontal, X, Loader2, Video, MapPin, Sparkles, FileText,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { APPOINTMENT_API, authFetch } from '../services/api';
import {
  ApiResponse, SpringPage, BackendAppointment, BackendAppointmentStatus,
  CancellationReason, NotesRequest,
} from '../types';

const statusStyles: Record<BackendAppointmentStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-green-100 text-green-700',
  COMPLETED: 'bg-blue-100 text-blue-700',
  CANCELLED: 'bg-red-100 text-red-700',
  NO_SHOW: 'bg-gray-200 text-gray-600',
  RESCHEDULED: 'bg-purple-100 text-purple-700',
};

const cancellationReasons: CancellationReason[] = [
  'PATIENT_REQUEST', 'DOCTOR_UNAVAILABLE', 'EMERGENCY', 'RESCHEDULED', 'NO_SHOW', 'OTHER',
];

const initials = (name: string) => name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';
const primaryBtn = 'px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50';

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/40" onClick={onClose} />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
        <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
        <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

// ── Cancel modal ─────────────────────────────────────────────────────────
const CancelModal: React.FC<{ appt: BackendAppointment; onClose: () => void; onDone: () => void }> = ({ appt, onClose, onDone }) => {
  const [reason, setReason] = useState<CancellationReason>('PATIENT_REQUEST');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await authFetch(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/cancel`, {
        method: 'POST', body: JSON.stringify({ reason, note: note.trim() || undefined }),
      });
      onDone();
      onClose();
    } catch {
      setError('Failed to cancel appointment. Patients can only cancel within the allowed window.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Cancel Appointment" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Reason</label>
          <select className={inputCls} value={reason} onChange={e => setReason(e.target.value as CancellationReason)}>
            {cancellationReasons.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
          </select>
        </div>
        <div><label className={labelCls}>Note (optional)</label><textarea rows={3} className={inputCls} value={note} onChange={e => setNote(e.target.value)} /></div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Keep Appointment</button>
          <button type="submit" disabled={saving} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-all disabled:opacity-50">
            {saving ? 'Cancelling…' : 'Cancel Appointment'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ── Reschedule modal ─────────────────────────────────────────────────────
const RescheduleModal: React.FC<{ appt: BackendAppointment; onClose: () => void; onDone: () => void }> = ({ appt, onClose, onDone }) => {
  const [newDate, setNewDate] = useState('');
  const [newStartTime, setNewStartTime] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await authFetch(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/reschedule`, {
        method: 'POST', body: JSON.stringify({ newDate, newStartTime, reason: reason.trim() || undefined }),
      });
      onDone();
      onClose();
    } catch {
      setError('Failed to reschedule. The new slot may be unavailable.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Reschedule Appointment" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className={labelCls}>New Date *</label><input type="date" className={inputCls} value={newDate} onChange={e => setNewDate(e.target.value)} required /></div>
        <div><label className={labelCls}>New Start Time *</label><input type="time" className={inputCls} value={newStartTime} onChange={e => setNewStartTime(e.target.value)} required /></div>
        <div><label className={labelCls}>Reason (optional)</label><input className={inputCls} value={reason} onChange={e => setReason(e.target.value)} /></div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Cancel</button>
          <button type="submit" disabled={saving} className={primaryBtn}>{saving ? 'Rescheduling…' : 'Confirm New Time'}</button>
        </div>
      </form>
    </Modal>
  );
};

// ── Notes modal (doctor/admin) ───────────────────────────────────────────
const NotesModal: React.FC<{ appt: BackendAppointment; onClose: () => void; onDone: () => void }> = ({ appt, onClose, onDone }) => {
  const [notes, setNotes] = useState(appt.notes ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [summary, setSummary] = useState(appt.aiSummary ?? '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload: NotesRequest = { notes };
      await authFetch(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/notes`, { method: 'POST', body: JSON.stringify(payload) });
      onDone();
      onClose();
    } catch {
      setError('Failed to save notes.');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateSummary = async () => {
    setGenerating(true);
    try {
      const res: ApiResponse<string> = await authFetch(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/ai/generate-summary`, { method: 'POST' });
      setSummary(res.data);
      onDone();
    } catch {
      setError('Failed to generate AI summary. Save consultation notes first.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Modal title="Consultation Notes" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className={labelCls}>Notes</label><textarea rows={5} className={inputCls} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Clinical notes for this consultation…" /></div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-between items-center pt-2">
          <button type="button" onClick={handleGenerateSummary} disabled={generating} className="flex items-center gap-2 px-3 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all disabled:opacity-50">
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} AI Summary
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Close</button>
            <button type="submit" disabled={saving} className={primaryBtn}>{saving ? 'Saving…' : 'Save Notes'}</button>
          </div>
        </div>
        {summary && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">AI Clinical Summary</p>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{summary}</p>
          </div>
        )}
      </form>
    </Modal>
  );
};

// ── Row action menu ──────────────────────────────────────────────────────
const ActionMenu: React.FC<{
  appt: BackendAppointment;
  role: string | null;
  onCancel: () => void;
  onReschedule: () => void;
  onNotes: () => void;
  onConfirm: () => void;
  onComplete: () => void;
  onNoShow: () => void;
}> = ({ appt, role, onCancel, onReschedule, onNotes, onConfirm, onComplete, onNoShow }) => {
  const [open, setOpen] = useState(false);
  const isDoctorOrAdmin = role === 'doctor' || role === 'admin';
  const isPatient = role === 'patient';
  const active = appt.status === 'PENDING' || appt.status === 'CONFIRMED';

  const items: { label: string; action: () => void; danger?: boolean }[] = [];
  if (isPatient && active) {
    items.push({ label: 'Reschedule', action: onReschedule });
    items.push({ label: 'Cancel', action: onCancel, danger: true });
  }
  if (isDoctorOrAdmin) {
    if (appt.status === 'PENDING') items.push({ label: 'Confirm', action: onConfirm });
    if (appt.status === 'CONFIRMED') {
      items.push({ label: 'Mark Completed', action: onComplete });
      items.push({ label: 'Mark No-Show', action: onNoShow });
    }
    items.push({ label: 'Notes & AI Summary', action: onNotes });
    if (active) items.push({ label: 'Cancel', action: onCancel, danger: true });
  }

  if (items.length === 0) return null;

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
        <MoreHorizontal className="w-4 h-4" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-20">
            {items.map(item => (
              <button key={item.label} onClick={() => { item.action(); setOpen(false); }}
                className={`w-full text-left px-3.5 py-2 text-sm hover:bg-gray-50 transition-colors ${item.danger ? 'text-red-600' : 'text-gray-700'}`}>
                {item.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const Appointments: React.FC = () => {
  const { role } = useAuth();
  const [appointments, setAppointments] = useState<BackendAppointment[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [isFirst, setIsFirst] = useState(true);
  const [isLast, setIsLast] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [cancelTarget, setCancelTarget] = useState<BackendAppointment | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<BackendAppointment | null>(null);
  const [notesTarget, setNotesTarget] = useState<BackendAppointment | null>(null);

  const endpointForRole = () => {
    if (role === 'patient') return `${APPOINTMENT_API}/api/v1/appointments/my-appointments?page=${page}&size=10`;
    if (role === 'doctor') return `${APPOINTMENT_API}/api/v1/appointments/doctor/my-appointments?page=${page}&size=10`;
    return `${APPOINTMENT_API}/api/v1/appointments/admin/all?page=${page}&size=10`;
  };

  const fetchAppointments = async () => {
    setLoading(true);
    setError(false);
    try {
      const res: ApiResponse<SpringPage<BackendAppointment>> = await authFetch(endpointForRole());
      setAppointments(res.data.content);
      setTotalPages(res.data.totalPages);
      setTotalElements(res.data.totalElements);
      setIsFirst(res.data.first);
      setIsLast(res.data.last);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); /* eslint-disable-next-line */ }, [page, role]);

  const doAction = async (endpoint: string, method: string) => {
    try {
      await authFetch(endpoint, { method });
      fetchAppointments();
    } catch {
      alert('Action failed. Please try again.');
    }
  };

  const statusCounts = appointments.reduce<Record<string, number>>((acc, a) => {
    acc[a.status] = (acc[a.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <MainLayout searchPlaceholder="Search appointments...">
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Appointment Management</h1>
            <p className="text-sm text-gray-500 mt-1">
              {role === 'patient' ? 'Your upcoming and past appointments.'
                : role === 'doctor' ? 'Appointments on your schedule.'
                : 'All appointments across the hospital.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/appointments/calendar" className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
              Calendar View
            </Link>
            {(role === 'patient' || role === 'admin') && (
              <Link to="/appointments/book" className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all">
                <Plus className="w-4 h-4" /> Book Appointment
              </Link>
            )}
          </div>
        </div>

        {/* Status summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'RESCHEDULED'] as BackendAppointmentStatus[]).map(s => (
            <div key={s} className="bg-white rounded-xl border border-gray-100 p-3 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{s.replace('_', ' ')}</p>
              <p className="text-lg font-bold text-gray-900">{statusCounts[s] ?? 0}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
          {loading && <div className="flex items-center justify-center py-16"><Loader2 className="w-6 h-6 text-gray-400 animate-spin" /></div>}
          {error && !loading && (
            <div className="py-16 flex flex-col items-center text-center">
              <p className="text-sm text-red-500 font-medium">Failed to load appointments.</p>
              <p className="text-xs text-gray-400 mt-1">Check that the Appointment Service is running on port 8086.</p>
            </div>
          )}

          {!loading && !error && appointments.length === 0 && (
            <div className="py-16 flex flex-col items-center text-center">
              <p className="font-semibold text-gray-700">No appointments to show</p>
              {role === 'patient' && <p className="text-sm text-gray-400 mt-1">Book your first appointment to get started.</p>}
            </div>
          )}

          {!loading && !error && appointments.length > 0 && (
            <>
              <div className="hidden md:grid grid-cols-6 gap-3 pb-3 border-b border-gray-100">
                {['DATE & TIME', 'PATIENT', 'DOCTOR', 'TYPE', 'STATUS', 'ACTION'].map(h => (
                  <p key={h} className="text-[10px] font-bold text-gray-400 uppercase">{h}</p>
                ))}
              </div>

              <div className="hidden md:block divide-y divide-gray-50">
                {appointments.map(appt => (
                  <div key={appt.id} className={`grid grid-cols-6 gap-3 py-4 items-start ${appt.status === 'CANCELLED' ? 'opacity-60' : ''}`}>
                    <div>
                      <Link to={`/appointments/${appt.id}`} className="text-sm font-bold text-gray-900 hover:underline">{appt.appointmentDate}</Link>
                      <p className="text-xs text-gray-400">{appt.startTime.slice(0, 5)} – {appt.endTime.slice(0, 5)}</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-white">{initials(appt.patientName)}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{appt.patientName}</p>
                        <p className="text-xs text-gray-400 truncate">{appt.reason}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-700">{appt.doctorName}</p>
                      <p className="text-xs text-gray-400">{appt.doctorSpecialty}</p>
                    </div>
                    <div>
                      <span className="flex items-center gap-1 text-xs text-gray-600">
                        {appt.type === 'TELEMEDICINE' ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                        {appt.type === 'TELEMEDICINE' ? 'Telemedicine' : 'In Person'}
                      </span>
                      {appt.notes && <span className="flex items-center gap-1 text-[10px] text-gray-400 mt-1"><FileText className="w-3 h-3" /> Notes added</span>}
                    </div>
                    <div><span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusStyles[appt.status]}`}>{appt.status.replace('_', ' ')}</span></div>
                    <div>
                      <ActionMenu
                        appt={appt} role={role}
                        onCancel={() => setCancelTarget(appt)}
                        onReschedule={() => setRescheduleTarget(appt)}
                        onNotes={() => setNotesTarget(appt)}
                        onConfirm={() => doAction(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/confirm`, 'PATCH')}
                        onComplete={() => doAction(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/complete`, 'PATCH')}
                        onNoShow={() => doAction(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/no-show`, 'PATCH')}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Mobile cards */}
              <div className="md:hidden space-y-3">
                {appointments.map(appt => (
                  <div key={appt.id} className={`rounded-xl border border-gray-100 p-4 ${appt.status === 'CANCELLED' ? 'opacity-60' : ''}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-white">{initials(appt.patientName)}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{appt.patientName}</p>
                          <p className="text-xs text-gray-400">{appt.doctorName}</p>
                        </div>
                      </div>
                      <ActionMenu
                        appt={appt} role={role}
                        onCancel={() => setCancelTarget(appt)}
                        onReschedule={() => setRescheduleTarget(appt)}
                        onNotes={() => setNotesTarget(appt)}
                        onConfirm={() => doAction(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/confirm`, 'PATCH')}
                        onComplete={() => doAction(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/complete`, 'PATCH')}
                        onNoShow={() => doAction(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/no-show`, 'PATCH')}
                      />
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <Link to={`/appointments/${appt.id}`} className="text-sm font-bold text-gray-900 hover:underline">{appt.appointmentDate}</Link>
                        <p className="text-xs text-gray-400">{appt.startTime.slice(0, 5)} – {appt.endTime.slice(0, 5)}</p>
                      </div>
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusStyles[appt.status]}`}>{appt.status.replace('_', ' ')}</span>
                    </div>
                    <div className="pt-2 border-t border-gray-50">
                      <p className="text-sm text-gray-700">{appt.reason}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-2">
                <p className="text-sm text-gray-500">Page {page + 1} of {totalPages} · {totalElements} total</p>
                <div className="flex gap-2">
                  <button disabled={isFirst} onClick={() => setPage(p => Math.max(0, p - 1))} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">Prev</button>
                  <button disabled={isLast} onClick={() => setPage(p => p + 1)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition-colors">Next</button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {cancelTarget && <CancelModal appt={cancelTarget} onClose={() => setCancelTarget(null)} onDone={fetchAppointments} />}
      {rescheduleTarget && <RescheduleModal appt={rescheduleTarget} onClose={() => setRescheduleTarget(null)} onDone={fetchAppointments} />}
      {notesTarget && <NotesModal appt={notesTarget} onClose={() => setNotesTarget(null)} onDone={fetchAppointments} />}
    </MainLayout>
  );
};

export default Appointments;
