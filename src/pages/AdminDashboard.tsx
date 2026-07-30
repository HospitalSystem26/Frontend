import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import { UserPlus, Calendar, BedDouble, TrendingUp, TrendingDown, AlertCircle, Users, Activity, Package, FlaskConical, UserCheck, Loader2 } from 'lucide-react';
import { PATIENT_API, LAB_API, INVENTORY_API, APPOINTMENT_API, ADMISSIONS_API, BILLING_API, DOCTOR_API, authFetch } from '../services/api';

interface ActivityItem {
  id: string;
  type: 'patient' | 'lab' | 'inventory';
  title: string;
  desc: string;
  time: string;
  timestamp: number;
}

const MiniBar: React.FC<{ heights: number[] }> = ({ heights }) => (
  <div className="flex items-end gap-0.5 h-8">
    {heights.map((h, i) => (
      <div key={i} className="w-2 rounded-sm bg-blue-200" style={{ height: `${h}%` }} />
    ))}
  </div>
);

const LineSparkline: React.FC = () => (
  <svg width="80" height="32" viewBox="0 0 80 32" className="w-full max-w-[80px] h-8">
    <polyline points="0,28 16,20 32,22 48,12 64,16 80,8" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

const ActivityIcon: React.FC<{ type: ActivityItem['type'] }> = ({ type }) => {
  if (type === 'patient') return (
    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
      <UserCheck className="w-4 h-4" />
    </div>
  );
  if (type === 'lab') return (
    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
      <FlaskConical className="w-4 h-4" />
    </div>
  );
  return (
    <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
      <Package className="w-4 h-4" />
    </div>
  );
};

const formatTimeAgo = (dateStr?: string) => {
  if (!dateStr) return 'Recently';
  const time = new Date(dateStr).getTime();
  if (isNaN(time)) return 'Recently';
  const diffMinutes = Math.floor((Date.now() - time) / (1000 * 60));
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
};

const AdminDashboard: React.FC = () => {
  const [admissionTab, setAdmissionTab] = useState<'Monthly' | 'Weekly'>('Monthly');
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [liveStats, setLiveStats] = useState({
    totalPatients: '0',
    todayAppts: '0',
    activeAdmissions: '0',
    totalRevenue: '₦0.00',
    criticalCases: '0',
    activeStaff: '0'
  });

  useEffect(() => {
    const fetchRecentActivityAndStats = async () => {
      setLoadingActivity(true);
      const items: ActivityItem[] = [];

      let patientCount = 0;
      try {
        const res = await authFetch(`${PATIENT_API}/api/v1/patients?page=0&size=10`);
        const patients = res.content || (Array.isArray(res) ? res : []);
        patientCount = res.totalElements !== undefined ? res.totalElements : patients.length;
        patients.forEach((p: any) => {
          const ts = p.createdAt ? new Date(p.createdAt).getTime() : Date.now();
          items.push({
            id: `pat-${p.id}`,
            type: 'patient',
            title: `Patient Registered: ${p.firstName} ${p.lastName}`,
            desc: `Blood group: ${p.bloodGroup || 'N/A'} · Contact: ${p.contactNumber || 'N/A'}`,
            time: formatTimeAgo(p.createdAt),
            timestamp: ts,
          });
        });
      } catch (err) {
        console.warn('Could not fetch recent patients:', err);
      }

      let apptCount = 0;
      try {
        const res = await authFetch(`${APPOINTMENT_API}/api/v1/appointments?page=0&size=10`);
        apptCount = res.totalElements !== undefined ? res.totalElements : (res.content ? res.content.length : (Array.isArray(res) ? res.length : 0));
      } catch (err) {
        console.warn('Could not fetch appointments count:', err);
      }

      let admitCount = 0;
      try {
        const res = await authFetch(`${ADMISSIONS_API}/admissions/count?status=ADMITTED`);
        if (res && typeof res.count === 'number') admitCount = res.count;
      } catch (err) {
        console.warn('Could not fetch admissions count:', err);
      }

      let doctorCount = 0;
      try {
        const res = await authFetch(`${DOCTOR_API}/api/v1/doctors?page=0&size=10`);
        doctorCount = res.totalElements !== undefined ? res.totalElements : (res.content ? res.content.length : (Array.isArray(res) ? res.length : 0));
      } catch (err) {
        console.warn('Could not fetch doctors count:', err);
      }

      let totalRev = 0;
      try {
        const res = await authFetch(`${BILLING_API}/api/v1/billing/invoices?page=0&size=50`);
        const invoices = res.content || (Array.isArray(res) ? res : []);
        invoices.forEach((inv: any) => {
          if (inv.status === 'PAID' || inv.status === 'PARTIALLY_PAID') {
            totalRev += (inv.paidAmount || inv.totalAmount || inv.amount || 0);
          }
        });
      } catch (err) {
        console.warn('Could not fetch invoices revenue:', err);
      }

      setLiveStats({
        totalPatients: patientCount.toString(),
        todayAppts: apptCount.toString(),
        activeAdmissions: admitCount.toString(),
        totalRevenue: `₦${totalRev.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
        criticalCases: '0',
        activeStaff: doctorCount.toString()
      });

      try {
        const res = await authFetch(`${LAB_API}/labtests?page=0&size=5`);
        const labTests = res.content || (Array.isArray(res) ? res : []);
        labTests.forEach((t: any) => {
          const ts = t.createdAt ? new Date(t.createdAt).getTime() : Date.now();
          items.push({
            id: `lab-${t.id}`,
            type: 'lab',
            title: `Lab Test: ${t.testName}`,
            desc: `Status: ${t.status} · Patient ID: ${t.patientId?.substring(0, 8) || 'N/A'}...`,
            time: formatTimeAgo(t.createdAt),
            timestamp: ts,
          });
        });
      } catch (err) {
        console.warn('Could not fetch recent lab tests:', err);
      }

      try {
        const res = await authFetch(`${INVENTORY_API}/inventory?page=0&size=5`);
        const inventory = res.content || (Array.isArray(res) ? res : []);
        inventory.forEach((i: any) => {
          const ts = i.createdAt ? new Date(i.createdAt).getTime() : Date.now();
          items.push({
            id: `inv-${i.id}`,
            type: 'inventory',
            title: `Inventory Item: ${i.name}`,
            desc: `Category: ${i.category} · Stock: ${i.quantity} ${i.unit}`,
            time: formatTimeAgo(i.createdAt),
            timestamp: ts,
          });
        });
      } catch (err) {
        console.warn('Could not fetch recent inventory items:', err);
      }

      items.sort((a, b) => b.timestamp - a.timestamp);
      setActivities(items.slice(0, 7));
      setLoadingActivity(false);
    };

    fetchRecentActivityAndStats();
  }, []);

  return (
    <MainLayout searchPlaceholder="Search patients, medical records, or staff...">
      <div className="p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Executive Dashboard</h1>
            <div className="mt-3 sm:mt-4">
              <h2 className="text-lg sm:text-xl font-bold text-gray-800">Welcome back, Chief</h2>
              <p className="text-sm text-gray-500">Here is live activity from your active microservices.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:mt-2">
            <button className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all">
              <UserPlus className="w-4 h-4" /> <span>Register Patient</span>
            </button>
            <button className="flex items-center gap-2 px-3 sm:px-4 py-2.5 text-[#010211] rounded-lg text-sm font-semibold hover:bg-[#6FFBBE]/10 transition-all">
              <Calendar className="w-4 h-4" /> <span>Book Appointment</span>
            </button>
            <button className="flex items-center gap-2 px-3 sm:px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all">
              <BedDouble className="w-4 h-4" /> <span>Admit Patient</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingUp className="w-3.5 h-3.5 text-green-500" />
              <span className="text-xs font-semibold text-green-600">Active</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Patients</p>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">{liveStats.totalPatients}</p>
            <div className="mt-2"><MiniBar heights={[30, 50, 40, 60, 45, 70, 55]} /></div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingUp className="w-3.5 h-3.5 text-green-500" />
              <span className="text-xs font-semibold text-green-600">Active</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Appointments</p>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">{liveStats.todayAppts}</p>
            <div className="mt-2"><MiniBar heights={[40, 60, 50, 70, 55, 65, 80]} /></div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingDown className="w-3.5 h-3.5 text-green-500" />
              <span className="text-xs font-semibold text-green-600">Active</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Admitted Beds</p>
            <div className="flex items-baseline gap-1 mt-1">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{liveStats.activeAdmissions}</p>
              <span className="text-sm text-gray-400">/ 350</span>
            </div>
            <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: '12%' }} />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-1.5 mb-2">
              <TrendingUp className="w-3.5 h-3.5 text-green-500" />
              <span className="text-xs font-semibold text-green-600">Real-time</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Monthly Revenue</p>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">{liveStats.totalRevenue}</p>
            <div className="mt-2"><LineSparkline /></div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span className="text-[9px] font-bold px-1.5 py-0.5 bg-red-100 text-red-600 rounded-full uppercase">Critical</span>
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Critical Cases</p>
            <p className="text-2xl sm:text-3xl font-bold text-red-600 mt-1">{liveStats.criticalCases}</p>
            <p className="text-xs text-gray-400 mt-1">Monitoring triage</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
            <div className="mb-2">
              <Users className="w-4 h-4 text-gray-400" />
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active Staff</p>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">{liveStats.activeStaff}</p>
            <div className="flex -space-x-1.5 mt-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className={`w-6 h-6 rounded-full border-2 border-white ${['bg-blue-400', 'bg-green-400', 'bg-purple-400', 'bg-orange-400'][i]}`} />
              ))}
              <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center">
                <span className="text-[8px] font-bold text-gray-600">+12</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-bold text-gray-900">Patient Admission Trends</h3>
                  <p className="text-xs text-gray-500">Comparing monthly admissions across departments</p>
                </div>
                <div className="flex gap-1">
                  {['Monthly', 'Weekly'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setAdmissionTab(tab as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        admissionTab === tab ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-40 flex items-end gap-2 sm:gap-3 px-1 sm:px-2">
                {[
                  { month: 'JAN', h: 55 }, { month: 'FEB', h: 70 }, { month: 'MAR', h: 85, active: true },
                  { month: 'APR', h: 60 }, { month: 'MAY', h: 75 }, { month: 'JUN', h: 65 }
                ].map(({ month, h, active }) => (
                  <div key={month} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={`w-full rounded-t-md transition-all ${active ? "bg-[#010211]" : 'bg-blue-100'}`}
                      style={{ height: `${h}%` }}
                    />
                    <span className={`text-[10px] font-semibold ${active ? 'text-[#010211]' : 'text-gray-400'}`}>{month}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
                <h3 className="font-bold text-gray-900 mb-4">Department Load</h3>
                {[
                  { name: 'Cardiology', pct: 88, color: 'bg-blue-500' },
                  { name: 'Pediatrics', pct: 62, color: 'bg-green-500' },
                  { name: 'Neurology', pct: 45, color: 'bg-purple-500' },
                ].map(({ name, pct, color }) => (
                  <div key={name} className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">{name}</span>
                      <span className="text-sm font-semibold text-[#010211]">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full">
                      <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
                <h3 className="font-bold text-gray-900 mb-4">Quick Stats</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'AVG. STAY', value: '4.2 Days', color: 'text-gray-900' },
                    { label: 'ER WAIT', value: '12 Min', color: 'text-red-600' },
                    { label: 'PHARMACY', value: '98% Fill', color: 'text-green-600' },
                    { label: 'LAB TAT', value: '1.5 Hr', color: 'text-gray-900' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-gray-50 rounded-lg p-3">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">{label}</p>
                      <p className={`text-lg font-bold mt-0.5 ${color}`}>{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right - Live Activity Feed */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
                <div>
                  <h3 className="font-bold text-gray-900">Live Service Activity</h3>
                  <p className="text-[11px] text-gray-400">Merged events across microservices</p>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700">Real-Time</span>
              </div>

              {loadingActivity && (
                <div className="py-12 flex justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                </div>
              )}

              {!loadingActivity && activities.length === 0 && (
                <div className="py-8 text-center text-gray-400 text-xs">
                  No recent activity recorded across services.
                </div>
              )}

              {!loadingActivity && activities.length > 0 && (
                <div className="space-y-4">
                  {activities.map((item) => (
                    <div key={item.id} className="flex items-start gap-3">
                      <ActivityIcon type={item.type} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate">{item.title}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5 truncate">{item.desc}</p>
                        <p className="text-[10px] font-semibold text-gray-400 mt-1">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#010211] rounded-xl p-4 sm:p-5 text-white">
              <h3 className="font-bold mb-1">Upgrade Hospital Plan</h3>
              <p className="text-xs text-blue-200 mb-4">Unlock advanced AI diagnostics and multi-facility syncing.</p>
              <button className="px-4 py-2 bg-white text-[#010211] rounded-lg text-sm font-bold hover:bg-[#6FFBBE]/10 transition-all">
                Go Pro
              </button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default AdminDashboard;