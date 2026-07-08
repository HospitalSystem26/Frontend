import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import { UserPlus, Calendar, BedDouble, TrendingUp, TrendingDown, AlertCircle, Users, Activity } from 'lucide-react';
import { recentActivity } from '../data/mockData';

const MiniBar: React.FC<{ heights: number[] }> = ({ heights }) => (
  <div className="flex items-end gap-0.5 h-8">
    {heights.map((h, i) => (
      <div key={i} className="w-2 rounded-sm bg-blue-200" style={{ height: `${h}%` }} />
    ))}
  </div>
);

const LineSparkline: React.FC = () => (
  <svg width="80" height="32" viewBox="0 0 80 32" className="w-full max-w-[80px] h-8">
    <polyline points="0,28 16,20 32,22 48,12 64,16 80,8" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

const ActivityIcon: React.FC<{ type: string }> = ({ type }) => {
  const icons: Record<string, React.ReactNode> = {
    bed: <BedDouble className="w-4 h-4" />,
    calendar: <Calendar className="w-4 h-4" />,
    alert: <AlertCircle className="w-4 h-4" />,
    billing: <Activity className="w-4 h-4" />,
    lab: <Activity className="w-4 h-4" />,
  };
  const colors: Record<string, string> = {
    bed: 'bg-blue-100 text-blue-600',
    calendar: 'bg-green-100 text-green-600',
    alert: 'bg-red-100 text-red-600',
    billing: 'bg-yellow-100 text-yellow-600',
    lab: 'bg-blue-100 text-blue-600',
  };
  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${colors[type] ?? 'bg-gray-100 text-gray-500'}`}>
      {icons[type]}
    </div>
  );
};

const AdminDashboard: React.FC = () => {
  const [admissionTab, setAdmissionTab] = useState<'Monthly' | 'Weekly'>('Monthly');

  return (
    <MainLayout searchPlaceholder="Search patients, medical records, or staff...">
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Executive Dashboard</h1>
            <div className="mt-3 sm:mt-4">
              <h2 className="text-lg sm:text-xl font-bold text-gray-800">Welcome back, Chief</h2>
              <p className="text-sm text-gray-500">Here is what's happening in your facility today.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:mt-2">
            <button className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e] transition-all">
              <UserPlus className="w-4 h-4" /> <span className="hidden xs:inline">Register Patient</span><span className="xs:hidden">Register</span>
            </button>
            <button className="flex items-center gap-2 px-3 sm:px-4 py-2.5 text-[#010211] rounded-lg text-sm font-semibold hover:bg-[#6FFBBE]/10 transition-all">
              <Calendar className="w-4 h-4" /> <span className="hidden xs:inline">Book Appointment</span><span className="xs:hidden">Book</span>
            </button>
            <button className="flex items-center gap-2 px-3 sm:px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all">
              <BedDouble className="w-4 h-4" /> <span className="hidden xs:inline">Admit Patient</span><span className="xs:hidden">Admit</span>
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-6">
          {/* Total Patients */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingUp className="w-3.5 h-3.5 text-green-500" />
              <span className="text-xs font-semibold text-green-600">+4.2%</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Patients</p>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">12,840</p>
            <div className="mt-2"><MiniBar heights={[30, 50, 40, 60, 45, 70, 55]} /></div>
          </div>

          {/* Today's Appts */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingUp className="w-3.5 h-3.5 text-green-500" />
              <span className="text-xs font-semibold text-green-600">+12%</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Today's Appts</p>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">142</p>
            <div className="mt-2"><MiniBar heights={[40, 60, 50, 70, 55, 65, 80]} /></div>
          </div>

          {/* Available Beds */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingDown className="w-3.5 h-3.5 text-red-500" />
              <span className="text-xs font-semibold text-red-500">-2%</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Available Beds</p>
            <div className="flex items-baseline gap-1 mt-1">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">42</p>
              <span className="text-sm text-gray-400">/ 350</span>
            </div>
            <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: '12%' }} />
            </div>
          </div>

          {/* Monthly Revenue */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingUp className="w-3.5 h-3.5 text-green-500" />
              <span className="text-xs font-semibold text-green-600">+8.5%</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Monthly Revenue</p>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">$428K</p>
            <div className="mt-2"><LineSparkline /></div>
          </div>

          {/* Active Emergency */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1">
                <AlertCircle className="w-4 h-4 text-red-500" />
              </div>
              <span className="text-[9px] font-bold px-1.5 py-0.5 bg-red-100 text-red-600 rounded-full uppercase">Critical</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active Emerg.</p>
            <p className="text-2xl sm:text-3xl font-bold text-red-600 mt-1">08</p>
            <p className="text-xs text-gray-400 mt-1">3 waiting for triage</p>
          </div>

          {/* Active Staff */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="mb-2">
              <Users className="w-4 h-4 text-gray-400" />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active Staff</p>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">256</p>
            <div className="flex -space-x-1.5 mt-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className={`w-6 h-6 rounded-full border-2 border-white ${['bg-blue-400', 'bg-green-400', 'bg-purple-400', 'bg-orange-400'][i]}`} />
              ))}
              <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center">
                <span className="text-[8px] font-bold text-gray-600">+12</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Left - charts */}
          <div className="lg:col-span-2 space-y-4">
            {/* Patient Admission Trends */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-bold text-gray-900">Patient Admission Trends</h3>
                  <p className="text-xs text-gray-500">Comparing monthly admissions across departments</p>
                </div>
                <div className="flex gap-1">
                  {['Monthly', 'Weekly'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setAdmissionTab(tab as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        admissionTab === tab ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
              {/* Simplified chart */}
              <div className="h-40 flex items-end gap-2 sm:gap-3 px-1 sm:px-2">
                {[
                  { month: 'JAN', h: 55 }, { month: 'FEB', h: 70 }, { month: 'MAR', h: 85, active: true },
                  { month: 'APR', h: 60 }, { month: 'MAY', h: 75 }, { month: 'JUN', h: 65 }
                ].map(({ month, h, active }) => (
                  <div key={month} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={`w-full rounded-t-md transition-all ${active ? "bg-[#010211]" : 'bg-blue-100'}`}
                      style={{ height: `${h}%` }}
                    />
                    <span className={`text-[10px] font-semibold ${active ? 'text-[#010211]' : 'text-gray-400'}`}>{month}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Department Load */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
                <h3 className="font-bold text-gray-900 mb-4">Department Load</h3>
                {[
                  { name: 'Cardiology', pct: 88, color: 'bg-blue-500' },
                  { name: 'Pediatrics', pct: 62, color: 'bg-green-500' },
                  { name: 'Neurology', pct: 45, color: 'bg-purple-500' },
                ].map(({ name, pct, color }) => (
                  <div key={name} className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">{name}</span>
                      <span className="text-sm font-semibold text-[#010211]">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full">
                      <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Stats */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
                <h3 className="font-bold text-gray-900 mb-4">Quick Stats</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'AVG. STAY', value: '4.2 Days', color: 'text-gray-900' },
                    { label: 'ER WAIT', value: '12 Min', color: 'text-red-600' },
                    { label: 'PHARMACY', value: '98% Fill', color: 'text-green-600' },
                    { label: 'LAB TAT', value: '1.5 Hr', color: 'text-gray-900' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-gray-50 rounded-lg p-3">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">{label}</p>
                      <p className={`text-lg font-bold mt-0.5 ${color}`}>{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right - Activity feed */}
          <div className="space-y-4">
            {/* Recent Activity */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Recent Activity</h3>
                <button className="text-xs font-semibold text-[#010211] hover:underline">View All</button>
              </div>
              <div className="space-y-4">
                {recentActivity.map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <ActivityIcon type={item.icon} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold ${item.color === 'red' ? 'text-red-600' : 'text-gray-800'}`}>{item.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                      <p className={`text-xs font-semibold mt-1 ${item.color === 'red' ? 'text-red-500' : item.color === 'green' ? 'text-green-600' : 'text-gray-400'}`}>
                        {item.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Upgrade Card */}
            <div className="bg-[#010211] rounded-xl p-4 sm:p-5 text-white">
              <h3 className="font-bold mb-1">Upgrade Hospital Plan</h3>
              <p className="text-xs text-blue-200 mb-4">Unlock advanced AI diagnostics and multi-facility syncing.</p>
              <button className="px-4 py-2 bg-white text-[#010211] rounded-lg text-sm font-bold hover:bg-[#6FFBBE]/10 transition-all">
                Go Pro
              </button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default AdminDashboard;