import React, { useState } from 'react';
import { BarChart3, Download, TrendingUp, Users, CreditCard, FlaskConical } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';

const reportTypes = [
  { icon: <Users className="w-5 h-5 text-blue-500" />, title: 'Patient Reports', desc: 'Admissions, discharges, demographics', count: '2,842 patients', color: 'border-blue-100' },
  { icon: <CreditCard className="w-5 h-5 text-green-500" />, title: 'Financial Reports', desc: 'Revenue, billing, collections', count: '$428,500 this month', color: 'border-green-100' },
  { icon: <FlaskConical className="w-5 h-5 text-purple-500" />, title: 'Lab Reports', desc: 'Test results, TAT analysis', count: '142 tests today', color: 'border-purple-100' },
  { icon: <BarChart3 className="w-5 h-5 text-orange-500" />, title: 'Operational Reports', desc: 'Bed occupancy, staff performance', count: '84% capacity', color: 'border-orange-100' },
];

const Reports: React.FC = () => {
  const [period, setPeriod] = useState<'Daily' | 'Weekly' | 'Monthly'>('Monthly');

  return (
    <MainLayout searchPlaceholder="Search reports...">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-sm text-gray-500 mt-1">Generate, view, and export hospital performance reports.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-1 border border-gray-200 rounded-lg p-1">
              {(['Daily', 'Weekly', 'Monthly'] as const).map(p => (
                <button key={p} onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${period === p ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>{p}</button>
              ))}
            </div>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e]">
              <Download className="w-4 h-4" /> Export All
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Patient Visits', value: '2,842', change: '+4.2%', up: true },
            { label: 'Revenue', value: '$428K', change: '+8.5%', up: true },
            { label: 'Avg. Stay', value: '4.2 days', change: '-0.3 days', up: false },
            { label: 'Lab TAT', value: '1.5 hrs', change: '-12%', up: true },
          ].map(({ label, value, change, up }, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
              <p className="text-sm text-gray-500 mb-2">{label}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <div className={`flex items-center gap-1 mt-1 text-xs font-semibold ${up ? 'text-green-600' : 'text-red-500'}`}>
                <TrendingUp className="w-3 h-3" />{change}
              </div>
            </div>
          ))}
        </div>

        {/* Report Types */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {reportTypes.map(({ icon, title, desc, count, color }, i) => (
            <div key={i} className={`bg-white rounded-xl border ${color} p-5 flex items-center justify-between`}>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gray-50 rounded-xl">{icon}</div>
                <div>
                  <h3 className="font-bold text-gray-900">{title}</h3>
                  <p className="text-sm text-gray-500">{desc}</p>
                  <p className="text-xs font-semibold text-gray-400 mt-1">{count}</p>
                </div>
              </div>
              <button className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50">
                <Download className="w-3.5 h-3.5" /> Export
              </button>
            </div>
          ))}
        </div>

        {/* Chart placeholder */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-gray-900">Hospital Performance Overview</h3>
            <span className="text-xs text-gray-400">{period} view</span>
          </div>
          <div className="h-48 flex items-end gap-3">
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, i) => {
              const h = [55, 65, 70, 60, 75, 80, 72, 85, 90, 78, 68, 82][i];
              return (
                <div key={month} className="flex-1 flex flex-col items-center gap-1">
                  <div className={`w-full rounded-t-md ${i === 9 ? 'bg-[#010211]' : 'bg-blue-100'}`} style={{ height: `${h}%` }} />
                  <span className={`text-[9px] font-medium ${i === 9 ? 'text-[#010211]' : 'text-gray-400'}`}>{month}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Reports;
