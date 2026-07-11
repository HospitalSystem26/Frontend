import React, { useState } from 'react';
import { Calendar, Plus, ChevronLeft, ChevronRight, MoreHorizontal, Filter, X } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import StatusBadge from '../components/common/StatusBadge';
import { mockAppointments } from '../data/mockData';

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const calendarDays = [
  [25, 26, 27, 28, 29, 30, 1],
  [2, 3, 4, 5, 6, 7, 8],
  [9, 10, 11, 12, 13, 14, 15],
];

const Appointments: React.FC = () => {
  const [view, setView] = useState<'List View' | 'Schedule' | 'Timeline'>('List View');
  const [activeFilters] = useState(['Dr. Sarah Jenkins', 'Status: Confirmed']);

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
                    <p className="text-2xl font-bold text-gray-900">142</p>
                    <span className="text-xs font-semibold text-green-500 mb-1">↗12</span>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">Checked In</p>
                  <div className="flex items-end gap-1.5">
                    <p className="text-2xl font-bold text-gray-900">86</p>
                    <span className="text-xs text-gray-400 mb-1">/ 142</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  { color: 'bg-yellow-400', label: 'Pending Confirmation', count: 18 },
                  { color: 'bg-red-400', label: 'Cancelled / No Show', count: 5 },
                  { color: 'bg-blue-400', label: 'Walk-ins', count: 12 },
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

              {/* Table header — desktop/tablet only */}
              <div className="hidden md:grid grid-cols-5 gap-3 pb-3 border-b border-gray-100">
                {['TIME', 'PATIENT DETAILS', 'DOCTOR & DEPT', 'STATUS', 'ACTION'].map(h => (
                  <p key={h} className="text-[10px] font-bold text-gray-400 uppercase">{h}</p>
                ))}
              </div>

              {/* Rows — desktop/tablet */}
              <div className="hidden md:block divide-y divide-gray-50">
                {mockAppointments.map((appt, i) => (
                  <div key={i} className={`grid grid-cols-5 gap-3 py-4 items-start ${appt.status === 'Cancelled' ? 'opacity-60' : ''}`}>
                    <div>
                      <p className={`text-sm font-bold ${appt.status === 'Cancelled' ? 'line-through text-gray-400' : 'text-gray-900'}`}>{appt.time}</p>
                      <p className="text-xs text-gray-400">{appt.duration}</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-white">{appt.patientInitials}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{appt.patientName}</p>
                        {appt.patientPhone && <p className="text-xs text-gray-400">☎ {appt.patientPhone}</p>}
                        <p className="text-xs text-gray-400">ID: {appt.patientId}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-700">{appt.doctor}</p>
                      <p className="text-xs text-gray-400">{appt.department} • {appt.room}</p>
                      <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{appt.type}</span>
                    </div>
                    <div><StatusBadge status={appt.status} dot /></div>
                    <div>
                      <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Rows — mobile stacked cards */}
              <div className="md:hidden space-y-3">
                {mockAppointments.map((appt, i) => (
                  <div key={i} className={`rounded-xl border border-gray-100 p-4 ${appt.status === 'Cancelled' ? 'opacity-60' : ''}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-white">{appt.patientInitials}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{appt.patientName}</p>
                          <p className="text-xs text-gray-400">ID: {appt.patientId}</p>
                        </div>
                      </div>
                      <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className={`text-sm font-bold ${appt.status === 'Cancelled' ? 'line-through text-gray-400' : 'text-gray-900'}`}>{appt.time}</p>
                        <p className="text-xs text-gray-400">{appt.duration}</p>
                      </div>
                      <StatusBadge status={appt.status} dot />
                    </div>
                    <div className="pt-2 border-t border-gray-50">
                      <p className="text-sm text-gray-700">{appt.doctor}</p>
                      <p className="text-xs text-gray-400 mb-1.5">{appt.department} • {appt.room}</p>
                      <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{appt.type}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-2">
                <p className="text-sm text-gray-500">Showing 1-4 of 42 appointments</p>
                <div className="flex gap-2">
                  <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Prev</button>
                  <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Next</button>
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