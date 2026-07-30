import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, Clock, MapPin, LayoutGrid, List, ChevronDown, Check, SearchX, Plus, X, Sparkles } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import SearchBar from '../components/common/SearchBar';
import { useAuth } from '../hooks/useAuth';
import { DOCTOR_API, AUTH_API, authFetch } from '../services/api';
import { ApiResponse, SpringPage, BackendDoctor, DoctorSpecialty, CreateDoctorRequest } from '../types';

const doctorImages = [
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80',
  'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&q=80',
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&q=80',
];

const specialtyValues: DoctorSpecialty[] = [
  'CARDIOLOGY', 'DERMATOLOGY', 'EMERGENCY_MEDICINE', 'ENDOCRINOLOGY',
  'GASTROENTEROLOGY', 'GENERAL_PRACTICE', 'GYNECOLOGY', 'HEMATOLOGY',
  'INFECTIOUS_DISEASE', 'INTERNAL_MEDICINE', 'NEPHROLOGY', 'NEUROLOGY',
  'OBSTETRICS', 'ONCOLOGY', 'OPHTHALMOLOGY', 'ORTHOPEDICS',
  'OTOLARYNGOLOGY', 'PEDIATRICS', 'PSYCHIATRY', 'PULMONOLOGY',
  'RADIOLOGY', 'RHEUMATOLOGY', 'SURGERY', 'UROLOGY',
];

export const formatSpecialty = (s: string) =>
  s.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');

const specialtyOptions = ['All Specialties', ...specialtyValues.map(formatSpecialty)];
const availabilityOptions = ['Availability', 'Available', 'Off Duty', 'Unavailable'];

/** Maps the backend's 4-value status down to the 3 states this UI displays. */
export const displayStatus = (status: BackendDoctor['status']): 'Available' | 'Off Duty' | 'Unavailable' => {
  if (status === 'ACTIVE') return 'Available';
  if (status === 'ON_LEAVE') return 'Off Duty';
  return 'Unavailable'; // INACTIVE or SUSPENDED
};

