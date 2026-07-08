import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';

const statusLegend = [
  { color: 'bg-green-500', label: 'Confirmed' },
  { color: 'bg-purple-400', label: 'Pending' },
  { color: 'bg-teal-500', label: 'Completed' },
  { color: 'bg-blue-500', label: 'In-Progress' },
];

const onCallDoctors = [
  { name: 'Dr. James Wilson', specialty: 'Neurology', slots: 12, online: true },
  { name: 'Dr. Elena Rodriguez', specialty: 'Pediatrics', slots: 8, online: true },
  { name: 'Dr. Marcus Thorne', specialty: 'Orthopedics', slots: 3, online: false },
];

const calendarEvents = [
  { day: 'MON', date: '09', events: [{ name: 'Arthur Morgan', type: 'Cardiology Checkup', time: '08:15 - 09:45', color: 'bg-teal-500' }] },
  { day: 'TUE', date: '10', events: [{ name: 'Benjamin Sisko', type: 'MRI Prep & Scan', time: '10:15 - 13:00', color: 'bg-blue-500' }] },
  { day: 'WED', date: '11', events: [{ name: 'Jean-Luc Picard', type: 'Follow-up Lab', time: '09:15 - 09:45', color: 'bg-purple-400' }] },
  { day: 'THU', date: '12', events: [{ name: 'Ellen Ripley', type: 'Routine Consultation', time: '08:30 - 09:15', color: 'bg-teal-500' }] },
  { day: 'FRI', date: '13', events: [] },
  { day: 'SAT', date: '14', events: [] },
  { day: 'SUN', date: '15', events: [] },
];

const timeSlots = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM'];

const AppointmentsCalendar: React.FC = () => {
  const [calView, setCalView] = useState<'Week' | 'Day'>('Week');

  return (
    <MainLayout searchPlaceholder="Search appointments, patients..." darkSidebar>
      <div className="flex flex-col lg:flex-row h-full">
        {/* Left sidebar panel — sits above the calendar on mobile, beside it on desktop */}
        <div className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-gray-100 flex flex-col p-4 sm:p-5 flex-shrink-0 lg:overflow-y-auto">
          {/* Status Legend */}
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

          {/* On-Call Today */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">On-Call Today</p>
              <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold rounded-full">4 Online</span>
            </div>
            <div className="space-y-3">
              {onCallDoctors.map((doc, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <div className="relative flex-shrink-0">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center">
                      <span className="text-xs font-bold text-white">{doc.name.split(' ')[1][0]}</span>
                    </div>
                    <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${doc.online ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{doc.name}</p>
                    <p className="text-xs text-gray-400">{doc.specialty} • {doc.slots} Slots</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Utilization */}
          <div className="bg-green-50 rounded-xl p-4">
            <p className="text-[10px] font-bold text-green-600 uppercase tracking-wider mb-3">Weekly Utilization</p>
            <div className="flex items-end gap-1 h-16 mb-3">
              {[40, 60, 75, 90, 80, 50, 45].map((h, i) => (
                <div key={i} className="flex-1 rounded-t-sm bg-green-300" style={{ height: `${h}%` }}>
                  <div className="w-full rounded-t-sm bg-green-500" style={{ height: `${h * 0.6}%` }} />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-gray-800">84% Capacity</span>
              <span className="text-xs font-semibold text-green-600">+12% vs last week</span>
            </div>
          </div>
        </div>

        {/* Calendar main area */}
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          {/* Calendar header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div className="flex items-baseline gap-2 sm:block">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">September</h2>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">2024</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="flex gap-1">
                {(['Week', 'Day'] as const).map(v => (
                  <button
                    key={v}
                    onClick={() => setCalView(v)}
                    className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-semibold transition-all ${calView === v ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"><ChevronLeft className="w-4 h-4 text-gray-500" /></button>
              <button className="px-3 sm:px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">TODAY</button>
              <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"><ChevronRight className="w-4 h-4 text-gray-500" /></button>
              <button className="flex items-center gap-2 px-3 sm:px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                <Filter className="w-4 h-4" /> <span className="hidden sm:inline">Filter</span>
              </button>
            </div>
          </div>

          {/* Calendar grid — scrolls horizontally on narrow screens so the week stays intact */}
          <div className="bg-white rounded-xl border border-gray-100 overflow-x-auto">
            <div className="min-w-[720px]">
              {/* Day headers */}
              <div className="grid grid-cols-8 border-b border-gray-100">
                <div className="p-3"></div>
                {calendarEvents.map(({ day, date }) => (
                  <div key={date} className={`p-3 text-center border-l border-gray-100 ${date === '11' ? 'bg-[#010211]' : ''}`}>
                    <p className={`text-[10px] font-bold uppercase ${date === '11' ? 'text-blue-200' : 'text-gray-400'}`}>{day}</p>
                    <p className={`text-lg font-bold ${date === '11' ? 'text-white' : 'text-gray-700'}`}>{date}</p>
                  </div>
                ))}
              </div>

              {/* Time slots */}
              {timeSlots.map((time) => (
                <div key={time} className="grid grid-cols-8 border-b border-gray-50 min-h-[80px]">
                  <div className="p-3 text-xs font-medium text-gray-400 flex items-start pt-3">{time}</div>
                  {calendarEvents.map(({ date, events, day }) => {
                    const event = events.find(e => {
                      const startHour = parseInt(e.time.split(':')[0]);
                      const slotHour = parseInt(time.split(':')[0]);
                      return startHour === slotHour || (time === '08:00 AM' && startHour === 8) || (time === '10:00 AM' && startHour === 10) || (time === '09:00 AM' && startHour === 9);
                    });
                    return (
                      <div key={date} className="border-l border-gray-100 p-1.5 relative">
                        {event && time === `0${parseInt(event.time.split(':')[0])}:00 AM`.replace('010', '10') && (
                          <div className={`${event.color} rounded-lg p-2 text-white h-full min-h-[60px]`}>
                            <p className="text-xs font-bold leading-tight">{event.name}</p>
                            <p className="text-[10px] opacity-80 mt-0.5">{event.type}</p>
                            <p className="text-[10px] opacity-70 mt-1 flex items-center gap-0.5">⏰ {event.time}</p>
                          </div>
                        )}
                        {/* Current time indicator on WED */}
                        {date === '11' && time === '09:00 AM' && (
                          <div className="absolute left-0 right-0 top-1/2 flex items-center">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-500 -ml-1.5 flex-shrink-0"></div>
                            <div className="flex-1 h-px bg-red-400"></div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default AppointmentsCalendar;