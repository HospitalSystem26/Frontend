import React, { useEffect, useState } from 'react';
import { SlidersHorizontal, Download, UserPlus, Eye, Pencil, MoreHorizontal, Users, BedDouble, AlertCircle, FlaskConical, X, Loader2, Trash } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { PATIENT_API, ADMISSIONS_API, AUTH_API, authFetch } from '../services/api';
import { ApiResponse, SpringPage, BackendPatient, PatientRequest } from '../types';
import SearchBar from '../components/common/SearchBar';

const statCards = [
  { icon: <Users className="w-6 h-6 text-gray-500" />, label: 'Total Patients', value: '2,842', sub: '+4.2% from last month', subColor: 'text-green-600', bg: 'bg-gray-50' },
  { icon: <BedDouble className="w-6 h-6 text-green-500" />, label: 'Currently Admitted', value: '128', sub: '82% Bed Occupancy Rate', subColor: 'text-gray-500', extra: <div className="mt-2 h-1 bg-green-200 rounded-full"><div className="h-full bg-green-500 rounded-full" style={{ width: '82%' }} /></div>, bg: 'bg-white' },
  { icon: <AlertCircle className="w-6 h-6 text-red-500" />, label: 'Critical Cases', value: '14', sub: 'Immediate attention required', subColor: 'text-red-500', bg: 'bg-white' },
  { icon: <FlaskConical className="w-6 h-6 text-red-400" />, label: 'Pending Results', value: '42', valueColor: 'text-red-600', sub: 'Lab workload high', subColor: 'text-gray-500', bg: 'bg-white' },
];

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';
const primaryBtn = 'px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50';

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/40" onClick={onClose} />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
        <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
        <button type="button" onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