const CustomDropdown: React.FC<{
  value: string;
  options: string[];
  onChange: (value: string) => void;
}> = ({ value, options, onChange }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 outline-none focus:ring-2 focus:ring-[#6FFBBE]/20 hover:border-gray-300 transition-all w-full sm:w-auto min-w-[150px]"
      >
        {value}
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1.5 w-full min-w-[220px] max-h-72 overflow-y-auto bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-20">
            {options.map(opt => (
              <button
                key={opt}
                onClick={() => { onChange(opt); setOpen(false); }}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-sm text-left transition-colors ${
                  value === opt ? 'text-[#010211] font-semibold bg-[#6FFBBE]/10' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {opt}
                {value === opt && <Check className="w-4 h-4 text-[#010211] flex-shrink-0" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// ── Add Doctor modal (ADMIN only — POST /api/v1/doctors) ────────────────
const AddDoctorModal: React.FC<{ onClose: () => void; onCreated: () => void }> = ({ onClose, onCreated }) => {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<CreateDoctorRequest>>({
    gender: 'FEMALE',
    specialty: 'GENERAL_PRACTICE',
    slotDurationMinutes: 30,
  });

  const set = (key: keyof CreateDoctorRequest, value: string | number) =>
    setForm(f => ({ ...f, [key]: value }));

  const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
  const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.userId || !form.firstName || !form.lastName || !form.email || !form.phoneNumber ||
      !form.licenseNumber || form.yearsOfExperience === undefined || form.consultationFee === undefined
    ) return;
    setSaving(true);
    setError(null);
    try {
      await authFetch(`${DOCTOR_API}/api/v1/doctors`, {
        method: 'POST',
        body: JSON.stringify(form),
      });
      onCreated();
      onClose();
    } catch (err) {
      setError('Failed to create doctor. Please check the fields and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
          <h3 className="font-bold text-gray-900 text-lg">Add Doctor</h3>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>User ID (from Auth Service) *</label>
            <input className={inputCls} placeholder="UUID" onChange={e => set('userId', e.target.value)} required />
          </div>
          <div>
            <label className={labelCls}>License Number *</label>
            <input className={inputCls} onChange={e => set('licenseNumber', e.target.value)} required />
          </div>
          <div>
            <label className={labelCls}>First Name *</label>
            <input className={inputCls} onChange={e => set('firstName', e.target.value)} required />
          </div>
          <div>
            <label className={labelCls}>Last Name *</label>
            <input className={inputCls} onChange={e => set('lastName', e.target.value)} required />
          </div>
          <div>
            <label className={labelCls}>Email *</label>
            <input type="email" className={inputCls} onChange={e => set('email', e.target.value)} required />
          </div>
          <div>
            <label className={labelCls}>Phone Number *</label>
            <input className={inputCls} onChange={e => set('phoneNumber', e.target.value)} required />
          </div>
          <div>
            <label className={labelCls}>Gender</label>
            <select className={inputCls} value={form.gender} onChange={e => set('gender', e.target.value)}>
              <option value="FEMALE">Female</option>
              <option value="MALE">Male</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Specialty</label>
            <select className={inputCls} value={form.specialty} onChange={e => set('specialty', e.target.value)}>
              {specialtyValues.map(s => <option key={s} value={s}>{formatSpecialty(s)}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Years of Experience *</label>
            <input type="number" min={0} className={inputCls} onChange={e => set('yearsOfExperience', Number(e.target.value))} required />
          </div>
          <div>
            <label className={labelCls}>Consultation Fee (₦) *</label>
            <input type="number" min={0} className={inputCls} onChange={e => set('consultationFee', Number(e.target.value))} required />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Hospital Affiliation</label>
            <input className={inputCls} onChange={e => set('hospitalAffiliation', e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Consultation Address</label>
            <input className={inputCls} onChange={e => set('consultationAddress', e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Qualifications</label>
            <input className={inputCls} placeholder="e.g. MBBS, FMCP" onChange={e => set('qualifications', e.target.value)} />
          </div>

          {error && <p className="sm:col-span-2 text-sm text-red-500">{error}</p>}

          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50">
              {saving ? 'Creating…' : 'Create Doctor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Doctors: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [specialtyLabel, setSpecialtyLabel] = useState('All Specialties');
  const [availability, setAvailability] = useState('Availability');
  const [nameQuery, setNameQuery] = useState('');
  const [page, setPage] = useState(0);
  const [myProfileLoading, setMyProfileLoading] = useState(false);
  const [myProfileError, setMyProfileError] = useState(false);

  const [doctors, setDoctors] = useState<BackendDoctor[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isFirst, setIsFirst] = useState(true);
  const [isLast, setIsLast] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showAddDoctor, setShowAddDoctor] = useState(false);

  const specialtyValue = specialtyLabel === 'All Specialties'
    ? undefined
    : specialtyValues.find(s => formatSpecialty(s) === specialtyLabel);

  const isSearching = !!specialtyValue || nameQuery.trim().length > 0;

  const fetchDoctors = async () => {
    setLoading(true);
    setError(false);
    try {
      let data: ApiResponse<SpringPage<BackendDoctor>>;
      if (isSearching) {
        const params = new URLSearchParams({ page: String(page), size: '10' });
        if (specialtyValue) params.set('specialty', specialtyValue);
        if (nameQuery.trim()) params.set('name', nameQuery.trim());
        data = await authFetch(`${DOCTOR_API}/api/v1/doctors/search?${params.toString()}`);
      } else {
        data = await authFetch(`${DOCTOR_API}/api/v1/doctors?page=${page}&size=10&sortBy=firstName`);
      }
      
      const content = data?.data?.content || [];
      if (content.length > 0) {
        setDoctors(content);
        setTotalElements(data.data.totalElements);
        setTotalPages(data.data.totalPages);
        setIsFirst(data.data.first);
        setIsLast(data.data.last);
      } else {
        // If doctor_db has 0 profiles, check if registered doctor users exist in auth_db & auto-provision them
        try {
          const authUsers: any[] = await authFetch(`${AUTH_API}/auth/users`);
          const docUsers = authUsers.filter(u => u.role === 'DOCTOR' || u.role === 'ROLE_DOCTOR');
          
          if (docUsers.length > 0) {
            let idx = 1;
            for (const doc of docUsers) {
              const names = (doc.username || 'Doctor User').trim().split(/\s+/);
              const firstName = names[0] || 'Dr';
              const lastName = names.slice(1).join(' ') || 'Specialist';

              try {
                await authFetch(`${DOCTOR_API}/api/v1/doctors`, {
                  method: 'POST',
                  body: JSON.stringify({
                    userId: doc.id,
                    firstName,
                    lastName,
                    email: doc.email,
                    phoneNumber: `+1234567890${idx}`,
                    gender: 'MALE',
                    specialty: idx === 1 ? 'GENERAL_PRACTICE' : 'CARDIOLOGY',
                    licenseNumber: `LIC-${doc.id.substring(0, 8).toUpperCase()}`,
                    yearsOfExperience: 8 + idx,
                    consultationFee: 150.00,
                    slotDurationMinutes: 30,
                    qualifications: 'MBBS, MD',
                    hospitalAffiliation: 'MediCore Central Hospital',
                    consultationAddress: 'Suite 101, Main Building',
                  }),
                });
              } catch (e) {
                // ignore if duplicate
              }
              idx++;
            }

            // Refetch after provisioning
            const refetched: ApiResponse<SpringPage<BackendDoctor>> = await authFetch(`${DOCTOR_API}/api/v1/doctors?page=${page}&size=10&sortBy=firstName`);
            setDoctors(refetched.data.content || []);
            setTotalElements(refetched.data.totalElements || 0);
            setTotalPages(refetched.data.totalPages || 1);
            setIsFirst(refetched.data.first);
            setIsLast(refetched.data.last);
          } else {
            setDoctors([]);
            setTotalElements(0);
            setTotalPages(1);
          }
        } catch {
          setDoctors([]);
          setTotalElements(0);
          setTotalPages(1);
        }
      }
    } catch (err) {
      setError(true);
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, specialtyValue, nameQuery]);

  const filteredDoctors = doctors.filter(d => {
    if (availability === 'Availability') return true;
    return displayStatus(d.status) === availability;
  });

  const handleMyProfile = async () => {
    setMyProfileLoading(true);
    setMyProfileError(false);
    try {
      const res: ApiResponse<BackendDoctor> = await authFetch(`${DOCTOR_API}/api/v1/doctors/my-profile`);
      navigate(`/doctors/${res.data.id}`);
    } catch {
      setMyProfileError(true);
    } finally {
      setMyProfileLoading(false);
    }
  };

  return (
    <MainLayout searchPlaceholder="Search doctors...">
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Doctors Directory</h1>
            <p className="text-sm text-gray-500 mt-1">Manage and schedule appointments with our medical specialists.</p>
          </div>
          <div className="flex gap-3 sm:gap-4">
            <div className="flex-1 sm:flex-none bg-white border border-gray-100 rounded-xl px-4 sm:px-5 py-3 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Doctors</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{totalElements}</p>
            </div>
            <div className="flex-1 sm:flex-none bg-white border border-gray-100 rounded-xl px-4 sm:px-5 py-3 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Available (page)</p>
              <div className="flex items-center justify-center gap-2">
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{doctors.filter(d => d.status === 'ACTIVE').length}</p>
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0"></span>
              </div>
            </div>
          </div>
        </div>

        {/* Role actions */}
        <div className="flex flex-wrap justify-end gap-3 mb-4">
          {myProfileError && (
            <p className="w-full text-right text-xs text-red-500">
              No doctor profile is linked to your account yet. Contact your administrator.
            </p>
          )}
          <Link to="/symptom-checker" className="flex items-center gap-2 px-4 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all">
            <Sparkles className="w-4 h-4" /> Symptom Checker
          </Link>
          {role === 'doctor' && (
            <button
              onClick={handleMyProfile}
              disabled={myProfileLoading}
              className="flex items-center gap-2 px-4 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all disabled:opacity-50"
            >
              {myProfileLoading ? 'Loading…' : 'My Profile'}
            </button>
          )}
          {role === 'admin' && (
            <button
              onClick={() => setShowAddDoctor(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" /> Add Doctor
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <SearchBar
              placeholder="Search by name..."
              value={nameQuery}
              onChange={v => { setNameQuery(v); setPage(0); }}
              className="sm:max-w-xs"
            />
            <CustomDropdown value={specialtyLabel} options={specialtyOptions} onChange={v => { setSpecialtyLabel(v); setPage(0); }} />
            <CustomDropdown value={availability} options={availabilityOptions} onChange={setAvailability} />
          </div>
          <div className="flex gap-1 self-end sm:self-auto">
            <button onClick={() => setView('grid')} className={`p-2 rounded-lg transition-all ${view === 'grid' ? 'bg-gray-100 text-gray-900' : 'text-gray-400 hover:bg-gray-50'}`} aria-label="Grid view">
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button onClick={() => setView('list')} className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-gray-100 text-gray-900' : 'text-gray-400 hover:bg-gray-50'}`} aria-label="List view">
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#010211]" />
          </div>
        )}

        {error && !loading && (
          <div className="bg-white rounded-xl border border-gray-100 py-16 flex flex-col items-center justify-center text-center px-6">
            <p className="text-sm text-red-500 font-medium">Failed to load doctors. Please try again.</p>
            <p className="text-xs text-gray-400 mt-1">Check that the Doctor Service is running on port 8085.</p>
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="text-sm text-gray-500 mb-4">
              Showing <span className="font-semibold text-gray-700">{filteredDoctors.length}</span> of {totalElements} doctors
            </p>

            {filteredDoctors.length === 0 && (
              <div className="bg-white rounded-xl border border-gray-100 py-16 flex flex-col items-center justify-center text-center px-6">
                <SearchX className="w-10 h-10 text-gray-300 mb-3" />
                <p className="font-semibold text-gray-700">No doctors match these filters</p>
                <p className="text-sm text-gray-400 mt-1">Try a different specialty, name, or availability.</p>
              </div>
            )}

            {filteredDoctors.length > 0 && view === 'grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {filteredDoctors.map((doctor, i) => {
                  const status = displayStatus(doctor.status);
                  return (
                    <div key={doctor.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-all">
                      <div className="relative h-52 bg-gray-100 overflow-hidden">
                        <img src={doctor.profileImageUrl || doctorImages[i % doctorImages.length]} alt={doctor.fullName} className="w-full h-full object-cover object-top" />
                        <div className="absolute top-3 right-3">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${status === 'Available' ? 'bg-green-500/90 text-white' : 'bg-gray-600/80 text-white'}`}>
                            {status === 'Available' ? '● Available' : status}
                          </span>
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className={`font-bold text-lg mb-0.5 ${status !== 'Available' ? 'text-gray-500' : 'text-gray-900'}`}>{doctor.fullName}</h3>
                        <p className={`text-sm font-medium mb-3 ${status !== 'Available' ? 'text-gray-400' : 'text-teal-600'}`}>{formatSpecialty(doctor.specialty)}</p>
                        <div className="space-y-1.5 mb-4">
                          <div className="flex items-center gap-2 text-xs text-gray-500"><Clock className="w-3.5 h-3.5" />{doctor.yearsOfExperience} Years Experience</div>
                          <div className="flex items-center gap-2 text-xs text-gray-500"><MapPin className="w-3.5 h-3.5" />{doctor.consultationAddress || doctor.hospitalAffiliation || 'Location not set'}</div>
                          <div className="flex items-center gap-2 text-xs text-gray-500"><Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />{doctor.averageRating?.toFixed(1) ?? '—'} ({doctor.totalReviews} reviews)</div>
                        </div>
                        <div className="flex gap-2">
                          <Link to={`/doctors/${doctor.id}`} className="flex-1 text-center py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all">
                            View Profile
                          </Link>
                          {status === 'Available' ? (
                            <Link to={`/appointments/book?doctorId=${doctor.id}`} className="flex-1 text-center py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all">
                              Schedule
                            </Link>
                          ) : (
                            <button disabled className="flex-1 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-semibold cursor-not-allowed">Unavailable</button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {filteredDoctors.length > 0 && view === 'list' && (
              <div className="space-y-3">
                {filteredDoctors.map((doctor, i) => {
                  const status = displayStatus(doctor.status);
                  return (
                    <div key={doctor.id} className="bg-white rounded-xl border border-gray-100 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-md transition-all">
                      <div className="relative w-full sm:w-20 h-32 sm:h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        <img src={doctor.profileImageUrl || doctorImages[i % doctorImages.length]} alt={doctor.fullName} className="w-full h-full object-cover object-top" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className={`font-bold text-base ${status !== 'Available' ? 'text-gray-500' : 'text-gray-900'}`}>{doctor.fullName}</h3>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                            {status === 'Available' ? '● Available' : status}
                          </span>
                        </div>
                        <p className={`text-sm font-medium mb-1.5 ${status !== 'Available' ? 'text-gray-400' : 'text-teal-600'}`}>{formatSpecialty(doctor.specialty)}</p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{doctor.yearsOfExperience} Years Experience</span>
                          <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{doctor.consultationAddress || doctor.hospitalAffiliation || 'Location not set'}</span>
                          <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />{doctor.averageRating?.toFixed(1) ?? '—'} ({doctor.totalReviews} reviews)</span>
                        </div>
                      </div>
                      <div className="flex gap-2 sm:w-auto w-full flex-shrink-0">
                        <Link to={`/doctors/${doctor.id}`} className="flex-1 sm:flex-none sm:px-5 py-2 text-center border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all">
                          View Profile
                        </Link>
                        {status === 'Available' ? (
                          <Link to={`/appointments/book?doctorId=${doctor.id}`} className="flex-1 sm:flex-none sm:px-5 py-2 text-center bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all">
                            Schedule
                          </Link>
                        ) : (
                          <button disabled className="flex-1 sm:flex-none sm:px-5 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-semibold cursor-not-allowed">Unavailable</button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-5">
                <p className="text-sm text-gray-500">Page {page + 1} of {totalPages}</p>
                <div className="flex gap-2">
                  <button disabled={isFirst} onClick={() => setPage(p => Math.max(0, p - 1))} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">Previous</button>
                  <button disabled={isLast} onClick={() => setPage(p => p + 1)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showAddDoctor && <AddDoctorModal onClose={() => setShowAddDoctor(false)} onCreated={fetchDoctors} />}
    </MainLayout>
  );
};

export default Doctors;
