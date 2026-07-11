import React, { useMemo, useState } from 'react';
import {
  Printer, Plus, AlertTriangle, CheckCircle, TrendingUp, X, Loader2, Ban,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import StatusBadge from '../components/common/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import {
  useLabTests, useCreateLabTest, useUpdateLabTestResult, useCancelLabTest,
} from '../store/mutations/useLab';
import { LabTestResponse, LabTestStatus, CreateLabTestRequest } from '../types';

const statusTabs: LabTestStatus[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

const statusLabel = (s: LabTestStatus) => s === 'IN_PROGRESS' ? 'In Progress' : s.charAt(0) + s.slice(1).toLowerCase();

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/40" onClick={onClose} />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
        <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
        <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

// ── New Test Request modal (DOCTOR or ADMIN) ────────────────────────────
const NewTestRequestModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { mutate, isPending, error } = useCreateLabTest();
  const [form, setForm] = useState<Partial<CreateLabTestRequest>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.testName || !form.patientId) return;
    mutate(form as CreateLabTestRequest, { onSuccess: onClose });
  };

  const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
  const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';

  return (
    <Modal title="New Test Request" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Test Name *</label>
          <input
            className={inputCls}
            placeholder="e.g. Complete Blood Count (CBC)"
            onChange={e => setForm(f => ({ ...f, testName: e.target.value }))}
            required
          />
        </div>
        <div>
          <label className={labelCls}>Patient ID (UUID) *</label>
          <input
            className={inputCls}
            placeholder="Patient UUID"
            onChange={e => setForm(f => ({ ...f, patientId: e.target.value }))}
            required
          />
        </div>
        <div>
          <label className={labelCls}>Notes</label>
          <textarea
            className={inputCls}
            rows={3}
            placeholder="Optional notes for the lab technician"
            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
          />
        </div>

        {!!error && <p className="text-sm text-red-500">Failed to create the test request. Please try again.</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50"
          >
            {isPending ? 'Submitting…' : 'Submit Request'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ── Record Result modal (ADMIN only — PUT auto-transitions to COMPLETED) ─
const RecordResultModal: React.FC<{ test: LabTestResponse; onClose: () => void }> = ({ test, onClose }) => {
  const { mutate, isPending, error } = useUpdateLabTestResult();
  const [result, setResult] = useState('');
  const [notes, setNotes] = useState(test.notes ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!result.trim()) return;
    mutate({ id: test.id, payload: { result, notes } }, { onSuccess: onClose });
  };

  const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
  const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';

  return (
    <Modal title={`Record Result — ${test.testName}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Result *</label>
          <textarea className={inputCls} rows={3} value={result} onChange={e => setResult(e.target.value)} required />
        </div>
        <div>
          <label className={labelCls}>Notes</label>
          <textarea className={inputCls} rows={2} value={notes} onChange={e => setNotes(e.target.value)} />
        </div>
        <p className="text-xs text-gray-400">Saving a result automatically marks this test as Completed.</p>

        {!!error && <p className="text-sm text-red-500">Failed to save the result. Please try again.</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50"
          >
            {isPending ? 'Saving…' : 'Save & Complete'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ── View report modal (read-only) ───────────────────────────────────────
const ViewReportModal: React.FC<{ test: LabTestResponse; onClose: () => void }> = ({ test, onClose }) => (
  <Modal title={test.testName} onClose={onClose}>
    <div className="space-y-3 text-sm">
      <div className="flex justify-between"><span className="text-gray-500">Status</span><StatusBadge status={statusLabel(test.status)} /></div>
      <div className="flex justify-between"><span className="text-gray-500">Patient</span><span className="text-gray-800 font-medium">{test.patientId.slice(0, 8)}…</span></div>
      <div className="flex justify-between"><span className="text-gray-500">Requested</span><span className="text-gray-800">{new Date(test.requestedAt).toLocaleString()}</span></div>
      {test.completedAt && (
        <div className="flex justify-between"><span className="text-gray-500">Completed</span><span className="text-gray-800">{new Date(test.completedAt).toLocaleString()}</span></div>
      )}
      <div className="pt-3 border-t border-gray-100">
        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Result</p>
        <p className="text-gray-800">{test.result || 'No result recorded yet.'}</p>
      </div>
      {test.notes && (
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Notes</p>
          <p className="text-gray-800">{test.notes}</p>
        </div>
      )}
    </div>
  </Modal>
);

// ── Small hook: counts per status using page size=1 (cheap — only reads totalElements) ─
const useStatusCounts = () => {
  const pending = useLabTests({ status: 'PENDING', page: 0, size: 1 });
  const inProgress = useLabTests({ status: 'IN_PROGRESS', page: 0, size: 1 });
  const completed = useLabTests({ status: 'COMPLETED', page: 0, size: 1 });
  const cancelled = useLabTests({ status: 'CANCELLED', page: 0, size: 1 });

  return {
    isLoading: pending.isLoading || inProgress.isLoading || completed.isLoading || cancelled.isLoading,
    counts: {
      PENDING: pending.data?.totalElements ?? 0,
      IN_PROGRESS: inProgress.data?.totalElements ?? 0,
      COMPLETED: completed.data?.totalElements ?? 0,
      CANCELLED: cancelled.data?.totalElements ?? 0,
    },
  };
};

const Laboratory: React.FC = () => {
  const { role } = useAuth();
  const [activeTab, setActiveTab] = useState<LabTestStatus>('PENDING');
  const [page, setPage] = useState(0);

  const [showNewRequest, setShowNewRequest] = useState(false);
  const [recordResultTest, setRecordResultTest] = useState<LabTestResponse | null>(null);
  const [viewReportTest, setViewReportTest] = useState<LabTestResponse | null>(null);

  const { data, isLoading, error } = useLabTests({ status: activeTab, page, size: 10 });
  const { data: completedData } = useLabTests({ status: 'COMPLETED', page: 0, size: 5 });
  const { counts, isLoading: countsLoading } = useStatusCounts();
  const { mutate: cancelTest, isPending: cancelling } = useCancelLabTest();

  const totalThroughput = useMemo(
    () => counts.PENDING + counts.IN_PROGRESS + counts.COMPLETED + counts.CANCELLED,
    [counts]
  );

  // Average turnaround across the most recently completed tests (real, derived — not a mock).
  const avgTurnaroundHours = useMemo(() => {
    const completed = (completedData?.content ?? []).filter(t => t.completedAt);
    if (completed.length === 0) return null;
    const totalHours = completed.reduce((sum, t) => {
      const start = new Date(t.requestedAt).getTime();
      const end = new Date(t.completedAt as string).getTime();
      return sum + (end - start) / (1000 * 60 * 60);
    }, 0);
    return totalHours / completed.length;
  }, [completedData]);

  const canManage = role === 'admin';
  const canCancel = role === 'admin' || role === 'doctor';

  return (
    <MainLayout searchPlaceholder="Search lab records...">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Laboratory Central</h1>
            <p className="text-sm text-gray-500 mt-1">Manage test requests, view results, and monitor lab operations.</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50">
              <Printer className="w-4 h-4" /> Print Barcodes
            </button>
            {(role === 'admin' || role === 'doctor') && (
              <button
                onClick={() => setShowNewRequest(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e]"
              >
                <Plus className="w-4 h-4" /> New Test Request
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left - Requests + Recent Results */}
          <div className="lg:col-span-2 space-y-5">
            {/* Requests (status-filterable) */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-yellow-500" />
                  <h3 className="font-bold text-gray-900">Test Requests</h3>
                </div>
                <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">
                  {data?.totalElements ?? 0} {statusLabel(activeTab)}
                </span>
              </div>

              {/* Status tabs */}
              <div className="flex gap-1 mb-4 border-b border-gray-100 pb-3 flex-wrap">
                {statusTabs.map(tab => (
                  <button
                    key={tab}
                    onClick={() => { setActiveTab(tab); setPage(0); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activeTab === tab ? 'bg-[#010211] text-white' : 'text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {statusLabel(tab)}
                  </button>
                ))}
              </div>

              {isLoading && (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
                </div>
              )}

              {!!error && !isLoading && (
                <p className="text-sm text-red-500 text-center py-8">
                  Failed to load lab tests. Check that the Laboratory Service is running on port 8083.
                </p>
              )}

              {!isLoading && !error && (data?.content.length ?? 0) === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">No {statusLabel(activeTab).toLowerCase()} tests.</p>
              )}

              {!isLoading && !error && (data?.content.length ?? 0) > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100">
                        {['Test Name', 'Patient', 'Requested', 'Action'].map(h => (
                          <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider pb-3 pr-4">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data!.content.map((test) => (
                        <tr key={test.id} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                          <td className="py-4 pr-4">
                            <p className="text-sm font-semibold text-gray-900">{test.testName}</p>
                            {test.notes && <p className="text-xs text-gray-400 truncate max-w-[200px]">{test.notes}</p>}
                          </td>
                          <td className="py-4 pr-4 text-sm text-gray-600">{test.patientId.slice(0, 8)}…</td>
                          <td className="py-4 pr-4 text-sm text-gray-600">{new Date(test.requestedAt).toLocaleDateString()}</td>
                          <td className="py-4 flex flex-wrap gap-3">
                            {test.status === 'COMPLETED' ? (
                              <button onClick={() => setViewReportTest(test)} className="text-xs text-[#010211] font-semibold hover:underline">
                                View Report
                              </button>
                            ) : (
                              <>
                                {canManage && (test.status === 'PENDING' || test.status === 'IN_PROGRESS') && (
                                  <button onClick={() => setRecordResultTest(test)} className="text-xs text-blue-600 font-semibold hover:underline">
                                    Record Result
                                  </button>
                                )}
                                {canCancel && (test.status === 'PENDING' || test.status === 'IN_PROGRESS') && (
                                  <button
                                    disabled={cancelling}
                                    onClick={() => cancelTest(test.id)}
                                    className="flex items-center gap-1 text-xs text-red-500 font-semibold hover:underline disabled:opacity-50"
                                  >
                                    <Ban className="w-3 h-3" /> Cancel
                                  </button>
                                )}
                                {test.status === 'CANCELLED' && (
                                  <span className="text-xs text-gray-400">No actions available</span>
                                )}
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Pagination */}
                  {data && data.totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                      <p className="text-sm text-gray-500">Page {data.number + 1} of {data.totalPages}</p>
                      <div className="flex gap-2">
                        <button
                          disabled={data.first}
                          onClick={() => setPage(p => Math.max(0, p - 1))}
                          className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                        >
                          Previous
                        </button>
                        <button
                          disabled={data.last}
                          onClick={() => setPage(p => p + 1)}
                          className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Recent Results */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-500" />
                  <h3 className="font-bold text-gray-900">Recent Results</h3>
                </div>
                <button onClick={() => { setActiveTab('COMPLETED'); setPage(0); }} className="text-xs font-semibold text-[#010211] hover:underline">
                  View All
                </button>
              </div>

              {(completedData?.content.length ?? 0) === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">No completed results yet.</p>
              ) : (
                <div className="space-y-3">
                  {completedData!.content.map((result) => (
                    <div key={result.id} className="flex items-center gap-4 p-4 rounded-xl border border-green-100 bg-green-50/30">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-green-100">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900">{result.testName}</p>
                        <p className="text-xs text-gray-500 truncate">
                          Patient: {result.patientId.slice(0, 8)}… • Completed: {result.completedAt ? new Date(result.completedAt).toLocaleDateString() : '—'}
                        </p>
                      </div>
                      <button onClick={() => setViewReportTest(result)} className="flex items-center gap-1.5 text-xs font-semibold text-[#010211] hover:underline flex-shrink-0">
                        View Report
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right - Lab Statistics (derived from real data) */}
          <div>
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp className="w-5 h-5 text-[#010211]" />
                <h3 className="font-bold text-gray-900">Lab Statistics</h3>
              </div>

              <div className="mb-5">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Total Throughput</p>
                <div className="flex items-end gap-2">
                  <p className="text-3xl font-bold text-gray-900">{countsLoading ? '—' : totalThroughput}</p>
                </div>
                <p className="text-xs text-gray-400">Tests across all statuses</p>
              </div>

              <div className="mb-5">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Avg Turnaround Time</p>
                <p className="text-xl font-bold text-gray-900">
                  {avgTurnaroundHours === null ? '—' : avgTurnaroundHours < 1
                    ? `${Math.round(avgTurnaroundHours * 60)} mins`
                    : `${avgTurnaroundHours.toFixed(1)} hrs`}
                </p>
                <p className="text-xs text-gray-400">Based on the most recently completed tests</p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">Status Breakdown</p>
                {countsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                  </div>
                ) : (
                  statusTabs.map(tab => {
                    const count = counts[tab];
                    const pct = totalThroughput > 0 ? Math.round((count / totalThroughput) * 100) : 0;
                    const color = tab === 'PENDING' ? 'bg-yellow-400' : tab === 'IN_PROGRESS' ? 'bg-blue-500' : tab === 'COMPLETED' ? 'bg-green-500' : 'bg-red-400';
                    return (
                      <div key={tab} className="mb-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-semibold text-gray-600">{statusLabel(tab)}</span>
                          <span className="text-sm font-bold text-gray-700">{count}</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full">
                          <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showNewRequest && <NewTestRequestModal onClose={() => setShowNewRequest(false)} />}
      {recordResultTest && <RecordResultModal test={recordResultTest} onClose={() => setRecordResultTest(null)} />}
      {viewReportTest && <ViewReportModal test={viewReportTest} onClose={() => setViewReportTest(null)} />}
    </MainLayout>
  );
};

export default Laboratory;
