import React, { useEffect, useState } from 'react';
import { Calendar, Plus, ChevronLeft, ChevronRight, MoreHorizontal, Filter, X, Loader2, AlertCircle } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import StatusBadge from '../components/common/StatusBadge';
import { getAllAppointments, AppointmentResponse } from '../api/appointments';

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const calendarDays = [
  [25, 26, 27, 28, 29, 30, 1],
  [2, 3, 4, 5, 6, 7, 8],
  [9, 10, 11, 12, 13, 14, 15],
];

// AppointmentStatus enum values come back SCREAMING_SNAKE_CASE (e.g. "NO_SHOW").
// StatusBadge/mock data expect Title Case ("No Show"), so normalize here.
const normalizeStatus = (status: string) =>
  status
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const getInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('');

const formatDuration = (start: string, end: string) => {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const minutes = (eh * 60 + em) - (sh * 60 + sm);
  return `${minutes} min`;
};

const formatTime = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
};

const Appointments: React.FC = () => {
  const [view, setView] = useState<'List View' | 'Schedule' | 'Timeline'>('List View');
  const [activeFilters] = useState(['Dr. Sarah Jenkins', 'Status: Confirmed']);

  const [appointments, setAppointments] = useState<AppointmentResponse[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const pageSize = 4;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getAllAppointments(page, pageSize);
        if (!cancelled) {
          setAppointments(result.content);
          setTotalElements(result.totalElements);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load appointments');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [page]);

  const totalPages = Math.max(1, Math.ceil(totalElements / pageSize));

  return (
    <MainLayout searchPlaceholder="Search appointments...">
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Appointment Management</h1>
            <p className="text-sm text-gray-500 mt-1">Manage schedules, bookings, and patient flow across departments.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
              All Departments <ChevronRight className="w-4 h-4 rotate-90 text-gray-400" />
            </button>
            <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e] transition-all">
              <Plus className="w-4 h-4" /> Book Appointment
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Left column */}
          <div className="space-y-5">
            {/* Today's Volume */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Today's Volume</h3>
                <Calendar className="w-5 h-5 text-gray-400" />
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">Total Booked</p>
                  <div className="flex items-end gap-1.5">
                    <p className="text-2xl font-bold text-gray-900">{totalElements}</p>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">Checked In</p>
                  <div className="flex items-end gap-1.5">
                    <p className="text-2xl font-bold text-gray-900">
                      {appointments.filter(a => a.status === 'CONFIRMED').length}
                    </p>
                    <span className="text-xs text-gray-400 mb-1">/ {appointments.length} shown</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  { color: 'bg-yellow-400', label: 'Pending Confirmation', count: appointments.filter(a => a.status === 'PENDING').length },
                  { color: 'bg-red-400', label: 'Cancelled / No Show', count: appointments.filter(a => a.status === 'CANCELLED' || a.status === 'NO_SHOW').length },
                  { color: 'bg-blue-400', label: 'Walk-ins', count: appointments.filter(a => a.type === 'WALK_IN').length },
                ].map(({ color, label, count }) => (
                  <div key={label} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${color}`}></span>
                      <span className="text-gray-600">{label}</span>
                    </div>
                    <span className="font-semibold text-gray-700">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mini Calendar */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">October 2023</h3>
                <div className="flex gap-1">
                  <button className="p-1 hover:bg-gray-100 rounded transition-colors"><ChevronLeft className="w-4 h-4 text-gray-500" /></button>
                  <button className="p-1 hover:bg-gray-100 rounded transition-colors"><ChevronRight className="w-4 h-4 text-gray-500" /></button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-0 text-center">
                {DAYS.map(d => (
                  <div key={d} className="text-[10px] font-bold text-gray-400 pb-2">{d}</div>
                ))}
                {calendarDays.flat().map((day, i) => (
                  <button
                    key={i}
                    className={`relative w-8 h-8 mx-auto rounded-full text-sm flex items-center justify-center transition-all ${
                      day === 6 ? 'bg-[#010211] text-white font-bold' :
                      day <= 1 && i < 5 ? 'text-gray-300' :
                      'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {day}
                    {day === 9 && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-yellow-400 rounded-full" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right column - Appointments list */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
              {/* View toggles */}
              <div className="flex items-center justify-between mb-4 overflow-x-auto scrollbar-hide">
                <div className="flex gap-1">
                  {(['List View', 'Schedule', 'Timeline'] as const).map(v => (
                    <button
                      key={v}
                      onClick={() => setView(v)}
                      className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                        view === v ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Filters */}
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Filter className="w-3.5 h-3.5" /> Filters:
                </div>
                {activeFilters.map(f => (
                  <span key={f} className="flex items-center gap-1.5 px-3 py-1 bg-[#010211]/10 text-[#010211] rounded-full text-xs font-medium">
                    {f} <X className="w-3 h-3 cursor-pointer" />
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Upcoming Appointments</h3>
                <button className="text-xs font-semibold text-[#010211] hover:underline">View All</button>
              </div>

              {/* Loading state */}
              {loading && (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  <Loader2 className="w-6 h-6 animate-spin mb-2" />
                  <p className="text-sm">Loading appointments…</p>
                </div>
              )}

              {/* Error state */}
              {!loading && error && (
                <div className="flex flex-col items-center justify-center py-16 text-center px-4">
                  <AlertCircle className="w-8 h-8 text-red-400 mb-2" />
                  <p className="text-sm font-semibold text-gray-700">Couldn't load appointments</p>
                  <p className="text-xs text-gray-400 mt-1">{error}</p>
                </div>
              )}

              {/* Empty state */}
              {!loading && !error && appointments.length === 0 && (
                <p className="text-sm text-gray-400 py-16 text-center">No appointments found.</p>
              )}

              {!loading && !error && appointments.length > 0 && (
                <>
                  {/* Table header — desktop/tablet only */}
                  <div className="hidden md:grid grid-cols-5 gap-3 pb-3 border-b border-gray-100">
                    {['TIME', 'PATIENT DETAILS', 'DOCTOR & DEPT', 'STATUS', 'ACTION'].map(h => (
                      <p key={h} className="text-[10px] font-bold text-gray-400 uppercase">{h}</p>
                    ))}
                  </div>

                  {/* Rows — desktop/tablet */}
                  <div className="hidden md:block divide-y divide-gray-50">
                    {appointments.map((appt) => {
                      const status = normalizeStatus(appt.status);
                      return (
                        <div key={appt.id} className={`grid grid-cols-5 gap-3 py-4 items-start ${status === 'Cancelled' ? 'opacity-60' : ''}`}>
                          <div>
                            <p className={`text-sm font-bold ${status === 'Cancelled' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                              {formatTime(appt.startTime)}
                            </p>
                            <p className="text-xs text-gray-400">{formatDuration(appt.startTime, appt.endTime)}</p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-bold text-white">{getInitials(appt.patientName)}</span>
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-900">{appt.patientName}</p>
                              <p className="text-xs text-gray-400">{appt.patientEmail}</p>
                              <p className="text-xs text-gray-400">ID: {appt.patientId.slice(0, 8)}</p>
                            </div>
                          </div>
                          <div>
                            <p className="text-sm text-gray-700">{appt.doctorName}</p>
                            <p className="text-xs text-gray-400">{appt.doctorSpecialty}</p>
                            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{normalizeStatus(appt.type)}</span>
                          </div>
                          <div><StatusBadge status={status} dot /></div>
                          <div>
                            <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Rows — mobile stacked cards */}
                  <div className="md:hidden space-y-3">
                    {appointments.map((appt) => {
                      const status = normalizeStatus(appt.status);
                      return (
                        <div key={appt.id} className={`rounded-xl border border-gray-100 p-4 ${status === 'Cancelled' ? 'opacity-60' : ''}`}>
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center flex-shrink-0">
                                <span className="text-xs font-bold text-white">{getInitials(appt.patientName)}</span>
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-900">{appt.patientName}</p>
                                <p className="text-xs text-gray-400">ID: {appt.patientId.slice(0, 8)}</p>
                              </div>
                            </div>
                            <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0">
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className={`text-sm font-bold ${status === 'Cancelled' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                                {formatTime(appt.startTime)}
                              </p>
                              <p className="text-xs text-gray-400">{formatDuration(appt.startTime, appt.endTime)}</p>
                            </div>
                            <StatusBadge status={status} dot />
                          </div>
                          <div className="pt-2 border-t border-gray-50">
                            <p className="text-sm text-gray-700">{appt.doctorName}</p>
                            <p className="text-xs text-gray-400 mb-1.5">{appt.doctorSpecialty}</p>
                            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{normalizeStatus(appt.type)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Pagination */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-2">
                <p className="text-sm text-gray-500">
                  Showing {appointments.length === 0 ? 0 : page * pageSize + 1}-{page * pageSize + appointments.length} of {totalElements} appointments
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0 || loading}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Prev
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                    disabled={page >= totalPages - 1 || loading}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Appointments;