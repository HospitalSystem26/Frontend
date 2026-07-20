import React, { useState } from 'react';
import { SlidersHorizontal, Download, UserPlus, Eye, Pencil, MoreHorizontal, Users, BedDouble, AlertCircle, FlaskConical } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import StatusBadge from '../components/common/StatusBadge';
import { mockPatients } from '../data/mockData';

const statCards = [
  { icon: <Users className="w-6 h-6 text-gray-500" />, label: 'Total Patients', value: '2,842', sub: '+4.2% from last month', subColor: 'text-green-600', bg: 'bg-gray-50' },
  { icon: <BedDouble className="w-6 h-6 text-green-500" />, label: 'Currently Admitted', value: '128', sub: '82% Bed Occupancy Rate', subColor: 'text-gray-500', extra: <div className="mt-2 h-1 bg-green-200 rounded-full"><div className="h-full bg-green-500 rounded-full" style={{ width: '82%' }} /></div>, bg: 'bg-white' },
  { icon: <AlertCircle className="w-6 h-6 text-red-500" />, label: 'Critical Cases', value: '14', sub: 'Immediate attention required', subColor: 'text-red-500', bg: 'bg-white' },
  { icon: <FlaskConical className="w-6 h-6 text-red-400" />, label: 'Pending Results', value: '42', valueColor: 'text-red-600', sub: 'Lab workload high', subColor: 'text-gray-500', bg: 'bg-white' },
];

const Patients: React.FC = () => {
  const [search, setSearch] = useState('');

  const filtered = mockPatients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.patientId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <MainLayout searchPlaceholder="Search patients by name, ID or department...">
      <div className="p-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {statCards.map((card, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="mb-3">{card.icon}</div>
              <p className="text-sm text-gray-500 mb-1">{card.label}</p>
              <p className={`text-2xl font-bold ${card.valueColor ?? 'text-gray-900'}`}>{card.value}</p>
              <p className={`text-xs mt-1 ${card.subColor}`}>{card.sub}</p>
              {card.extra}
            </div>
          ))}
        </div>

        {/* Directory */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-gray-900">Patient Directory</h2>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                <SlidersHorizontal className="w-4 h-4" /> Smart Filters
              </button>
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                <Download className="w-4 h-4" /> Export CSV
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800">
                <UserPlus className="w-4 h-4" /> Register New Patient
              </button>
            </div>
          </div>

          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['PATIENT PROFILE', 'PATIENT ID', 'DEPARTMENT', 'PRIMARY PHYSICIAN', 'STATUS', 'ACTIONS'].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider py-3 pr-4 last:pr-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-bold text-white">{p.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.age} Years • {p.gender}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-sm text-gray-600">{p.patientId}</td>
                  <td className="py-4 pr-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      p.department === 'Emergency' ? 'bg-red-50 text-red-700' :
                      p.department === 'Cardiology' ? 'bg-blue-50 text-blue-700' :
                      p.department === 'Neurology' ? 'bg-purple-50 text-purple-700' :
                      'bg-green-50 text-green-700'
                    }`}>{p.department}</span>
                  </td>
                  <td className="py-4 pr-4 text-sm text-gray-600">{p.primaryPhysician}</td>
                  <td className="py-4 pr-4">
                    <StatusBadge status={p.status} dot />
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg"><Eye className="w-4 h-4" /></button>
                      <button className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg"><Pencil className="w-4 h-4" /></button>
                      <button className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg"><MoreHorizontal className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">Showing 4 of 2,842 patients</p>
            <div className="flex items-center gap-1">
              <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50">‹</button>
              {[1, 2, 3, '...', 71].map((p, i) => (
                <button key={i} className={`w-8 h-8 rounded-lg text-sm font-medium ${p === 1 ? 'bg-[#010211] text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>{p}</button>
              ))}
              <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50">›</button>
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-2 gap-6">
          {/* Department Load Analysis */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-2">Department Load Analysis</h3>
                <p className="text-sm text-gray-500 mb-4">The Cardiology and Emergency departments are currently experiencing high patient intake volumes. Consider redirecting auxiliary staff to these sectors for the next 4-hour block.</p>
                <div className="flex gap-3">
                  <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">View Full Analytics</button>
                  <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">Download Report</button>
                </div>
              </div>
              <div className="flex items-end gap-1 h-16 flex-shrink-0">
                {[40, 60, 80, 55, 70, 90, 65].map((h, i) => (
                  <div key={i} className="w-3 rounded-sm bg-gray-200" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>

          {/* Hospital Capacity */}
          <div className="bg-gray-900 rounded-xl p-6 text-white">
            <h3 className="font-bold mb-1">Hospital Capacity</h3>
            <p className="text-xs text-gray-400 mb-5">Real-time bed availability tracking</p>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-gray-300">ICU Beds</span>
                  <span className="text-sm font-semibold text-purple-400">2/12 Left</span>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full"><div className="h-full bg-purple-500 rounded-full" style={{ width: '83%' }} /></div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-gray-300">General Ward</span>
                  <span className="text-sm font-semibold text-green-400">42/150 Left</span>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full"><div className="h-full bg-green-500 rounded-full" style={{ width: '72%' }} /></div>
              </div>
            </div>
            <button className="w-full mt-5 py-2.5 bg-gray-800 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-all">
              Manage Admissions
            </button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Patients;
