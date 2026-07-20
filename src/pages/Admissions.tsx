import React from 'react';
import { BedDouble, Plus, Search } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';

const admissions = [
  { patient: 'John Doe', id: '#PA-8821', ward: 'Cardiology, Ward 4B', doctor: 'Dr. Sarah Jenkins', date: 'Oct 06, 2023', status: 'Active' },
  { patient: 'Maria Garcia', id: '#PA-7732', ward: 'ICU, Ward 2A', doctor: 'Dr. Robert Chen', date: 'Oct 05, 2023', status: 'Critical' },
  { patient: 'Thomas Blake', id: '#PA-5521', ward: 'General, Ward 6C', doctor: 'Dr. Emily Thorne', date: 'Oct 04, 2023', status: 'Stable' },
  { patient: 'Anna Reeves', id: '#PA-3310', ward: 'Neurology, Ward 3B', doctor: 'Dr. Marcus White', date: 'Oct 03, 2023', status: 'Observing' },
];

const statusColor: Record<string, string> = {
  Active: 'bg-blue-100 text-blue-700',
  Critical: 'bg-red-100 text-red-700',
  Stable: 'bg-green-100 text-green-700',
  Observing: 'bg-gray-100 text-gray-600',
};

const Admissions: React.FC = () => (
  <MainLayout searchPlaceholder="Search admissions...">
    <div className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Admissions</h1>
          <p className="text-sm text-gray-500 mt-1">Manage inpatient admissions and ward assignments.</p>
        </div>
        <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e] transition-all w-full sm:w-auto">
          <Plus className="w-4 h-4" /> Admit Patient
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {[
          { icon: <BedDouble className="w-6 h-6 text-blue-500" />, label: 'Total Admitted', value: '128', sub: '82% occupancy' },
          { icon: <BedDouble className="w-6 h-6 text-green-500" />, label: 'Available Beds', value: '42', sub: '350 total beds' },
          { icon: <BedDouble className="w-6 h-6 text-red-500" />, label: 'ICU Occupied', value: '10/12', sub: 'Critical care' },
          { icon: <BedDouble className="w-6 h-6 text-yellow-500" />, label: 'Pending Discharge', value: '8', sub: 'Awaiting approval' },
        ].map(({ icon, label, value, sub }, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5 hover:shadow-sm transition-shadow">
            <div className="mb-3">{icon}</div>
            <p className="text-sm text-gray-500 mb-1">{label}</p>
            <p className="text-xl sm:text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-400 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h3 className="font-bold text-gray-900">Current Admissions</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input placeholder="Search..." className="w-full sm:w-auto pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/20 transition-shadow" />
          </div>
        </div>

        {/* Desktop / tablet table */}
        <table className="w-full hidden md:table">
          <thead>
            <tr className="border-b border-gray-100">
              {['Patient', 'Ward', 'Primary Doctor', 'Admission Date', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase py-3 pr-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {admissions.map((a, i) => (
              <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="py-4 pr-4">
                  <p className="text-sm font-semibold text-gray-900">{a.patient}</p>
                  <p className="text-xs text-gray-400">{a.id}</p>
                </td>
                <td className="py-4 pr-4 text-sm text-gray-600">{a.ward}</td>
                <td className="py-4 pr-4 text-sm text-gray-600">{a.doctor}</td>
                <td className="py-4 pr-4 text-sm text-gray-500">{a.date}</td>
                <td className="py-4 pr-4">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor[a.status]}`}>{a.status}</span>
                </td>
                <td className="py-4">
                  <button className="text-xs font-semibold text-[#010211] hover:underline mr-3">View</button>
                  <button className="text-xs font-semibold text-gray-500 hover:underline">Discharge</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Mobile stacked cards */}
        <div className="md:hidden space-y-3">
          {admissions.map((a, i) => (
            <div key={i} className="rounded-xl border border-gray-100 p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{a.patient}</p>
                  <p className="text-xs text-gray-400">{a.id}</p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${statusColor[a.status]}`}>{a.status}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Ward</p>
                  <p className="text-xs text-gray-600">{a.ward}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Primary Doctor</p>
                  <p className="text-xs text-gray-600">{a.doctor}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <p className="text-xs text-gray-500">{a.date}</p>
                <div className="flex gap-4">
                  <button className="text-xs font-semibold text-[#010211] hover:underline">View</button>
                  <button className="text-xs font-semibold text-gray-500 hover:underline">Discharge</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </MainLayout>
);

export default Admissions;