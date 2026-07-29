import React, { useState, useEffect } from 'react';
import { Activity, CheckCircle, Clock, Search, Beaker, FileText, X } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { LAB_API, authFetch } from '../services/api';
import { BackendLabTest, PaginatedResponse, ApiResponse } from '../types';

const statusStyles: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const shortId = (id: string) => id?.split('-')[0]?.toUpperCase() || '';

const LabTechnicianDashboard: React.FC = () => {
  const { user } = useAuth();
  
  const [activeTests, setActiveTests] = useState<BackendLabTest[]>([]);
  const [completedTests, setCompletedTests] = useState<BackendLabTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modals
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<BackendLabTest | null>(null);

  // Form states
  const [result, setResult] = useState('');
  const [notes, setNotes] = useState('');

  const fetchLabTests = async () => {
    setLoading(true);
    setError(null);
    try {
      const endpoint = `${LAB_API}/labtests?page=0&size=100`;
      const response: ApiResponse<PaginatedResponse<BackendLabTest>> = await authFetch(endpoint);
      const tests = response.data?.content || [];
      
      const pendingAndInProgress = tests.filter((t: BackendLabTest) => t.status === 'PENDING' || t.status === 'IN_PROGRESS');
      
      // Sort oldest first
      pendingAndInProgress.sort((a, b) => new Date(a.requestedAt).getTime() - new Date(b.requestedAt).getTime());

      setActiveTests(pendingAndInProgress);
      setCompletedTests(tests.filter((t: BackendLabTest) => t.status === 'COMPLETED' || t.status === 'CANCELLED'));
    } catch (err) {
      console.error('Failed to fetch lab tests', err);
      setError('Failed to load lab tests. Please verify the laboratory service is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLabTests();
  }, []);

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
          status: 'COMPLETED'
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

  // Stats
  const pendingCount = activeTests.filter(t => t.status === 'PENDING').length;
  const inProgressCount = activeTests.filter(t => t.status === 'IN_PROGRESS').length;
  
  // Completed today
  const today = new Date().toDateString();
  const completedTodayCount = completedTests.filter(t => 
    t.status === 'COMPLETED' && new Date(t.completedAt || t.requestedAt).toDateString() === today
  ).length;

  return (
    <MainLayout searchPlaceholder="Search lab records by ID or patient...">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Lab Technician Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">
              Welcome back, {user?.name || 'Technician'}. Here is your prioritized worklist for today.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 px-4 py-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
            <Activity className="w-5 h-5" />
            {error}
          </div>
        )}

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Pending Tests</p>
              <h3 className="text-2xl font-bold text-gray-900">{pendingCount}</h3>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Beaker className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">In Progress</p>
              <h3 className="text-2xl font-bold text-gray-900">{inProgressCount}</h3>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Completed Today</p>
              <h3 className="text-2xl font-bold text-gray-900">{completedTodayCount}</h3>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Prioritized Worklist (Left Column) */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" /> Prioritized Worklist
                </h2>
                <span className="text-xs font-semibold px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full">Oldest First</span>
              </div>
              
              {loading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                </div>
              ) : activeTests.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <Beaker className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-lg font-medium text-gray-900">All caught up!</p>
                  <p className="text-sm mt-1">There are no pending or in-progress tests in the queue.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {activeTests.map((test) => (
                    <div key={test.id} className="p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-bold text-gray-900 text-lg">{test.testName}</h3>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${statusStyles[test.status]}`}>
                              {test.status?.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">
                            Requested: {new Date(test.requestedAt).toLocaleString()}
                          </p>
                        </div>
                        <button 
                          onClick={() => { 
                            setSelectedTest(test); 
                            setResult(test.result || ''); 
                            setNotes(test.notes || ''); 
                            setError(null); 
                            setIsUpdateModalOpen(true); 
                          }}
                          className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-semibold rounded-lg transition-colors"
                        >
                          Update Result
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 rounded-lg p-3">
                        <div>
                          <span className="text-gray-500 block text-xs uppercase tracking-wide font-semibold mb-0.5">Patient ID</span>
                          <span className="font-medium">{test.patientId}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 block text-xs uppercase tracking-wide font-semibold mb-0.5">Ordered By</span>
                          <span className="font-medium">Doctor #{shortId(test.doctorId)}</span>
                        </div>
                        {test.notes && (
                          <div className="col-span-2">
                            <span className="text-gray-500 block text-xs uppercase tracking-wide font-semibold mb-0.5">Doctor Notes</span>
                            <span className="text-gray-700 italic">"{test.notes}"</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recently Completed (Right Column) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden sticky top-6">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" /> Recently Completed
                </h2>
              </div>
              <div className="p-4 max-h-[600px] overflow-y-auto">
                {completedTests.length === 0 ? (
                   <p className="text-center text-sm text-gray-500 py-6">No recently completed tests.</p>
                ) : (
                  <div className="space-y-4">
                    {completedTests.slice(0, 10).map((test) => (
                      <div key={test.id} className="border border-gray-100 rounded-lg p-3 hover:border-gray-200 transition-colors">
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-bold text-gray-900 text-sm">{test.testName}</p>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${statusStyles[test.status]}`}>
                            {test.status?.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mb-2">Patient #{shortId(test.patientId)}</p>
                        {test.result && (
                          <div className="bg-gray-50 p-2 rounded text-xs text-gray-700 line-clamp-2">
                            {test.result}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Update Result Modal */}
      {isUpdateModalOpen && selectedTest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-gray-50/50">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Update Lab Result</h3>
                <p className="text-sm text-gray-500 mt-0.5">{selectedTest.testName} • Patient #{shortId(selectedTest.patientId)}</p>
              </div>
              <button onClick={() => setIsUpdateModalOpen(false)} className="text-gray-400 hover:text-gray-600 rounded-full p-1 hover:bg-gray-100 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateResult} className="p-5 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Result Findings <span className="text-red-500">*</span></label>
                <textarea 
                  required 
                  value={result} 
                  onChange={e => setResult(e.target.value)} 
                  rows={4} 
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" 
                  placeholder="Enter detailed test findings, values, and interpretations..." 
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Technician Notes (Optional)</label>
                <input 
                  type="text" 
                  value={notes} 
                  onChange={e => setNotes(e.target.value)} 
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" 
                  placeholder="Any internal notes regarding the sample or procedure..."
                />
              </div>
              
              <div className="bg-blue-50 rounded-lg p-4 flex gap-3 text-sm text-blue-800">
                <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p>Submitting this result will automatically mark the test as <strong>COMPLETED</strong> and make the results visible to the requesting doctor and patient.</p>
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-gray-100 mt-6">
                <button type="button" onClick={() => setIsUpdateModalOpen(false)} className="px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm">Submit Result</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default LabTechnicianDashboard;
