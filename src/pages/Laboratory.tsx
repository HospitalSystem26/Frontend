import React, { useState, useEffect } from 'react';
import { Printer, Plus, AlertTriangle, CheckCircle, TrendingUp, Edit, Trash2, X, XCircle } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { LAB_API, authFetch } from '../services/api';
import { BackendLabTest, PaginatedResponse, ApiResponse } from '../types';

// Match backend TestStatus enum
const statusStyles: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const shortId = (id: string) => id?.split('-')[0]?.toUpperCase() || '';

// Map frontend roles to backend roles
const getBackendRole = (role: string | null) => {
  if (role === 'lab_technician') return 'LAB_TECHNICIAN';
  if (role === 'admin') return 'ADMIN';
  if (role === 'doctor') return 'DOCTOR';
  if (role === 'patient') return 'PATIENT';
  if (role === 'nurse') return 'NURSE';
  return role?.toUpperCase() || '';
};

const Laboratory: React.FC = () => {
  const { role, user } = useAuth();
  const backendRole = getBackendRole(role);
  
  const isAdmin = role === 'admin';
  const isDoctor = role === 'doctor';
  const isLabTech = role === 'lab_technician';
  
  const canCreate = isAdmin || isDoctor;
  const canUpdateResult = isAdmin || isLabTech;
  const canCancel = isAdmin || isDoctor;
  const canDelete = isAdmin;

  const [activeTests, setActiveTests] = useState<BackendLabTest[]>([]);
  const [completedTests, setCompletedTests] = useState<BackendLabTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modals
  const [isNewTestModalOpen, setIsNewTestModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<BackendLabTest | null>(null);

  // Form states
  const [testName, setTestName] = useState('');
  const [patientId, setPatientId] = useState('');
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState('');

  const fetchLabTests = async () => {
    setLoading(true);
    setError(null);
    try {
      let endpoint = `${LAB_API}/labtests?page=0&size=100`;
      let tests: BackendLabTest[] = [];
      
      // If patient, get only their tests
      if (role === 'patient' && user?.id) {
        endpoint = `${LAB_API}/labtests/patient/${user.id}`;
        const data = await authFetch(endpoint);
        // For patient endpoint, it returns List<LabTestResponse> not Page
        tests = Array.isArray(data) ? data : data.content || [];
      } 
      // If doctor, get only their tests
      else if (role === 'doctor' && user?.id) {
        endpoint = `${LAB_API}/labtests/doctor/${user.id}`;
        const data = await authFetch(endpoint);
        tests = Array.isArray(data) ? data : data.content || [];
      } 
      // Admin, Nurse, Lab Tech - get all with pagination
      else {
        const response: ApiResponse<PaginatedResponse<BackendLabTest>> = await authFetch(endpoint);
        tests = response.data?.content || [];
      }
      
      // Now filter with proper typing
      setActiveTests(tests.filter((t: BackendLabTest) => t.status === 'PENDING' || t.status === 'IN_PROGRESS'));
      setCompletedTests(tests.filter((t: BackendLabTest) => t.status === 'COMPLETED' || t.status === 'CANCELLED'));
    } catch (err) {
      console.error('Failed to fetch lab tests', err);
      setError('Failed to load lab tests. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLabTests();
  }, [role, user?.id]);

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await authFetch(`${LAB_API}/labtests`, {
        method: 'POST',
        body: JSON.stringify({ 
          testName, 
          patientId, 
          notes,
          priority: 'ROUTINE' // Optional: can be STAT, URGENT, ROUTINE
        }),
      });
      setIsNewTestModalOpen(false);
      // Reset form
      setTestName('');
      setPatientId('');
      setNotes('');
      await fetchLabTests();
    } catch (err) {
      setError('Failed to create test request. Verify the Patient UUID is valid.');
      console.error(err);
    }
  };

  const handleUpdateResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTest) return;
    setError(null);
    try {
      await authFetch(`${LAB_API}/labtests/${selectedTest.id}`, {
        method: 'PUT',
        body: JSON.stringify({ 
          result, 
          notes,
          status: 'COMPLETED' // Automatically mark as completed when result is added
        }),
      });
      setIsUpdateModalOpen(false);
      setResult('');
      setNotes('');
      await fetchLabTests();
    } catch (err) {
      setError('Failed to update result.');
      console.error(err);
    }
  };

  const handleCancelTest = async () => {
    if (!selectedTest) return;
    setError(null);
    try {
      await authFetch(`${LAB_API}/labtests/${selectedTest.id}/cancel`, { 
        method: 'PUT' 
      });
      setIsCancelModalOpen(false);
      await fetchLabTests();
    } catch (err) {
      setError('Failed to cancel test.');
      console.error(err);
    }
  };

  const handleDeleteTest = async () => {
    if (!selectedTest) return;
    setError(null);
    try {
      await authFetch(`${LAB_API}/labtests/${selectedTest.id}`, { 
        method: 'DELETE' 
      });
      setIsDeleteModalOpen(false);
      await fetchLabTests();
    } catch (err) {
      setError('Failed to delete test.');
      console.error(err);
    }
  };

  return (
    <MainLayout searchPlaceholder="Search lab records...">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Laboratory Central</h1>
            <p className="text-sm text-gray-500 mt-1">
              {role === 'patient' ? 'View your lab test results' : 
               role === 'doctor' ? 'Manage your patients\' lab requests' : 
               'Manage test requests, view results, and monitor lab operations.'}
            </p>
          </div>
          <div className="flex gap-3">
            {error && (
              <div className="flex items-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg text-sm">
                <AlertTriangle className="w-4 h-4" />
                {error}
              </div>
            )}
            <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-not-allowed opacity-50">
              <Printer className="w-4 h-4" /> Print Barcodes
            </button>
            {canCreate && (
              <button 
                onClick={() => { setTestName(''); setPatientId(''); setNotes(''); setError(null); setIsNewTestModalOpen(true); }}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e]"
              >
                <Plus className="w-4 h-4" /> New Test Request
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-6">
            {/* Left - Pending Requests + Recent Results */}
            <div className="col-span-2 space-y-5">
              {/* Active Requests */}
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-yellow-500" />
                    <h3 className="font-bold text-gray-900">Active Requests</h3>
                  </div>
                  <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">{activeTests.length} Active</span>
                </div>

                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {['Patient', 'Test Type', 'Status', 'Requested By'].map(h => (
                        <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider pb-3 pr-4">{h}</th>
                      ))}
                      <th className="text-right text-[10px] font-bold text-gray-400 uppercase tracking-wider pb-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeTests.map((req) => (
                      <tr key={req.id} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                        <td className="py-4 pr-4">
                          <p className="text-sm font-semibold text-gray-900">Patient #{shortId(req.patientId)}</p>
                        </td>
                        <td className="py-4 pr-4 text-sm text-gray-700">{req.testName}</td>
                        <td className="py-4 pr-4">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statusStyles[req.status]}`}>
                            ● {req.status?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-4 pr-4 text-sm text-gray-600">Dr #{shortId(req.doctorId)}</td>
                        <td className="py-4 text-right space-x-2">
                          {canUpdateResult && req.status !== 'COMPLETED' && req.status !== 'CANCELLED' && (
                            <button 
                              onClick={() => { setSelectedTest(req); setResult(req.result || ''); setNotes(req.notes || ''); setError(null); setIsUpdateModalOpen(true); }}
                              className="text-xs text-blue-600 font-semibold hover:underline"
                            >
                              Update Result
                            </button>
                          )}
                          {canCancel && req.status === 'PENDING' && (
                            <button 
                              onClick={() => { setSelectedTest(req); setError(null); setIsCancelModalOpen(true); }}
                              className="text-xs text-orange-600 font-semibold hover:underline"
                            >
                              Cancel
                            </button>
                          )}
                          {canDelete && (
                            <button 
                              onClick={() => { setSelectedTest(req); setError(null); setIsDeleteModalOpen(true); }}
                              className="text-xs text-red-600 font-semibold hover:underline"
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {activeTests.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-sm text-gray-500">No active tests.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Completed/Recent Results */}
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-blue-500" />
                    <h3 className="font-bold text-gray-900">Completed & Cancelled Tests</h3>
                  </div>
                  <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">{completedTests.length} Records</span>
                </div>
                <div className="space-y-3">
                  {completedTests.map((test) => (
                    <div key={test.id} className={`flex items-center gap-4 p-4 rounded-xl border ${test.status === 'CANCELLED' ? 'border-red-100 bg-red-50/30' : 'border-green-100 bg-green-50/30'}`}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${test.status === 'CANCELLED' ? 'bg-red-100' : 'bg-green-100'}`}>
                        {test.status === 'CANCELLED' ? <XCircle className="w-5 h-5 text-red-500" /> : <CheckCircle className="w-5 h-5 text-green-500" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-sm font-bold text-gray-900">{test.testName}</p>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${test.status === 'CANCELLED' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                            {test.status?.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          Patient #{shortId(test.patientId)} • Ordered by Dr #{shortId(test.doctorId)}
                          {test.completedAt && ` • Completed: ${new Date(test.completedAt).toLocaleString()}`}
                        </p>
                        {test.result && <p className="text-sm mt-2 text-gray-800"><strong>Result:</strong> {test.result}</p>}
                      </div>
                      {canDelete && (
                        <div className="text-right">
                          <button 
                            onClick={() => { setSelectedTest(test); setError(null); setIsDeleteModalOpen(true); }}
                            className="px-3 py-1.5 border border-red-200 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                  {completedTests.length === 0 && (
                    <p className="text-center text-sm text-gray-500 py-4">No completed tests.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Right - Lab Statistics (Static Placeholder) */}
            <div className="opacity-70 relative">
              <div className="absolute top-2 right-2 px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-bold rounded-full z-10">COMING SOON</div>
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
        )}
      </div>

      {/* New Test Modal */}
      {isNewTestModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">New Lab Test Request</h3>
              <button onClick={() => setIsNewTestModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTest} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Test Name</label>
                <input required type="text" value={testName} onChange={e => setTestName(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" placeholder="e.g. Complete Blood Count" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Patient UUID</label>
                <input required type="text" value={patientId} onChange={e => setPatientId(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" placeholder="Valid UUID required" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Notes (Optional)</label>
                <input type="text" value={notes} onChange={e => setNotes(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" />
              </div>
              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-2 rounded-lg">{error}</div>
              )}
              <div className="pt-2 flex justify-end gap-2 border-t border-gray-100">
                <button type="button" onClick={() => setIsNewTestModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg">Create Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Result Modal */}
      {isUpdateModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Update Lab Result</h3>
              <button onClick={() => setIsUpdateModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateResult} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Test: {selectedTest?.testName}</label>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Result Summary</label>
                <textarea required value={result} onChange={e => setResult(e.target.value)} rows={3} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" placeholder="Enter findings..." />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Additional Notes (Optional)</label>
                <input type="text" value={notes} onChange={e => setNotes(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" />
              </div>
              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-2 rounded-lg">{error}</div>
              )}
              <div className="pt-2 flex justify-end gap-2 border-t border-gray-100">
                <button type="button" onClick={() => setIsUpdateModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg">Save Result</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Test Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Cancel Test Request?</h3>
            <p className="text-sm text-gray-500 mb-6">Are you sure you want to cancel {selectedTest?.testName}? The lab will be notified.</p>
            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-2 rounded-lg mb-4">{error}</div>
            )}
            <div className="flex justify-center gap-3">
              <button onClick={() => setIsCancelModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all">Go Back</button>
              <button onClick={handleCancelTest} className="px-4 py-2 text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-all">Yes, Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Record?</h3>
            <p className="text-sm text-gray-500 mb-6">This will permanently remove the lab test record from the system. This cannot be undone.</p>
            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-2 rounded-lg mb-4">{error}</div>
            )}
            <div className="flex justify-center gap-3">
              <button onClick={() => setIsDeleteModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all">Cancel</button>
              <button onClick={handleDeleteTest} className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-all">Delete</button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default Laboratory;