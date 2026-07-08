import React from 'react';
import { AlertTriangle, RefreshCw, Download, Plus, Truck } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { mockMedicines } from '../data/mockData';

const statusStyles: Record<string, string> = {
  'In Stock': 'bg-green-100 text-green-700',
  'Low Stock': 'bg-yellow-100 text-yellow-700',
  'Out of Stock': 'bg-gray-100 text-gray-500',
  'Expiring Soon': 'bg-purple-100 text-purple-700',
};

const quantityColor = (status: string) => {
  if (status === 'Low Stock') return 'text-yellow-600 font-bold';
  if (status === 'Out of Stock') return 'text-red-600 font-bold';
  return 'text-gray-900';
};

const prescriptionFeed = [
  { id: '#PX-8812', time: '2m ago', patient: 'Jane Cooper', drug: 'Azithromycin 250mg (6-day Pac)', status: 'FULFILLED', statusColor: 'text-green-600' },
  { id: '#PX-8811', time: '15m ago', patient: 'Robert Fox', drug: 'Prednisone 5mg (Qty: 20)', status: 'PROCESSING...', statusColor: 'text-yellow-600' },
  { id: '#PX-8809', time: '1h ago', patient: 'Leslie Alexander', drug: 'Salbutamol Inhaler (Qty: 2)', status: 'FULFILLED', statusColor: 'text-green-600' },
];

const Pharmacy: React.FC = () => {
  return (
    <MainLayout searchPlaceholder="Search pharmacy database...">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pharmacy Inventory</h1>
            <p className="text-sm text-gray-500 mt-1">Real-time stock monitoring and prescription fulfillment tracking.</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50">
              Supplier Filter
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800">
              <Download className="w-4 h-4" /> Export Report
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Left - Medicine Stock + Bottom cards */}
          <div className="col-span-2 space-y-5">
            {/* Medicine Stock List */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Medicine Stock List</h3>
                <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                  LIVE UPDATES
                </span>
              </div>

              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Medicine Name', 'Category', 'Quantity', 'Expiry Date', 'Status'].map(h => (
                      <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider pb-3 pr-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mockMedicines.map((med, i) => (
                    <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                      <td className="py-4 pr-4">
                        <p className="text-sm font-bold text-gray-900">{med.name}</p>
                        <p className="text-xs text-gray-400">Ref: {med.ref}</p>
                      </td>
                      <td className="py-4 pr-4 text-sm text-gray-600">{med.category}</td>
                      <td className="py-4 pr-4">
                        <span className={`text-sm ${quantityColor(med.status)}`}>
                          {med.quantity === 0 ? '0 Units' : `${med.quantity.toLocaleString()} Units`}
                        </span>
                      </td>
                      <td className="py-4 pr-4">
                        <span className={`text-sm ${med.status === 'Expiring Soon' ? 'font-bold text-gray-900' : 'text-gray-600'}`}>
                          {med.expiryDate}
                        </span>
                      </td>
                      <td className="py-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusStyles[med.status]}`}>
                          {med.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                <p className="text-sm text-gray-500">Showing 1-5 of 124 medications</p>
                <div className="flex gap-2">
                  <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">Previous</button>
                  <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">Next</button>
                </div>
              </div>
            </div>

            {/* Bottom row */}
            <div className="grid grid-cols-2 gap-5">
              {/* Stock Value Trend */}
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <h3 className="font-bold text-gray-900 mb-4">Stock Value Trend</h3>
                <div className="h-28 flex items-end gap-2">
                  {[35, 55, 45, 70, 60, 80, 65].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full bg-blue-100 rounded-t-md" style={{ height: `${h}%` }}>
                        <div className="w-full bg-[#010211]/40 rounded-t-md" style={{ height: '60%' }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-2">
                  {['$12k', '$24k', '$48k Total'].map((l) => (
                    <span key={l} className="text-[10px] text-gray-400 font-medium">{l}</span>
                  ))}
                </div>
              </div>

              {/* Automated Reorder */}
              <div className="bg-gray-900 rounded-xl p-5 text-white">
                <h3 className="font-bold mb-1">Automated Reorder</h3>
                <p className="text-xs text-gray-400 mb-4">3 Suppliers have been automatically notified of low stock levels.</p>
                <div className="space-y-2 mb-4">
                  {[
                    { supplier: 'Global Pharma Inc.', status: 'Pending', statusColor: 'text-yellow-400' },
                    { supplier: 'MedTech Solutions', status: 'Confirmed', statusColor: 'text-green-400' },
                  ].map(({ supplier, status, statusColor }) => (
                    <div key={supplier} className="flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium">{supplier}</span>
                      </div>
                      <span className={`text-xs font-semibold ${statusColor}`}>{status}</span>
                    </div>
                  ))}
                </div>
                <button className="w-full py-2.5 bg-gray-800 border border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-700 transition-all">
                  View All Logistics
                </button>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Critical Alerts */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <h3 className="font-bold text-gray-900">Critical Alerts</h3>
                </div>
                <span className="px-2 py-0.5 bg-red-50 text-red-600 text-xs font-bold rounded-full">4 New</span>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold text-gray-900">Insulin Glargine</span>
                    <span className="text-xs font-bold text-red-500">Critical</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full mb-1.5">
                    <div className="h-full bg-red-500 rounded-full" style={{ width: '20%' }} />
                  </div>
                  <p className="text-xs text-gray-500">Only 12 units remaining. Daily usage: 45 units.</p>
                </div>
                <div className="border-t border-gray-100 pt-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold text-gray-900">Warfarin 5mg</span>
                    <span className="text-xs font-bold text-yellow-600">Warning</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full mb-1.5">
                    <div className="h-full bg-yellow-400 rounded-full" style={{ width: '35%' }} />
                  </div>
                  <p className="text-xs text-gray-500">30 units remaining. Reorder point triggered.</p>
                </div>
              </div>
              <button className="w-full mt-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all">
                Review All Alerts
              </button>
            </div>

            {/* Prescription Feed */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Prescription Feed</h3>
                <button className="text-gray-400 hover:text-gray-600">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                {prescriptionFeed.map((rx, i) => (
                  <div key={i} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs">📋</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-400">ID: {rx.id} • {rx.time}</p>
                      <p className="text-sm font-semibold text-gray-900">{rx.patient}</p>
                      <p className="text-xs text-gray-500 truncate">{rx.drug}</p>
                      <p className={`text-xs font-bold mt-0.5 ${rx.statusColor}`}>● {rx.status}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all">
                View Full Log
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FAB */}
      <button className="fixed bottom-6 right-6 w-12 h-12 bg-gray-900 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-700 transition-all z-50">
        <Plus className="w-6 h-6" />
      </button>
    </MainLayout>
  );
};

export default Pharmacy;
