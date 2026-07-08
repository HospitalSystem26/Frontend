import React from 'react';
import { Printer, Plus, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import StatusBadge from '../components/common/StatusBadge';
import { mockLabRequests, mockLabResults } from '../data/mockData';

const priorityStyles: Record<string, string> = {
  STAT: 'bg-red-100 text-red-600',
  Urgent: 'bg-yellow-100 text-yellow-700',
  Routine: 'bg-gray-100 text-gray-600',
};

const Laboratory: React.FC = () => {
  return (
    <MainLayout searchPlaceholder="Search lab records...">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Laboratory Central</h1>
            <p className="text-sm text-gray-500 mt-1">Manage test requests, view results, and monitor lab operations.</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50">
              <Printer className="w-4 h-4" /> Print Barcodes
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e]">
              <Plus className="w-4 h-4" /> New Test Request
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Left - Pending Requests + Recent Results */}
          <div className="col-span-2 space-y-5">
            {/* Pending Requests */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-yellow-500" />
                  <h3 className="font-bold text-gray-900">Pending Requests</h3>
                </div>
                <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">12 Active</span>
              </div>

              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Patient', 'Test Type', 'Priority', 'Requested By', 'Action'].map(h => (
                      <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider pb-3 pr-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mockLabRequests.map((req, i) => (
                    <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                      <td className="py-4 pr-4">
                        <p className="text-sm font-semibold text-gray-900">{req.patientName}</p>
                        <p className="text-xs text-gray-400">{req.patientId}</p>
                      </td>
                      <td className="py-4 pr-4 text-sm text-gray-700">{req.testType}</td>
                      <td className="py-4 pr-4">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${priorityStyles[req.priority]}`}>
                          {req.priority === 'STAT' ? '● STAT' : req.priority === 'Urgent' ? '● Urgent' : '● Routine'}
                        </span>
                      </td>
                      <td className="py-4 pr-4 text-sm text-gray-600">{req.requestedBy}</td>
                      <td className="py-4">
                        {req.priority === 'Urgent' ? (
                          <button className="flex items-center gap-1.5 text-xs text-blue-500 font-semibold hover:underline">
                            🧪 Processing
                          </button>
                        ) : (
                          <button className="text-xs text-[#010211] font-semibold hover:underline">
                            Receive Sample
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Recent Results */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-500" />
                  <h3 className="font-bold text-gray-900">Recent Results</h3>
                </div>
                <button className="text-xs font-semibold text-[#010211] hover:underline">View All</button>
              </div>
              <div className="space-y-3">
                {mockLabResults.map((result, i) => (
                  <div key={i} className={`flex items-center gap-4 p-4 rounded-xl border ${result.severity === 'CRITICAL HIGH' ? 'border-red-100 bg-red-50/30' : 'border-green-100 bg-green-50/30'}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      result.severity === 'CRITICAL HIGH' ? 'bg-red-100' : 'bg-green-100'
                    }`}>
                      {result.severity === 'CRITICAL HIGH'
                        ? <AlertTriangle className="w-5 h-5 text-red-500" />
                        : <CheckCircle className="w-5 h-5 text-green-500" />
                      }
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-bold text-gray-900">{result.testName}</p>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          result.severity === 'CRITICAL HIGH' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                        }`}>{result.severity}</span>
                      </div>
                      <p className="text-xs text-gray-500">
                        Patient: {result.patientName} ({result.patientId}) • Ordered by: {result.orderedBy}
                        {result.completedTime ? ` • Completed: ${result.completedTime}` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      {result.severity === 'CRITICAL HIGH' ? (
                        <div>
                          <p className="text-xl font-bold text-red-600">{result.value} <span className="text-sm">{result.unit}</span></p>
                          <button className="mt-1 px-3 py-1.5 border border-red-400 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-50">Verify & Alert</button>
                        </div>
                      ) : (
                        <button className="flex items-center gap-1.5 text-xs font-semibold text-[#010211] hover:underline">
                          👁 View Report
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right - Lab Statistics */}
          <div>
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp className="w-5 h-5 text-[#010211]" />
                <h3 className="font-bold text-gray-900">Lab Statistics (Today)</h3>
              </div>

              <div className="mb-5">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Total Throughput</p>
                <div className="flex items-end gap-2">
                  <p className="text-3xl font-bold text-gray-900">142</p>
                  <span className="text-xs font-semibold text-green-600 mb-1 flex items-center gap-0.5">↗ +12%</span>
                </div>
                <p className="text-xs text-gray-400">Tests completed since 00:00</p>
              </div>

              <div className="mb-5">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">Avg Turnaround Time (TAT)</p>
                {[
                  { label: 'STAT', value: '42 mins', color: 'bg-red-500', pct: 90 },
                  { label: 'Urgent', value: '2.5 hrs', color: 'bg-yellow-400', pct: 55 },
                  { label: 'Routine', value: '14 hrs', color: 'bg-gray-300', pct: 25 },
                ].map(({ label, value, color, pct }) => (
                  <div key={label} className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm font-semibold ${label === 'STAT' ? 'text-red-600' : label === 'Urgent' ? 'text-yellow-600' : 'text-gray-500'}`}>{label}</span>
                      <span className="text-sm font-bold text-gray-700">{value}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full">
                      <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">Analyzer Status</p>
                <div className="flex gap-3">
                  {[
                    { label: 'Chem-1', status: 'online' },
                    { label: 'Heme-A', status: 'online' },
                    { label: 'Coag-2', status: 'offline' },
                  ].map(({ label, status }) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${status === 'online' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                      <span className="text-xs font-medium text-gray-600">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Laboratory;
