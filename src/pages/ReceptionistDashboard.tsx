import React, { useState, useEffect } from 'react';
import { Users, Calendar, Activity, Search, Phone, FileText, ChevronRight, CreditCard, UserPlus, CalendarPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { APPOINTMENT_API, PATIENT_API, BILLING_API, authFetch } from '../services/api';
import { BackendAppointment, BackendPatient, BackendInvoice, PaginatedResponse, ApiResponse } from '../types';

const apptStatusStyles: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  CONFIRMED: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  NO_SHOW: 'bg-orange-100 text-orange-700',
  CHECKED_IN: 'bg-purple-100 text-purple-700',
};

const invoiceStatusStyles: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-700',
  ISSUED: 'bg-blue-100 text-blue-700',
  PAID: 'bg-green-100 text-green-700',
  PARTIALLY_PAID: 'bg-yellow-100 text-yellow-700',
  OVERDUE: 'bg-red-100 text-red-700',
  WAIVED: 'bg-purple-100 text-purple-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

const shortId = (id: string) => id?.split('-')[0]?.toUpperCase() || '';

const ReceptionistDashboard: React.FC = () => {
  const { user } = useAuth();
  
  const [appointments, setAppointments] = useState<BackendAppointment[]>([]);
  const [patients, setPatients] = useState<BackendPatient[]>([]);
  const [invoices, setInvoices] = useState<BackendInvoice[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [apptRes, patientRes, billingRes] = await Promise.all([
        authFetch(`${APPOINTMENT_API}/api/v1/appointments/admin/all?size=100`),
        authFetch(`${PATIENT_API}/api/v1/patients?page=0&size=100`),
        authFetch(`${BILLING_API}/api/v1/billing/admin/all?page=0&size=50`)
      ]);

      const allAppts: BackendAppointment[] = apptRes.data?.content || [];
      const allPatients: BackendPatient[] = patientRes.content || [];
      const allInvoices: BackendInvoice[] = billingRes.data?.content || [];

      // Filter appointments to today
      const todayStr = new Date().toISOString().split('T')[0];
      const todaysAppts = allAppts.filter(a => a.appointmentDate === todayStr);
      // Sort by time
      todaysAppts.sort((a, b) => a.startTime.localeCompare(b.startTime));
      
      setAppointments(todaysAppts);
      setPatients(allPatients);
      setInvoices(allInvoices);

    } catch (err) {
      console.error('Error fetching receptionist data', err);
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

  const pendingInvoices = invoices.filter(i => i.status === 'ISSUED' || i.status === 'OVERDUE' || i.status === 'PARTIALLY_PAID');

  return (
    <MainLayout searchPlaceholder="Search patients, invoices, appointments...">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Front Desk Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">
              Welcome back, {user?.name || 'Receptionist'}. Overview of today's schedule and operations.
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/patients" className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50">
              <UserPlus className="w-4 h-4" /> Register Patient
            </Link>
            <Link to="/appointments/book" className="flex items-center gap-2 px-4 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e]">
              <CalendarPlus className="w-4 h-4" /> Book Appointment
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 px-4 py-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
            <Activity className="w-5 h-5" />
            {error}
          </div>
        )}

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-semibold text-gray-500">Today's Appointments</p>
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-blue-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{appointments.length}</h3>
          </div>
          
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-semibold text-gray-500">Confirmed Appts</p>
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                <Users className="w-4 h-4 text-purple-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{appointments.filter(a => a.status === 'CONFIRMED').length}</h3>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-semibold text-gray-500">Total Patients</p>
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                <Users className="w-4 h-4 text-green-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{patients.length}</h3>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-semibold text-gray-500">Pending Invoices</p>
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-red-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{pendingInvoices.length}</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Today's Schedule (Left Column) */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" /> Today's Master Schedule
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
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="text-left text-xs font-bold text-gray-500 uppercase py-3 pl-6">Time</th>
                      <th className="text-left text-xs font-bold text-gray-500 uppercase py-3">Patient</th>
                      <th className="text-left text-xs font-bold text-gray-500 uppercase py-3">Provider</th>
                      <th className="text-left text-xs font-bold text-gray-500 uppercase py-3">Status</th>
                      <th className="text-right text-xs font-bold text-gray-500 uppercase py-3 pr-6">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appt) => (
                      <tr key={appt.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="py-4 pl-6 text-sm font-semibold text-gray-900">{appt.startTime.substring(0, 5)}</td>
                        <td className="py-4">
                          <p className="text-sm font-bold text-gray-900">{appt.patientName}</p>
                          <p className="text-xs text-gray-500">ID: {shortId(appt.patientId)}</p>
                        </td>
                        <td className="py-4">
                          <p className="text-sm text-gray-700 font-medium">Dr. {appt.doctorName}</p>
                          <p className="text-[10px] text-gray-500 uppercase">{appt.doctorSpecialty}</p>
                        </td>
                        <td className="py-4">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${apptStatusStyles[appt.status] || 'bg-gray-100 text-gray-700'}`}>
                            {appt.status?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-4 pr-6 text-right">
                          <Link to={`/appointments/${appt.id}`} className="text-blue-600 text-xs font-semibold hover:underline">View</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            
            {/* Pending Invoices / Billing */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-red-600" /> Pending Bills & Invoices
                </h2>
                <Link to="/billing" className="text-xs font-semibold text-blue-600 hover:underline">View All</Link>
              </div>
              
              {loading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                </div>
              ) : pendingInvoices.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <p className="text-sm font-medium">No pending invoices.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {pendingInvoices.slice(0, 5).map((invoice) => (
                    <div key={invoice.id} className="p-4 hover:bg-gray-50 flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold text-sm">
                          {invoice.patientName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 text-sm">{invoice.patientName}</h4>
                          <p className="text-xs text-gray-500">Inv #{invoice.invoiceNumber} • {new Date(invoice.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900 text-sm">
                          {invoice.currency} {invoice.amountDue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase mt-1 inline-block ${invoiceStatusStyles[invoice.status]}`}>
                          {invoice.status?.replace('_', ' ')}
                        </span>
                      </div>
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
                  <Users className="w-4 h-4 text-green-600" /> Patient Directory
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
              <div className="max-h-[600px] overflow-y-auto">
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
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-gray-900 text-sm">{patient.firstName} {patient.lastName}</h4>
                            <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                              <FileText className="w-3 h-3 text-gray-400" /> ID: {shortId(patient.id)}
                            </div>
                            {patient.contactNumber && (
                              <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                <Phone className="w-3 h-3 text-gray-400" /> {patient.contactNumber}
                              </div>
                            )}
                          </div>
                          <Link to="/appointments/book" className="p-1.5 text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition-colors" title="Book Appointment">
                            <CalendarPlus className="w-4 h-4" />
                          </Link>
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

export default ReceptionistDashboard;