const PatientModal: React.FC<{
  patient: BackendPatient | null;
  onClose: () => void;
  onDone: () => void;
}> = ({ patient, onClose, onDone }) => {
  const isEditing = !!patient;
  const [form, setForm] = useState<PatientRequest>({
    firstName: patient?.firstName || '',
    lastName: patient?.lastName || '',
    contactNumber: patient?.contactNumber || '',
    email: patient?.email || '',
    bloodGroup: patient?.bloodGroup || '',
    dateOfBirth: patient?.dateOfBirth || '',
    gender: patient?.gender || '',
    medicalHistory: patient?.medicalHistory || '',
    address: patient?.address || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (isEditing) {
        await authFetch(`${PATIENT_API}/api/v1/patients/${patient.id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
      } else {
        await authFetch(`${PATIENT_API}/api/v1/patients`, {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }
      onDone();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save patient');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <Modal title={isEditing ? 'Edit Patient' : 'Register New Patient'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className={labelCls}>First Name *</label><input required name="firstName" className={inputCls} value={form.firstName} onChange={handleChange} /></div>
          <div><label className={labelCls}>Last Name *</label><input required name="lastName" className={inputCls} value={form.lastName} onChange={handleChange} /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className={labelCls}>Contact Number *</label><input required name="contactNumber" className={inputCls} value={form.contactNumber} onChange={handleChange} /></div>
          <div><label className={labelCls}>Email *</label><input required type="email" name="email" className={inputCls} value={form.email} onChange={handleChange} /></div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Date of Birth</label>
            <input type="date" name="dateOfBirth" className={inputCls} value={form.dateOfBirth} onChange={handleChange} />
          </div>
          <div>
            <label className={labelCls}>Gender</label>
            <select name="gender" className={inputCls} value={form.gender} onChange={handleChange}>
              <option value="">Select...</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Blood Group</label>
            <select name="bloodGroup" className={inputCls} value={form.bloodGroup} onChange={handleChange}>
              <option value="">Select...</option>
              {['A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE'].map(bg => (
                <option key={bg} value={bg}>{bg.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls}>Address</label>
          <input name="address" className={inputCls} value={form.address} onChange={handleChange} />
        </div>
        <div>
          <label className={labelCls}>Medical History</label>
          <textarea rows={3} name="medicalHistory" className={inputCls} value={form.medicalHistory} onChange={handleChange} />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Cancel</button>
          <button type="submit" disabled={saving} className={primaryBtn}>
            {saving ? 'Saving...' : 'Save Patient'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

const DeleteModal: React.FC<{
  patient: BackendPatient;
  onClose: () => void;
  onDone: () => void;
}> = ({ patient, onClose, onDone }) => {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setSaving(true);
    setError(null);
    try {
      await authFetch(`${PATIENT_API}/api/v1/patients/${patient.id}`, { method: 'DELETE' });
      onDone();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to delete patient');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Delete Patient" onClose={onClose}>
      <p className="text-sm text-gray-600 mb-4">Are you sure you want to delete {patient.firstName} {patient.lastName}? This action cannot be undone.</p>
      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Cancel</button>
        <button type="button" onClick={handleDelete} disabled={saving} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-all disabled:opacity-50">
          {saving ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
};

const Patients: React.FC = () => {
  const [search, setSearch] = useState('');
  const [patients, setPatients] = useState<BackendPatient[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [isFirst, setIsFirst] = useState(true);
  const [isLast, setIsLast] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeAdmitsCount, setActiveAdmitsCount] = useState<number | null>(null);

  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BackendPatient | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BackendPatient | null>(null);

  const fetchPatients = async () => {
    setLoading(true);
    setError(false);
    try {
      const res: SpringPage<BackendPatient> = await authFetch(`${PATIENT_API}/api/v1/patients?page=${page}&size=50`);
      let list: BackendPatient[] = res.content || (Array.isArray(res) ? res : []);

      // Also merge registered PATIENT accounts from Auth system (e.g. anyiafavour15@gmail.com)
      try {
        const authUsers: any[] = await authFetch(`${AUTH_API}/auth/users`);
        const patientAuthUsers = authUsers.filter(u => u.role === 'PATIENT' || u.role === 'ROLE_PATIENT' || u.role === 'Patient');
        
        patientAuthUsers.forEach(u => {
          const exists = list.some(p => p.email && p.email.toLowerCase() === u.email.toLowerCase());
          if (!exists) {
            const rawName = u.username || u.email.split('@')[0];
            const parts = rawName.trim().split(/\s+/);
            list.push({
              id: u.id,
              firstName: parts[0] || 'Patient',
              lastName: parts.slice(1).join(' ') || '',
              email: u.email,
              contactNumber: u.phone || 'N/A',
              bloodGroup: 'A_POSITIVE' as any,
              dateOfBirth: u.createdAt ? u.createdAt.substring(0, 10) : '2026-07-29',
              gender: 'FEMALE' as any,
              medicalHistory: 'Registered Account',
              address: 'Lagos, Nigeria'
            });
          }
        });
      } catch (authErr) {
        console.warn('Could not merge auth patients:', authErr);
      }

      setPatients(list);
      setTotalPages(res.totalPages || 1);
      setTotalElements(list.length);
      setIsFirst(res.first ?? true);
      setIsLast(res.last ?? true);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveAdmits = async () => {
    try {
      const res = await authFetch(`${ADMISSIONS_API}/admissions/count?status=ADMITTED`);
      if (res && typeof res.count === 'number') {
        setActiveAdmitsCount(res.count);
      }
    } catch (err) {
      console.error('Failed to fetch active admissions count:', err);
    }
  };

  useEffect(() => {
    fetchPatients();
    fetchActiveAdmits();
    /* eslint-disable-next-line */
  }, [page]);

  const filtered = patients.filter(p =>
    (p.firstName + ' ' + p.lastName).toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase())
  );

  const resolvedStatCards = [
    { icon: <Users className="w-6 h-6 text-gray-500" />, label: 'Total Patients', value: loading ? '...' : totalElements.toString(), sub: '+4.2% from last month', subColor: 'text-green-600', bg: 'bg-gray-50' },
    { icon: <BedDouble className="w-6 h-6 text-green-500" />, label: 'Currently Admitted', value: activeAdmitsCount !== null ? activeAdmitsCount.toString() : '...', sub: 'Real-time admissions', subColor: 'text-gray-500', bg: 'bg-white' },
    { icon: <AlertCircle className="w-6 h-6 text-red-500" />, label: 'Critical Cases', value: '14', sub: 'Immediate attention required', subColor: 'text-red-500', bg: 'bg-white' },
    { icon: <FlaskConical className="w-6 h-6 text-red-400" />, label: 'Pending Results', value: '42', valueColor: 'text-red-600', sub: 'Lab workload high', subColor: 'text-gray-500', bg: 'bg-white' },
  ];

  return (
    <MainLayout searchPlaceholder="Search patients by name or email...">
      <div className="p-6">
        {/* Stat Cards (Mock Data - for visual continuity) */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {resolvedStatCards.map((card, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="mb-3">{card.icon}</div>
              <p className="text-sm text-gray-500 mb-1">{card.label}</p>
              <p className={`text-2xl font-bold ${'valueColor' in card ? card.valueColor : 'text-gray-900'}`}>{card.value}</p>
              <p className={`text-xs mt-1 ${card.subColor}`}>{card.sub}</p>
            </div>
          ))}
        </div>

        {/* Directory */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-bold text-gray-900">Patient Directory</h2>
              <SearchBar placeholder="Search patients..." value={search} onChange={setSearch} className="w-64" />
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                <SlidersHorizontal className="w-4 h-4" /> Smart Filters
              </button>
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                <Download className="w-4 h-4" /> Export CSV
              </button>
              <button onClick={() => setRegisterModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800">
                <UserPlus className="w-4 h-4" /> Register New Patient
              </button>
            </div>
          </div>

          {loading && <div className="flex items-center justify-center py-16"><Loader2 className="w-6 h-6 text-gray-400 animate-spin" /></div>}
          {error && !loading && (
            <div className="py-16 flex flex-col items-center text-center">
              <p className="text-sm text-red-500 font-medium">Failed to load patients.</p>
              <p className="text-xs text-gray-400 mt-1">Ensure Patient Service is running on port 8084.</p>
            </div>
          )}
          {!loading && !error && filtered.length === 0 && (
            <div className="py-16 flex flex-col items-center text-center">
              <p className="font-semibold text-gray-700">No patients found</p>
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['PATIENT PROFILE', 'EMAIL / CONTACT', 'GENDER & DOB', 'BLOOD GROUP', 'ACTIONS'].map(h => (
                      <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider py-3 pr-4 last:pr-0">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-200 to-blue-400 flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-bold text-white">{p.firstName.charAt(0)}{p.lastName.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{p.firstName} {p.lastName}</p>
                            <p className="text-xs text-gray-400 truncate w-32" title={p.id}>{p.id.split('-')[0]}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 pr-4 text-sm">
                        <p className="text-gray-900">{p.email}</p>
                        <p className="text-gray-500 text-xs">{p.contactNumber}</p>
                      </td>
                      <td className="py-4 pr-4 text-sm text-gray-600">
                        {p.gender ? (p.gender.charAt(0) + p.gender.slice(1).toLowerCase()) : 'N/A'}<br />
                        <span className="text-xs text-gray-400">{p.dateOfBirth || 'Unknown'}</span>
                      </td>
                      <td className="py-4 pr-4">
                        {p.bloodGroup ? (
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-50 text-red-700">
                            {p.bloodGroup.replace('_', ' ')}
                          </span>
                        ) : <span className="text-xs text-gray-400">-</span>}
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setEditTarget(p)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => setDeleteTarget(p)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">Page {page + 1} of {totalPages} · {totalElements} total</p>
                <div className="flex items-center gap-2">
                  <button disabled={isFirst} onClick={() => setPage(p => Math.max(0, p - 1))} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40">Prev</button>
                  <button disabled={isLast} onClick={() => setPage(p => p + 1)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40">Next</button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom row (Mock) */}
        <div className="grid grid-cols-2 gap-6 opacity-60 pointer-events-none">
          {/* Department Load Analysis */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-2">Department Load Analysis</h3>
                <p className="text-sm text-gray-500 mb-4">The Cardiology and Emergency departments are currently experiencing high patient intake volumes. Consider redirecting auxiliary staff to these sectors for the next 4-hour block.</p>
                <div className="flex gap-3">
                  <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">View Full Analytics</button>
                  <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">Download Report</button>
                </div>
              </div>
              <div className="flex items-end gap-1 h-16 flex-shrink-0">
                {[40, 60, 80, 55, 70, 90, 65].map((h, i) => (
                  <div key={i} className="w-3 rounded-sm bg-gray-200" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>

          {/* Hospital Capacity */}
          <div className="bg-gray-900 rounded-xl p-6 text-white">
            <h3 className="font-bold mb-1">Hospital Capacity</h3>
            <p className="text-xs text-gray-400 mb-5">Real-time bed availability tracking</p>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-gray-300">ICU Beds</span>
                  <span className="text-sm font-semibold text-purple-400">2/12 Left</span>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full"><div className="h-full bg-purple-500 rounded-full" style={{ width: '83%' }} /></div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-gray-300">General Ward</span>
                  <span className="text-sm font-semibold text-green-400">42/150 Left</span>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full"><div className="h-full bg-green-500 rounded-full" style={{ width: '72%' }} /></div>
              </div>
            </div>
            <button className="w-full mt-5 py-2.5 bg-gray-800 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-all">
              Manage Admissions
            </button>
          </div>
        </div>
      </div>
      
      {(registerModalOpen || editTarget) && (
        <PatientModal 
          patient={editTarget} 
          onClose={() => { setRegisterModalOpen(false); setEditTarget(null); }} 
          onDone={fetchPatients} 
        />
      )}
      {deleteTarget && (
        <DeleteModal 
          patient={deleteTarget} 
          onClose={() => setDeleteTarget(null)} 
          onDone={fetchPatients} 
        />
      )}
    </MainLayout>
  );
};

export default Patients;
