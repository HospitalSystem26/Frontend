import React, { useState, useEffect } from 'react';
import { Download, Plus, ChevronRight, MoreHorizontal, FileText, ChevronDown, Check, Loader2 } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import StatusBadge from '../components/common/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { APPOINTMENT_API, authFetch } from '../services/api';
import { ApiResponse, SpringPage, BackendAppointment } from '../types';

/** Map backend appointment status to a display-friendly status for StatusBadge */
const mapStatus = (status: string): string => {
  switch (status) {
    case 'CONFIRMED': return 'Checked In';
    case 'PENDING': return 'Waiting';
    case 'CANCELLED': return 'Cancelled';
    case 'COMPLETED': return 'Checked In';
    case 'NO_SHOW': return 'Priority';
    default: return 'Waiting';
  }
};

/** Format "09:00:00" → "09:00 AM" */
const formatTime = (time: string): string => {
  const [h, m] = time.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
};

interface ScheduleItem {
  time: string;
  patientName: string;
  type: string;
  room: string;
  status: 'Checked In' | 'Waiting' | 'Priority';
}

const pendingConsultations = [
  { patient: 'Liam Taylor', type: 'Post-Surgical Review', status: 'In Progress' as const, urgency: 'High' as const },
  { patient: 'Sophia Chen', type: 'Initial Evaluation', status: 'Queued' as const, urgency: 'Medium' as const },
  { patient: 'Marcus Thorne', type: 'Lab Results Briefing', status: 'Ready' as const, urgency: 'Low' as const },
];

const urgencyOptions = ['All', 'High', 'Medium', 'Low'] as const;
type Urgency = typeof urgencyOptions[number];

