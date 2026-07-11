import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Plus, ChevronRight, MoreHorizontal, FileText, ChevronDown, Check, FlaskConical } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import StatusBadge from '../components/common/StatusBadge';
import { mockDoctorSchedule } from '../data/mockData';
import { useAuth } from '../hooks/useAuth';
import { useMyDoctorProfile } from '../store/mutations/useDoctors';
import { useLabTestsByDoctor } from '../store/mutations/useLab';
import { LabTestStatus } from '../types';

const statusOptions: ('All' | LabTestStatus)[] = ['All', 'PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

const timelineDotColor = (status: string) =>
  status === 'Checked In' ? 'bg-green-500' : status === 'Waiting' ? 'bg-purple-500' : 'bg-red-500';

const DoctorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = localStorage.getItem('userId') ?? undefined;

  // NOTE: the lab service records `doctorId` as the auth-service userId of
  // whoever created the test (see LabTestController#createLabTest), not the
  // doctor-service's internal doctor.id — so we query by the raw userId.
  const { data: myProfile } = useMyDoctorProfile(true);
  const { data: labTests, isLoading: labLoading, error: labError } = useLabTestsByDoctor(userId);

  const [scheduleView, setScheduleView] = useState<'List View' | 'Timeline'>('List View');
  const [statusFilter, setStatusFilter] = useState<'All' | LabTestStatus>('All');
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);

  const displayName = myProfile?.fullName ?? user?.name ?? 'Doctor';

  const pendingCount = useMemo(
    () => (labTests ?? []).filter(t => t.status === 'PENDING').length,
    [labTests]
  );

  // "Assigned Patients" — distinct patients this doctor has ordered lab tests for.
  const assignedPatients = useMemo(() => {
    const seen = new Map<string, string>();
    (labTests ?? []).forEach(t => {
      if (!seen.has(t.patientId)) seen.set(t.patientId, t.testName);
    });
    return Array.from(seen.entries()).slice(0, 6).map(([patientId, testName]) => ({ patientId, testName }));
  }, [labTests]);

  const filteredLabTests = (labTests ?? []).filter(
    t => statusFilter === 'All' || t.status === statusFilter
  );

  return (
    <MainLayout searchPlaceholder="Search patients, records, or labs...">
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Good Morning, {displayName}</h1>
            <p className="text-sm text-gray-500 mt-1">
              You have {pendingCount} pending lab {pendingCount === 1 ? 'review' : 'reviews'}.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all">
              <Download className="w-4 h-4" /> <span className="hidden xs:inline">Daily Report</span><span className="xs:hidden">Report</span>
            </button>
            <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-all">
              <Plus className="w-4 h-4" /> <span className="hidden xs:inline">New Consultation</span><span className="xs:hidden">New</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-5">
            {/* Daily Schedule — appointment service isn't in scope yet, stays UI-only for now */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-900 text-lg">Daily Schedule</h3>
                <div className="flex gap-1">
                  {(['List View', 'Timeline'] as const).map(v => (
                    <button
                      key={v}
                      onClick={() => setScheduleView(v)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        scheduleView === v ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {scheduleView === 'List View' ? (
                <div className="space-y-3">
                  {mockDoctorSchedule.map((appt, i) => (
                    <div key={i} className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl border border-gray-100 hover:border-gray-200 transition-all">
                      <span className="text-sm font-semibold text-gray-500 w-16 sm:w-20 flex-shrink-0">{appt.time}</span>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        appt.status === 'Checked In' ? 'bg-green-100' :
                        appt.status === 'Waiting' ? 'bg-purple-100' : 'bg-red-100'
                      }`}>
                        {appt.status === 'Priority' ? (
                          <span className="text-red-500 font-bold text-lg">*</span>
                        ) : (
                          <FileText className={`w-5 h-5 ${appt.status === 'Waiting' ? 'text-purple-500' : 'text-green-500'}`} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{appt.patientName}</p>
                        <p className="text-xs text-gray-500 truncate">{appt.type}{appt.room ? ` • ${appt.room}` : ''}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="hidden sm:block"><StatusBadge status={appt.status} /></span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="relative pl-6">
                  <div className="absolute left-[7px] top-1 bottom-1 w-px bg-gray-200" />
                  {mockDoctorSchedule.map((appt, i) => (
                    <div key={i} className="relative pb-6 last:pb-0">
                      <span className={`absolute -left-6 top-1 w-3 h-3 rounded-full border-2 border-white ring-1 ring-gray-200 ${timelineDotColor(appt.status)}`} />
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold text-gray-500">{appt.time}</span>
                        <StatusBadge status={appt.status} dot />
                      </div>
                      <p className="font-semibold text-gray-900 text-sm">{appt.patientName}</p>
                      <p className="text-xs text-gray-500">{appt.type}{appt.room ? ` • ${appt.room}` : ''}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Medical Updates + Pending Lab Tests */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Medical Updates */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900">Medical Updates</h3>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-4">
                  <div className="border-l-4 border-blue-500 pl-3">
                    <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider mb-0.5">Research Alert</p>
                    <p className="text-sm font-semibold text-gray-900">New Protocol for Myocardial Infarction</p>
                    <p className="text-xs text-gray-500 mt-1">Review the updated triage flow for emergency cardiac admissions effective Monday.</p>
                    <p className="text-xs text-gray-400 mt-2">2 hours ago</p>
                  </div>
                  <div className="border-l-4 border-yellow-500 pl-3">
                    <p className="text-[10px] font-bold text-yellow-600 uppercase tracking-wider mb-0.5">Hospital Notice</p>
                    <p className="text-sm font-semibold text-gray-900">Surgical Wing Maintenance</p>
                    <p className="text-xs text-gray-500 mt-1">Theater B will be unavailable between 02:00 AM and 05:00 AM for sterilization cycles.</p>
                    <p className="text-xs text-gray-400 mt-2">5 hours ago</p>
                  </div>
                </div>
              </div>

              {/* Pending Lab Tests (real data) */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900">My Lab Test Requests</h3>

                  <div className="relative">
                    <button
                      onClick={() => setStatusMenuOpen(o => !o)}
                      className="flex items-center gap-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50 transition-colors"
                    >
                      {statusFilter === 'All' ? 'Filter by Status' : statusFilter}
                      <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${statusMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {statusMenuOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setStatusMenuOpen(false)} />
                        <div className="absolute right-0 top-full mt-1.5 w-40 bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-20">
                          {statusOptions.map(opt => (
                            <button
                              key={opt}
                              onClick={() => {
                                setStatusFilter(opt);
                                setStatusMenuOpen(false);
                              }}
                              className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                              {opt}
                              {statusFilter === opt && <Check className="w-3.5 h-3.5 text-[#010211]" />}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {labLoading && (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#010211]" />
                  </div>
                )}

                {!!labError && !labLoading && (
                  <p className="text-xs text-red-500 py-4 text-center">Failed to load lab tests. Please try again.</p>
                )}

                {!labLoading && !labError && (
                  <>
                    {/* Desktop/tablet mini-table */}
                    <div className="hidden sm:block space-y-1">
                      <div className="grid grid-cols-4 gap-2 pb-2 border-b border-gray-100">
                        {['TEST', 'PATIENT', 'STATUS', 'ACTION'].map(h => (
                          <p key={h} className="text-[10px] font-bold text-gray-400 uppercase">{h}</p>
                        ))}
                      </div>
                      {filteredLabTests.length === 0 ? (
                        <p className="text-xs text-gray-400 py-4 text-center">No lab tests match this filter.</p>
                      ) : (
                        filteredLabTests.slice(0, 5).map((t) => (
                          <div key={t.id} className="grid grid-cols-4 gap-2 py-3 border-b border-gray-50 items-center">
                            <p className="text-sm font-semibold text-gray-800 truncate">{t.testName}</p>
                            <p className="text-xs text-gray-500 truncate">{t.patientId.slice(0, 8)}…</p>
                            <StatusBadge status={t.status === 'IN_PROGRESS' ? 'In Progress' : t.status.charAt(0) + t.status.slice(1).toLowerCase()} dot />
                            <button
                              onClick={() => navigate('/laboratory')}
                              className="w-full py-1.5 rounded-lg text-xs font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all"
                            >
                              Review
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Mobile stacked cards */}
                    <div className="sm:hidden space-y-2">
                      {filteredLabTests.length === 0 ? (
                        <p className="text-xs text-gray-400 py-4 text-center">No lab tests match this filter.</p>
                      ) : (
                        filteredLabTests.slice(0, 5).map((t) => (
                          <div key={t.id} className="rounded-lg border border-gray-100 p-3">
                            <div className="flex items-center justify-between mb-1.5">
                              <p className="text-sm font-semibold text-gray-800">{t.testName}</p>
                              <StatusBadge status={t.status === 'IN_PROGRESS' ? 'In Progress' : t.status.charAt(0) + t.status.slice(1).toLowerCase()} dot />
                            </div>
                            <p className="text-xs text-gray-500 mb-2">Patient: {t.patientId.slice(0, 8)}…</p>
                            <button
                              onClick={() => navigate('/laboratory')}
                              className="w-full py-1.5 rounded-lg text-xs font-semibold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all"
                            >
                              Review
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Assigned Patients (derived from lab test orders) */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Assigned Patients</h3>
                <button onClick={() => navigate('/patients')} className="text-xs font-semibold text-[#010211] hover:underline">View All</button>
              </div>

              {labLoading && (
                <div className="flex items-center justify-center py-6">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#010211]" />
                </div>
              )}

              {!labLoading && assignedPatients.length === 0 && (
                <p className="text-xs text-gray-400 py-4 text-center">No patients on record yet.</p>
              )}

              {!labLoading && assignedPatients.length > 0 && (
                <div className="space-y-3">
                  {assignedPatients.map((p) => (
                    <div key={p.patientId} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        <span className="text-sm font-bold text-blue-700">{p.patientId.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">Patient {p.patientId.slice(0, 8)}…</p>
                        <p className="text-xs text-gray-400 truncate">Last order: {p.testName}</p>
                      </div>
                      <button className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0">
                        <FileText className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pending Requests (real data) */}
            <div className="bg-gray-900 rounded-xl p-4 sm:p-5 text-white">
              <h3 className="font-bold mb-4">Pending Requests</h3>

              {labLoading && (
                <div className="flex items-center justify-center py-6">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                </div>
              )}

              {!labLoading && pendingCount === 0 && (
                <p className="text-sm text-gray-400 mb-4">No pending lab requests right now.</p>
              )}

              {!labLoading && pendingCount > 0 && (
                <div className="space-y-3 mb-4">
                  {(labTests ?? []).filter(t => t.status === 'PENDING').slice(0, 2).map((t) => (
                    <div key={t.id} className="bg-gray-800 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <FlaskConical className="w-4 h-4 text-[#6FFBBE]" />
                        <p className="text-sm font-semibold">{t.testName}</p>
                      </div>
                      <p className="text-xs text-gray-400">Awaiting lab processing</p>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => navigate('/laboratory')}
                className="w-full py-2.5 bg-[#010211] rounded-lg text-sm font-semibold hover:bg-blue-800 transition-all"
              >
                Review All ({pendingCount})
              </button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default DoctorDashboard;
