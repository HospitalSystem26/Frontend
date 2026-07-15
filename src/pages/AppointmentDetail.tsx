import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Loader2, Video, MapPin, Sparkles, ExternalLink } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { APPOINTMENT_API, authFetch } from '../services/api';
import { ApiResponse, BackendAppointment, BackendAppointmentStatus } from '../types';

const statusStyles: Record<BackendAppointmentStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-green-100 text-green-700',
  COMPLETED: 'bg-blue-100 text-blue-700',
  CANCELLED: 'bg-red-100 text-red-700',
  NO_SHOW: 'bg-gray-200 text-gray-600',
  RESCHEDULED: 'bg-purple-100 text-purple-700',
};

const primaryBtn = 'px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50';
const outlineBtn = 'px-4 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all disabled:opacity-50';

const AppointmentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role } = useAuth();

  const [appt, setAppt] = useState<BackendAppointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [acting, setActing] = useState(false);
  const [summarizing, setSummarizing] = useState(false);

  const fetchAppt = async () => {
    if (!id) return;
    setLoading(true);
    setError(false);
    try {
      const res: ApiResponse<BackendAppointment> = await authFetch(`${APPOINTMENT_API}/api/v1/appointments/${id}`);
      setAppt(res.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppt(); /* eslint-disable-next-line */ }, [id]);

  const doAction = async (endpoint: string, method: string) => {
    setActing(true);
    try {
      await authFetch(endpoint, { method });
      fetchAppt();
    } catch {
      alert('Action failed. Please try again.');
    } finally {
      setActing(false);
    }
  };

  const handleSummary = async () => {
    if (!id) return;
    setSummarizing(true);
    try {
      await authFetch(`${APPOINTMENT_API}/api/v1/appointments/${id}/ai/generate-summary`, { method: 'POST' });
      fetchAppt();
    } catch {
      alert('Failed to generate AI summary. Add consultation notes first.');
    } finally {
      setSummarizing(false);
    }
  };

  const isDoctorOrAdmin = role === 'doctor' || role === 'admin';

  return (
    <MainLayout searchPlaceholder="Search...">
      <div className="p-4 sm:p-6 max-w-2xl mx-auto">
        <button onClick={() => navigate('/appointments')} className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Appointments
        </button>

        {loading && <div className="flex items-center justify-center py-24"><Loader2 className="w-6 h-6 text-gray-400 animate-spin" /></div>}
        {error && !loading && (
          <div className="bg-white rounded-xl border border-gray-100 py-16 flex flex-col items-center text-center px-6">
            <p className="text-sm text-red-500 font-medium">Failed to load this appointment.</p>
            <p className="text-xs text-gray-400 mt-1">Check that the Appointment Service is running on port 8084.</p>
          </div>
        )}

        {appt && (
          <>
            <div className="bg-white rounded-xl border border-gray-100 p-5 sm:p-6 mb-5">
              <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
                <div>
                  <h1 className="text-xl font-bold text-gray-900">{appt.appointmentDate} · {appt.startTime.slice(0, 5)}–{appt.endTime.slice(0, 5)}</h1>
                  <p className="text-sm text-gray-500 mt-0.5">{appt.patientName} with {appt.doctorName} ({appt.doctorSpecialty})</p>
                </div>
                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[appt.status]}`}>{appt.status.replace('_', ' ')}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm border-t border-gray-100 pt-4">
                <div><p className="text-xs text-gray-400 mb-0.5">Type</p><p className="flex items-center gap-1.5 text-gray-800">{appt.type === 'TELEMEDICINE' ? <Video className="w-4 h-4" /> : <MapPin className="w-4 h-4" />} {appt.type === 'TELEMEDICINE' ? 'Telemedicine' : 'In Person'}</p></div>
                <div><p className="text-xs text-gray-400 mb-0.5">Consultation Fee</p><p className="text-gray-800">{appt.consultationFee != null ? `₦${appt.consultationFee.toLocaleString()}` : '—'}</p></div>
                <div className="sm:col-span-2"><p className="text-xs text-gray-400 mb-0.5">Reason for Visit</p><p className="text-gray-800">{appt.reason}</p></div>
                {appt.meetingLink && (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-400 mb-0.5">Meeting Link</p>
                    <a href={appt.meetingLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-teal-600 hover:underline break-all">
                      {appt.meetingLink} <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                    </a>
                  </div>
                )}
                {appt.notes && <div className="sm:col-span-2"><p className="text-xs text-gray-400 mb-0.5">Consultation Notes</p><p className="text-gray-800 whitespace-pre-wrap">{appt.notes}</p></div>}
                {appt.cancellationReason && (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-400 mb-0.5">Cancellation</p>
                    <p className="text-gray-800">{appt.cancellationReason.replace('_', ' ')}{appt.cancellationNote ? ` — ${appt.cancellationNote}` : ''}</p>
                  </div>
                )}
              </div>
            </div>

            {appt.aiSummary && (
              <div className="bg-white rounded-xl border border-gray-100 p-5 mb-5">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> AI Clinical Summary</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{appt.aiSummary}</p>
              </div>
            )}

            {isDoctorOrAdmin && (
              <div className="bg-white rounded-xl border border-gray-100 p-5 flex flex-wrap gap-3">
                {appt.status === 'PENDING' && (
                  <button disabled={acting} onClick={() => doAction(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/confirm`, 'PATCH')} className={primaryBtn}>Confirm</button>
                )}
                {appt.status === 'CONFIRMED' && (
                  <>
                    <button disabled={acting} onClick={() => doAction(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/complete`, 'PATCH')} className={primaryBtn}>Mark Completed</button>
                    <button disabled={acting} onClick={() => doAction(`${APPOINTMENT_API}/api/v1/appointments/${appt.id}/no-show`, 'PATCH')} className={outlineBtn}>Mark No-Show</button>
                  </>
                )}
                <button disabled={summarizing} onClick={handleSummary} className={`${outlineBtn} flex items-center gap-2`}>
                  {summarizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Generate AI Summary
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default AppointmentDetail;
