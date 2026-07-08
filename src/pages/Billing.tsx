import React, { useState } from 'react';
import { TrendingUp, CreditCard, FileText, AlertCircle, MoreHorizontal, Filter } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import StatusBadge from '../components/common/StatusBadge';
import SearchBar from '../components/common/SearchBar';
import { mockFinancialInvoices } from '../data/mockData';

const paymentMethods = [
  { label: 'Insurance Claims', pct: 68, color: 'bg-green-500' },
  { label: 'Direct Payment', pct: 24, color: 'bg-green-400' },
  { label: 'Govt. Aid', pct: 8, color: 'bg-yellow-400' },
];

const Billing: React.FC = () => {
  const [revTrend, setRevTrend] = useState<'Weekly' | 'Monthly'>('Weekly');
  const [search, setSearch] = useState('');
  const [statusFilter] = useState('All');

  const filtered = mockFinancialInvoices.filter(inv =>
    inv.patientName.toLowerCase().includes(search.toLowerCase()) ||
    inv.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <MainLayout searchPlaceholder="Search invoices, patients...">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Financial Overview</h1>
            <p className="text-sm text-gray-500 mt-1">Billing Service Analytics & Invoice Management</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50">
              <CreditCard className="w-4 h-4" /> Process Payment
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800">
              <FileText className="w-4 h-4" /> Generate Invoice
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { icon: <CreditCard className="w-6 h-6 text-gray-500" />, badge: '+12%', badgeColor: 'text-green-600 bg-green-50', label: 'TOTAL REVENUE', value: '$428,500' },
            { icon: <FileText className="w-6 h-6 text-gray-500" />, badge: 'Monthly Goal', badgeColor: 'text-gray-500 bg-gray-50', label: 'PAID INVOICES', value: '1,248' },
            { icon: <AlertCircle className="w-6 h-6 text-yellow-500" />, badge: 'Pending', badgeColor: 'text-yellow-600 bg-yellow-50', label: 'OUTSTANDING', value: '$62,140' },
            { icon: <AlertCircle className="w-6 h-6 text-red-500" />, badge: 'Critical', badgeColor: 'text-red-600 bg-red-50', label: 'OVERDUE INVOICES', value: '42' },
          ].map(({ icon, badge, badgeColor, label, value }, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 bg-gray-50 rounded-lg">{icon}</div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeColor}`}>{badge}</span>
              </div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-6 mb-6">
          {/* Revenue Trends Chart */}
          <div className="col-span-2 bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900">Revenue Trends</h3>
              <div className="flex gap-1">
                {(['Weekly', 'Monthly'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setRevTrend(t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${revTrend === t ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-40 flex items-end gap-4">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                const heights = [45, 65, 55, 80, 70, 40, 60];
                return (
                  <div key={day} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full bg-[#010211]/20 rounded-t-md" style={{ height: `${heights[i]}%` }}>
                      <div className="w-full bg-[#010211] rounded-t-md" style={{ height: `${heights[i] * 0.7}%` }} />
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium">{day}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-gray-900 rounded-xl p-5 text-white">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold">Payment Methods</h3>
              <button className="text-gray-400 hover:text-gray-200">
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-5">
              {paymentMethods.map(({ label, pct, color }) => (
                <div key={label}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${color}`}></span>
                      <span className="text-sm text-gray-300">{label}</span>
                    </div>
                    <span className="text-sm font-bold">{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-700 rounded-full">
                    <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-2.5 border border-gray-600 rounded-lg text-sm font-medium text-gray-300 hover:bg-gray-800 transition-all flex items-center justify-center gap-2">
              View Detailed Breakdown →
            </button>
          </div>
        </div>

        {/* Recent Invoices */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-gray-900">Recent Invoices</h3>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">
                Status: All <ChevronDown />
              </button>
              <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-600">
                <Filter className="w-4 h-4" /> Filter
              </button>
            </div>
          </div>

          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['INVOICE ID', 'PATIENT', 'DATE', 'AMOUNT', 'STATUS', 'ACTIONS'].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider py-3 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv, i) => (
                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                  <td className="py-4 pr-4 text-sm font-medium text-gray-700">{inv.id}</td>
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-200 to-blue-500 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-white">{inv.patientInitials}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{inv.patientName}</p>
                        {inv.department && <p className="text-xs text-gray-400">{inv.department}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-sm text-gray-500">{inv.date}</td>
                  <td className="py-4 pr-4 text-sm font-bold text-gray-900">${inv.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className="py-4 pr-4"><StatusBadge status={inv.status} dot /></td>
                  <td className="py-4">
                    <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">Showing 1 to 4 of 1,248 entries</p>
            <div className="flex gap-2">
              <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">Previous</button>
              {[1, 2].map(p => (
                <button key={p} className={`w-9 h-9 rounded-lg text-sm font-medium ${p === 1 ? 'bg-[#010211] text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>{p}</button>
              ))}
              <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">Next</button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

const ChevronDown = () => (
  <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

export default Billing;
