import React, { useState, useEffect } from 'react';
import { Users, Calendar, Activity, Search, Phone, FileText, ChevronRight, Beaker, Clock } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { APPOINTMENT_API, PATIENT_API, LAB_API, authFetch } from '../services/api';
import { BackendAppointment, BackendPatient, BackendLabTest, PaginatedResponse, ApiResponse } from '../types';

const statusStyles: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  NO_SHOW: 'bg-orange-100 text-orange-700',
  CHECKED_IN: 'bg-purple-100 text-purple-700',
};

const labStatusStyles: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const shortId = (id: string) => id?.split('-')[0]?.toUpperCase() || '';

const NurseDashboard: React.FC = () => {
  const { user } = useAuth();
  
  const [appointments, setAppointments] = useState<BackendAppointment[]>([]);
  const [patients, setPatients] = useState<BackendPatient[]>([]);
  const [labTests, setLabTests] = useState<BackendLabTest[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [apptRes, patientRes, labRes] = await Promise.all([
        authFetch(`${APPOINTMENT_API}/api/v1/appointments/admin/all?size=100`),
        authFetch(`${PATIENT_API}/api/v1/patients?page=0&size=100`),
        authFetch(`${LAB_API}/labtests?page=0&size=100`)
      ]);

      const allAppts: BackendAppointment[] = apptRes.data?.content || [];
      const allPatients: BackendPatient[] = patientRes.content || [];
      const allLabs: BackendLabTest[] = labRes.data?.content || [];

      // Filter appointments to today
      const todayStr = new Date().toISOString().split('T')[0];
      const todaysAppts = allAppts.filter(a => a.appointmentDate === todayStr);
      // Sort by time
      todaysAppts.sort((a, b) => a.startTime.localeCompare(b.startTime));
      
      setAppointments(todaysAppts);
      setPatients(allPatients);
      
      // Filter pending labs
      const pendingLabs = allLabs.filter(l => l.status === 'PENDING' || l.status === 'IN_PROGRESS');
      setLabTests(pendingLabs);

    } catch (err) {
      console.error('Error fetching nurse data', err);
      setError('Failed to load dashboard data. Ensure all services are running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredPatients = patients.filter(p => 
    p.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.contactNumber && p.contactNumber.includes(searchTerm))
  );

  return (
    <MainLayout searchPlaceholder="Search anywhere...">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Nurse Station</h1>
            <p className="text-sm text-gray-500 mt-1">
              Welcome back, {user?.name || 'Nurse'}. Here is your overview for today.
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
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Today's Appointments</p>
              <h3 className="text-2xl font-bold text-gray-900">{appointments.length}</h3>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Active Patients</p>
              <h3 className="text-2xl font-bold text-gray-900">{patients.length}</h3>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
              <Beaker className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500">Pending Lab Tests</p>
              <h3 className="text-2xl font-bold text-gray-900">{labTests.length}</h3>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Today's Appointments (Left Column) */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" /> Today's Appointments
                </h2>
                <span className="text-xs font-semibold px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full">{new Date().toLocaleDateString()}</span>
              </div>
              
              {loading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                </div>
              ) : appointments.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-lg font-medium text-gray-900">No appointments today</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {appointments.map((appt) => (
                    <div key={appt.id} className="p-5 hover:bg-gray-50 transition-colors flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-center w-16">
                          <p className="font-bold text-gray-900">{appt.startTime.substring(0, 5)}</p>
                        </div>
                        <div className="w-px h-10 bg-gray-200"></div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-gray-900">{appt.patientName}</h3>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${statusStyles[appt.status] || 'bg-gray-100 text-gray-700'}`}>
                              {appt.status?.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">
                            Dr. {appt.doctorName} • {appt.type === 'TELEMEDICINE' ? 'Telemedicine' : 'In-Person'}
                          </p>
                        </div>
                      </div>
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Pending Lab Tests Section */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Beaker className="w-5 h-5 text-yellow-600" /> Pending Lab Tests
                </h2>
              </div>
              
              {loading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                </div>
              ) : labTests.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <p className="text-sm font-medium">All tests are completed.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {labTests.map((test) => (
                    <div key={test.id} className="p-4 hover:bg-gray-50 flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm mb-0.5">{test.testName}</h4>
                        <p className="text-xs text-gray-500">Requested: {new Date(test.requestedAt).toLocaleString()}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${labStatusStyles[test.status]}`}>
                        {test.status?.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Patient Lookup (Right Column) */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden sticky top-6">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-green-600" /> Patient Lookup
                </h2>
              </div>
              <div className="p-4 border-b border-gray-100">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text" 
                    placeholder="Search patients..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>
              <div className="max-h-[500px] overflow-y-auto">
                {loading ? (
                  <div className="p-8 text-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900 mx-auto"></div>
                  </div>
                ) : filteredPatients.length === 0 ? (
                  <p className="text-center text-sm text-gray-500 py-6">No patients found.</p>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {filteredPatients.slice(0, 15).map((patient) => (
                      <div key={patient.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <h4 className="font-bold text-gray-900 text-sm">{patient.firstName} {patient.lastName}</h4>
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center gap-2 text-xs text-gray-600">
                            <FileText className="w-3 h-3 text-gray-400" />
                            <span>ID: {shortId(patient.id)}</span>
                          </div>
                          {patient.contactNumber && (
                            <div className="flex items-center gap-2 text-xs text-gray-600">
                              <Phone className="w-3 h-3 text-gray-400" />
                              <span>{patient.contactNumber}</span>
                            </div>
                          )}
                          {patient.bloodGroup && (
                            <div className="flex items-center gap-2 text-xs text-gray-600 mt-1">
                              <span className="inline-block px-1.5 py-0.5 bg-red-50 text-red-600 rounded font-semibold text-[10px]">Blood: {patient.bloodGroup}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default NurseDashboard;
