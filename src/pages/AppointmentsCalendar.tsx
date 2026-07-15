import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2, Video, MapPin } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { APPOINTMENT_API, authFetch } from '../services/api';
import { ApiResponse, SpringPage, BackendAppointment, BackendAppointmentStatus } from '../types';

const statusColor: Record<BackendAppointmentStatus, string> = {
  PENDING: 'bg-purple-400',
  CONFIRMED: 'bg-green-500',
  COMPLETED: 'bg-teal-500',
  CANCELLED: 'bg-red-400',
  NO_SHOW: 'bg-gray-400',
  RESCHEDULED: 'bg-blue-500',
};

const statusLegend: { color: string; label: string }[] = [
  { color: 'bg-green-500', label: 'Confirmed' },
  { color: 'bg-purple-400', label: 'Pending' },
  { color: 'bg-teal-500', label: 'Completed' },
  { color: 'bg-blue-500', label: 'Rescheduled' },
  { color: 'bg-red-400', label: 'Cancelled' },
  { color: 'bg-gray-400', label: 'No-Show' },
];

/** Monday-start week containing `d`. */
const startOfWeek = (d: Date) => {
  const date = new Date(d);
  const day = date.getDay(); // 0=Sun..6=Sat
  const diff = (day === 0 ? -6 : 1) - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
};

const fmtISO = (d: Date) => d.toISOString().slice(0, 10);
const dayLabels = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

const AppointmentsCalendar: React.FC = () => {
  const { role } = useAuth();
  const [anchor, setAnchor] = useState(() => new Date());
  const [appointments, setAppointments] = useState<BackendAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const weekStart = useMemo(() => startOfWeek(anchor), [anchor]);
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  }), [weekStart]);

  const endpointForRole = () => {
    if (role === 'patient') return `${APPOINTMENT_API}/api/v1/appointments/my-appointments?page=0&size=100`;
    if (role === 'doctor') return `${APPOINTMENT_API}/api/v1/appointments/doctor/my-appointments?page=0&size=100`;
    return `${APPOINTMENT_API}/api/v1/appointments/admin/all?page=0&size=200`;
  };

  const fetchAppointments = async () => {
    setLoading(true);
    setError(false);
    try {
      const res: ApiResponse<SpringPage<BackendAppointment>> = await authFetch(endpointForRole());
      setAppointments(res.data.content);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAppointments(); /* eslint-disable-next-line */ }, [role]);

  const todayISO = fmtISO(new Date());

  const onCallToday = useMemo(() => {
    const map = new Map<string, { name: string; specialty: string; count: number }>();
    appointments
      .filter(a => a.appointmentDate === todayISO && a.status !== 'CANCELLED')
      .forEach(a => {
        const existing = map.get(a.doctorId);
        if (existing) existing.count += 1;
        else map.set(a.doctorId, { name: a.doctorName, specialty: a.doctorSpecialty, count: 1 });
      });
    return Array.from(map.values());
  }, [appointments, todayISO]);

  return (
    <MainLayout searchPlaceholder="Search appointments, patients...">
      <div className="flex flex-col lg:flex-row h-full">
        <div className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-gray-100 flex flex-col p-4 sm:p-5 flex-shrink-0 lg:overflow-y-auto">
          <div className="mb-6">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">Status Legend</p>
            <div className="flex flex-wrap lg:flex-col gap-x-4 gap-y-2">
              {statusLegend.map(({ color, label }) => (
                <div key={label} className="flex items-center gap-2.5">
                  <span className={`w-3 h-3 rounded-full flex-shrink-0 ${color}`}></span>
                  <span className="text-sm text-gray-700 whitespace-nowrap">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">On Duty Today</p>
              <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded-full">{onCallToday.length}</span>
            </div>
            <div className="space-y-3">
              {onCallToday.length === 0 && <p className="text-xs text-gray-400">No appointments scheduled today.</p>}
              {onCallToday.map((doc, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-white">{doc.name.split(' ').map(p => p[0]).slice(0, 2).join('')}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{doc.name}</p>
                    <p className="text-xs text-gray-400">{doc.specialty} • {doc.count} appt{doc.count !== 1 ? 's' : ''}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              {weekStart.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <button onClick={() => setAnchor(d => { const n = new Date(d); n.setDate(n.getDate() - 7); return n; })} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"><ChevronLeft className="w-4 h-4 text-gray-500" /></button>
              <button onClick={() => setAnchor(new Date())} className="px-3 sm:px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">TODAY</button>
              <button onClick={() => setAnchor(d => { const n = new Date(d); n.setDate(n.getDate() + 7); return n; })} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"><ChevronRight className="w-4 h-4 text-gray-500" /></button>
            </div>
          </div>

          {loading && <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 text-gray-400 animate-spin" /></div>}
          {error && !loading && (
            <div className="bg-white rounded-xl border border-gray-100 py-16 flex flex-col items-center text-center px-6">
              <p className="text-sm text-red-500 font-medium">Failed to load appointments.</p>
              <p className="text-xs text-gray-400 mt-1">Check that the Appointment Service is running on port 8084.</p>
            </div>
          )}

          {!loading && !error && (
            <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
              <div className="min-w-[900px] grid grid-cols-7">
                {weekDays.map((d, i) => {
                  const iso = fmtISO(d);
                  const isToday = iso === todayISO;
                  const dayAppts = appointments
                    .filter(a => a.appointmentDate === iso)
                    .sort((a, b) => a.startTime.localeCompare(b.startTime));
                  return (
                    <div key={iso} className="border-l border-gray-100 first:border-l-0 flex flex-col min-h-[420px]">
                      <div className={`p-3 text-center border-b border-gray-100 ${isToday ? 'bg-[#010211]' : ''}`}>
                        <p className={`text-[10px] font-bold uppercase ${isToday ? 'text-[#6FFBBE]' : 'text-gray-400'}`}>{dayLabels[i]}</p>
                        <p className={`text-lg font-bold ${isToday ? 'text-white' : 'text-gray-700'}`}>{d.getDate()}</p>
                      </div>
                      <div className="p-2 space-y-2 flex-1 overflow-y-auto">
                        {dayAppts.length === 0 && <p className="text-[11px] text-gray-300 text-center pt-4">No appointments</p>}
                        {dayAppts.map(appt => (
                          <div key={appt.id} className={`${statusColor[appt.status]} rounded-lg p-2 text-white`}>
                            <p className="text-xs font-bold leading-tight truncate">{role === 'doctor' || role === 'admin' ? appt.patientName : appt.doctorName}</p>
                            <p className="text-[10px] opacity-80 mt-0.5 truncate">{appt.reason}</p>
                            <p className="text-[10px] opacity-90 mt-1 flex items-center gap-1">
                              {appt.type === 'TELEMEDICINE' ? <Video className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                              {appt.startTime.slice(0, 5)}–{appt.endTime.slice(0, 5)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default AppointmentsCalendar;