const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [scheduleView, setScheduleView] = useState<'List View' | 'Timeline'>('List View');
  const [urgencyFilter, setUrgencyFilter] = useState<Urgency>('All');
  const [urgencyMenuOpen, setUrgencyMenuOpen] = useState(false);

  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [assignedPatients, setAssignedPatients] = useState<{ name: string; id: string }[]>([]);
  const [scheduleLoading, setScheduleLoading] = useState(true);
  const [scheduleError, setScheduleError] = useState(false);
  const [totalAppointments, setTotalAppointments] = useState(0);

  useEffect(() => {
    const fetchSchedule = async () => {
      setScheduleLoading(true);
      setScheduleError(false);
      try {
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        const res: ApiResponse<SpringPage<BackendAppointment>> = await authFetch(
          `${APPOINTMENT_API}/api/v1/appointments?date=${today}&page=0&size=20`
        );
        const appointments = res.data.content;
        setTotalAppointments(res.data.totalElements);

        const mapped: ScheduleItem[] = appointments.map(a => ({
          time: formatTime(a.startTime),
          patientName: a.patientName,
          type: `${a.reason || a.doctorSpecialty} ${a.type === 'TELEMEDICINE' ? '(Tele)' : ''}`.trim(),
          room: '',
          status: mapStatus(a.status) as ScheduleItem['status'],
        }));
        setSchedule(mapped);

        // Build unique assigned patients from today's appointments
        const seen = new Set<string>();
        const patients: { name: string; id: string }[] = [];
        appointments.forEach(a => {
          if (!seen.has(a.patientId)) {
            seen.add(a.patientId);
            patients.push({ name: a.patientName, id: `#${a.patientId.split('-')[0]}` });
          }
        });
        setAssignedPatients(patients);
      } catch {
        setScheduleError(true);
      } finally {
        setScheduleLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  const filteredConsultations = pendingConsultations.filter(
    c => urgencyFilter === 'All' || c.urgency === urgencyFilter
  );

  const timelineDotColor = (status: string) =>
    status === 'Checked In' ? 'bg-green-500' : status === 'Waiting' ? 'bg-purple-500' : 'bg-red-500';

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  })();

  const displayName = user?.name
    ? (user.name.toLowerCase().startsWith('dr') ? user.name : `Dr. ${user.name}`)
    : 'Doctor';

  return (
    <MainLayout searchPlaceholder="Search patients, records, or labs..." darkSidebar>
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{greeting}, {displayName}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {scheduleLoading ? 'Loading your schedule…' : `You have ${totalAppointments} appointment${totalAppointments !== 1 ? 's' : ''} today.`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all">
              <Download className="w-4 h-4" /> <span className="hidden xs:inline">Daily Report</span><span className="xs:hidden">Report</span>
            </button>
            <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-all">
              <Plus className="w-4 h-4" /> <span className="hidden xs:inline">New Consultation</span><span className="xs:hidden">New</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-5">
            {/* Daily Schedule */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-900 text-lg">Daily Schedule</h3>
                <div className="flex gap-1">
                  {(['List View', 'Timeline'] as const).map(v => (
                    <button
                      key={v}
                      onClick={() => setScheduleView(v)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        scheduleView === v ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {scheduleLoading && (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
                </div>
              )}

              {scheduleError && !scheduleLoading && (
                <div className="py-12 flex flex-col items-center text-center">
                  <p className="text-sm text-red-500 font-medium">Failed to load schedule.</p>
                  <p className="text-xs text-gray-400 mt-1">Ensure Appointment Service is running on port 8086.</p>
                </div>
              )}

              {!scheduleLoading && !scheduleError && schedule.length === 0 && (
                <div className="py-12 flex flex-col items-center text-center">
                  <p className="font-semibold text-gray-700">No appointments today</p>
                  <p className="text-xs text-gray-400 mt-1">Enjoy your free day!</p>
                </div>
              )}

              {!scheduleLoading && !scheduleError && schedule.length > 0 && scheduleView === 'List View' && (
                <div className="space-y-3">
                  {schedule.map((appt, i) => (
                    <div key={i} className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl border border-gray-100 hover:border-gray-200 transition-all">
                      <span className="text-sm font-semibold text-gray-500 w-16 sm:w-20 flex-shrink-0">{appt.time}</span>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        appt.status === 'Checked In' ? 'bg-green-100' :
                        appt.status === 'Waiting' ? 'bg-purple-100' : 'bg-red-100'
                      }`}>
                        {appt.status === 'Priority' ? (
                          <span className="text-red-500 font-bold text-lg">*</span>
                        ) : (
                          <FileText className={`w-5 h-5 ${appt.status === 'Waiting' ? 'text-purple-500' : 'text-green-500'}`} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{appt.patientName}</p>
                        <p className="text-xs text-gray-500 truncate">{appt.type}{appt.room ? ` • ${appt.room}` : ''}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="hidden sm:block"><StatusBadge status={appt.status} /></span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!scheduleLoading && !scheduleError && schedule.length > 0 && scheduleView === 'Timeline' && (
                <div className="relative pl-6">
                  <div className="absolute left-[7px] top-1 bottom-1 w-px bg-gray-200" />
                  {schedule.map((appt, i) => (
                    <div key={i} className="relative pb-6 last:pb-0">
                      <span className={`absolute -left-6 top-1 w-3 h-3 rounded-full border-2 border-white ring-1 ring-gray-200 ${timelineDotColor(appt.status)}`} />
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold text-gray-500">{appt.time}</span>
                        <StatusBadge status={appt.status} dot />
                      </div>
                      <p className="font-semibold text-gray-900 text-sm">{appt.patientName}</p>
                      <p className="text-xs text-gray-500">{appt.type}{appt.room ? ` • ${appt.room}` : ''}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Medical Updates + Pending Consultations */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Medical Updates */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900">Medical Updates</h3>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-4">
                  <div className="border-l-4 border-blue-500 pl-3">
                    <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider mb-0.5">Research Alert</p>
                    <p className="text-sm font-semibold text-gray-900">New Protocol for Myocardial Infarction</p>
                    <p className="text-xs text-gray-500 mt-1">Review the updated triage flow for emergency cardiac admissions effective Monday.</p>
                    <p className="text-xs text-gray-400 mt-2">2 hours ago</p>
                  </div>
                  <div className="border-l-4 border-yellow-500 pl-3">
                    <p className="text-[10px] font-bold text-yellow-600 uppercase tracking-wider mb-0.5">Hospital Notice</p>
                    <p className="text-sm font-semibold text-gray-900">Surgical Wing Maintenance</p>
                    <p className="text-xs text-gray-500 mt-1">Theater B will be unavailable between 02:00 AM and 05:00 AM for sterilization cycles.</p>
                    <p className="text-xs text-gray-400 mt-2">5 hours ago</p>
                  </div>
                </div>
              </div>

              {/* Pending Consultations */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900">Pending Consultations</h3>

                  {/* Working urgency filter dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setUrgencyMenuOpen(o => !o)}
                      className="flex items-center gap-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 transition-colors"
                    >
                      {urgencyFilter === 'All' ? 'Filter by Urgency' : urgencyFilter}
                      <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${urgencyMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {urgencyMenuOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setUrgencyMenuOpen(false)} />
                        <div className="absolute right-0 top-full mt-1.5 w-36 bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-20">
                          {urgencyOptions.map(opt => (
                            <button
                              key={opt}
                              onClick={() => {
                                setUrgencyFilter(opt);
                                setUrgencyMenuOpen(false);
                              }}
                              className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                              {opt}
                              {urgencyFilter === opt && <Check className="w-3.5 h-3.5 text-[#010211]" />}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Desktop/tablet mini-table */}
                <div className="hidden sm:block space-y-1">
                  <div className="grid grid-cols-4 gap-2 pb-2 border-b border-gray-100">
                    {['PATIENT', 'CONSULTATION TYPE', 'STATUS', 'ACTION'].map(h => (
                      <p key={h} className="text-[10px] font-bold text-gray-400 uppercase">{h}</p>
                    ))}
                  </div>
                  {filteredConsultations.length === 0 ? (
                    <p className="text-xs text-gray-400 py-4 text-center">No consultations match this filter.</p>
                  ) : (
                    filteredConsultations.map((c, i) => (
                      <div key={i} className="grid grid-cols-4 gap-2 py-3 border-b border-gray-50 items-center">
                        <p className="text-sm font-semibold text-gray-800 truncate">{c.patient}</p>
                        <p className="text-xs text-gray-500 truncate">{c.type}</p>
                        <StatusBadge status={c.status} dot />
                        <button className="w-full py-1.5 rounded-lg text-xs font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all">
                          Review
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Mobile stacked cards */}
                <div className="sm:hidden space-y-2">
                  {filteredConsultations.length === 0 ? (
                    <p className="text-xs text-gray-400 py-4 text-center">No consultations match this filter.</p>
                  ) : (
                    filteredConsultations.map((c, i) => (
                      <div key={i} className="rounded-lg border border-gray-100 p-3">
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="text-sm font-semibold text-gray-800">{c.patient}</p>
                          <StatusBadge status={c.status} dot />
                        </div>
                        <p className="text-xs text-gray-500 mb-2">{c.type}</p>
                        <button className="w-full py-1.5 rounded-lg text-xs font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all">
                          Review
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Assigned Patients (from today's appointments) */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Today's Patients</h3>
                <button className="text-xs font-semibold text-[#010211] hover:underline">View All</button>
              </div>
              {scheduleLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                </div>
              ) : assignedPatients.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">No patients scheduled today.</p>
              ) : (
                <div className="space-y-3">
                  {assignedPatients.slice(0, 6).map((p, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        <span className="text-sm font-bold text-blue-700">{p.name.charAt(0)}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{p.name}</p>
                        <p className="text-xs text-gray-400">ID: {p.id}</p>
                      </div>
                      <button className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0">
                        <FileText className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pending Requests */}
            <div className="bg-gray-900 rounded-xl p-4 sm:p-5 text-white">
              <h3 className="font-bold mb-4">Pending Requests</h3>
              <div className="space-y-3 mb-4">
                {[
                  { label: 'Blood Panel: #MS-4421', sub: 'Awaiting Lab Tech approval', icon: '🧪' },
                  { label: 'Chest X-Ray: #MS-8812', sub: 'Images uploaded - Review needed', icon: '🩻' },
                ].map((r, i) => (
                  <div key={i} className="bg-gray-800 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base">{r.icon}</span>
                      <p className="text-sm font-semibold">{r.label}</p>
                    </div>
                    <p className="text-xs text-gray-400">{r.sub}</p>
                  </div>
                ))}
              </div>
              <button className="w-full py-2.5 bg-[#010211] rounded-lg text-sm font-semibold hover:bg-blue-800 transition-all">
                Review All (4)
              </button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default DoctorDashboard;