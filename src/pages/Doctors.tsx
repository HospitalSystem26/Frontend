import React, { useState } from 'react';
import {
  Star, Clock, MapPin, LayoutGrid, List, ChevronDown, Check, SearchX,
  X, Plus, Mail, Phone, Award, Building2, Loader2,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import SearchBar from '../components/common/SearchBar';
import { useAuth } from '../hooks/useAuth';
import {
  useDoctors, useDoctorSearch, useDoctorAvailability, useMyDoctorProfile, useCreateDoctor,
} from '../store/mutations/useDoctors';
import { DoctorResponse, DoctorSpecialty, CreateDoctorRequest } from '../types';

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

const formatSpecialty = (s: string) =>
  s.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');

const specialtyOptions = ['All Specialties', ...specialtyValues.map(formatSpecialty)];
const availabilityOptions = ['Availability', 'Available', 'Off Duty', 'Unavailable'];

/** Maps the backend's 4-value DoctorStatus down to the 3 states this UI displays. */
const displayStatus = (status: DoctorResponse['status']): 'Available' | 'Off Duty' | 'Unavailable' => {
  if (status === 'ACTIVE') return 'Available';
  if (status === 'ON_LEAVE') return 'Off Duty';
  return 'Unavailable'; // INACTIVE or SUSPENDED
};

// Small custom-styled dropdown — replaces native <select> so the open menu
// can actually be themed instead of falling back to OS-native styling.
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
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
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

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }> = ({
  title, onClose, children, wide,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/40" onClick={onClose} />
    <div className={`relative bg-white rounded-2xl shadow-2xl w-full ${wide ? 'max-w-2xl' : 'max-w-md'} max-h-[90vh] overflow-y-auto`}>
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

// ── Doctor profile detail modal ─────────────────────────────────────────
const DoctorProfileContent: React.FC<{ doctor: DoctorResponse }> = ({ doctor }) => (
  <>
    <div className="flex items-start gap-4 mb-5">
      <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden flex-shrink-0">
        <img
          src={doctor.profileImageUrl || doctorImages[0]}
          alt={doctor.fullName}
          className="w-full h-full object-cover"
        />
      </div>
      <div>
        <p className="font-semibold text-teal-600 text-sm">{formatSpecialty(doctor.specialty)}</p>
        <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          {doctor.averageRating?.toFixed(1) ?? '—'} ({doctor.totalReviews} reviews)
        </div>
      </div>
    </div>

    {doctor.bio && <p className="text-sm text-gray-600 mb-5">{doctor.bio}</p>}

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
      <div className="flex items-start gap-2"><Mail className="w-4 h-4 text-gray-400 mt-0.5" /><span className="text-gray-700">{doctor.email}</span></div>
      <div className="flex items-start gap-2"><Phone className="w-4 h-4 text-gray-400 mt-0.5" /><span className="text-gray-700">{doctor.phoneNumber}</span></div>
      <div className="flex items-start gap-2"><Award className="w-4 h-4 text-gray-400 mt-0.5" /><span className="text-gray-700">{doctor.yearsOfExperience} yrs experience · {doctor.qualifications || 'N/A'}</span></div>
      <div className="flex items-start gap-2"><Building2 className="w-4 h-4 text-gray-400 mt-0.5" /><span className="text-gray-700">{doctor.hospitalAffiliation || 'Independent'}</span></div>
      <div className="flex items-start gap-2"><MapPin className="w-4 h-4 text-gray-400 mt-0.5" /><span className="text-gray-700">{doctor.consultationAddress || 'Not specified'}</span></div>
      <div className="flex items-start gap-2 sm:col-span-2 pt-2 border-t border-gray-100">
        <span className="text-gray-500">Consultation fee:</span>
        <span className="font-semibold text-gray-900">₦{doctor.consultationFee.toLocaleString()}</span>
      </div>
    </div>
  </>
);

const DoctorProfileModal: React.FC<{ doctor: DoctorResponse; onClose: () => void }> = ({ doctor, onClose }) => (
  <Modal title={doctor.fullName} onClose={onClose} wide>
    <DoctorProfileContent doctor={doctor} />
  </Modal>
);

// ── Availability / schedule modal ───────────────────────────────────────
const ScheduleModal: React.FC<{ doctor: DoctorResponse; onClose: () => void }> = ({ doctor, onClose }) => {
  const { data, isLoading, error } = useDoctorAvailability(doctor.id);

  return (
    <Modal title={`${doctor.fullName} — Weekly Availability`} onClose={onClose}>
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
        </div>
      )}
      {!!error && <p className="text-sm text-red-500 py-4">Failed to load availability. Please try again.</p>}
      {data && data.length === 0 && (
        <p className="text-sm text-gray-500 py-4">No availability has been set for this doctor yet.</p>
      )}
      {data && data.length > 0 && (
        <div className="space-y-2">
          {data.filter(slot => slot.active).map(slot => (
            <div key={slot.id} className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg">
              <span className="text-sm font-semibold text-gray-800">{slot.dayOfWeek.charAt(0) + slot.dayOfWeek.slice(1).toLowerCase()}</span>
              <span className="text-sm text-gray-600">{slot.startTime.slice(0, 5)} – {slot.endTime.slice(0, 5)}</span>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
};

// ── My-profile modal (DOCTOR role) ──────────────────────────────────────
const MyProfileModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { data, isLoading, error, notProvisioned } = useMyDoctorProfile(true);

  return (
    <Modal title="My Doctor Profile" onClose={onClose} wide>
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
        </div>
      )}
      {notProvisioned && (
        <p className="text-sm text-gray-500 py-4">
          Your doctor profile has not been set up yet. Please contact your administrator.
        </p>
      )}
      {!!error && !notProvisioned && (
        <p className="text-sm text-red-500 py-4">Failed to load your profile. Please try again.</p>
      )}
      {data && <DoctorProfileContent doctor={data} />}
    </Modal>
  );
};

// ── Add doctor form modal (ADMIN role) ──────────────────────────────────
const AddDoctorModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { mutate, isPending, error } = useCreateDoctor();
  const [form, setForm] = useState<Partial<CreateDoctorRequest>>({
    gender: 'FEMALE',
    specialty: 'GENERAL_PRACTICE',
    slotDurationMinutes: 30,
  });

  const set = (key: keyof CreateDoctorRequest, value: string | number) =>
    setForm(f => ({ ...f, [key]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.userId || !form.firstName || !form.lastName || !form.email || !form.phoneNumber ||
      !form.licenseNumber || form.yearsOfExperience === undefined || form.consultationFee === undefined
    ) {
      return;
    }
    mutate(form as CreateDoctorRequest, { onSuccess: onClose });
  };

  const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
  const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';

  return (
    <Modal title="Add Doctor" onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

        {!!error && (
          <p className="sm:col-span-2 text-sm text-red-500">
            Failed to create doctor. Please check the fields and try again.
          </p>
        )}

        <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50"
          >
            {isPending ? 'Creating…' : 'Create Doctor'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

const Doctors: React.FC = () => {
  const { role } = useAuth();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [specialtyLabel, setSpecialtyLabel] = useState('All Specialties');
  const [availability, setAvailability] = useState('Availability');
  const [nameQuery, setNameQuery] = useState('');
  const [page, setPage] = useState(0);

  const [profileDoctor, setProfileDoctor] = useState<DoctorResponse | null>(null);
  const [scheduleDoctor, setScheduleDoctor] = useState<DoctorResponse | null>(null);
  const [showMyProfile, setShowMyProfile] = useState(false);
  const [showAddDoctor, setShowAddDoctor] = useState(false);

  const specialtyValue = specialtyLabel === 'All Specialties'
    ? undefined
    : specialtyValues.find(s => formatSpecialty(s) === specialtyLabel);

  const isSearching = !!specialtyValue || nameQuery.trim().length > 0;

  const listQuery = useDoctors(page, 10);
  const searchQuery = useDoctorSearch({
    specialty: specialtyValue,
    name: nameQuery.trim() || undefined,
    page,
    size: 10,
  });

  const activeQuery = isSearching ? searchQuery : listQuery;
  const { data, isLoading, error } = activeQuery;

  const doctors = data?.content ?? [];
  const filteredDoctors = doctors.filter(d => {
    if (availability === 'Availability') return true;
    return displayStatus(d.status) === availability;
  });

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
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{data?.totalElements ?? '—'}</p>
            </div>
            <div className="flex-1 sm:flex-none bg-white border border-gray-100 rounded-xl px-4 sm:px-5 py-3 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Available (page)</p>
              <div className="flex items-center justify-center gap-2">
                <p className="text-xl sm:text-2xl font-bold text-gray-900">
                  {doctors.filter(d => d.status === 'ACTIVE').length}
                </p>
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0"></span>
              </div>
            </div>
          </div>
        </div>

        {/* Role-specific actions */}
        {(role === 'admin' || role === 'doctor') && (
          <div className="flex justify-end gap-3 mb-4">
            {role === 'doctor' && (
              <button
                onClick={() => setShowMyProfile(true)}
                className="px-4 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all"
              >
                My Profile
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
        )}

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
            <button
              onClick={() => setView('grid')}
              className={`p-2 rounded-lg transition-all ${view === 'grid' ? 'bg-gray-100 text-gray-900' : 'text-gray-400 hover:bg-gray-50'}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-gray-100 text-gray-900' : 'text-gray-400 hover:bg-gray-50'}`}
              aria-label="List view"
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#010211]" />
          </div>
        )}

        {/* Error state */}
        {!!error && !isLoading && (
          <div className="bg-white rounded-xl border border-gray-100 py-16 flex flex-col items-center justify-center text-center px-6">
            <p className="text-sm text-red-500 font-medium">Failed to load doctors. Please try again.</p>
            <p className="text-xs text-gray-400 mt-1">Check that the Doctor Service is running on port 8085.</p>
          </div>
        )}

        {!isLoading && !error && (
          <>
            {/* Results count */}
            <p className="text-sm text-gray-500 mb-4">
              Showing <span className="font-semibold text-gray-700">{filteredDoctors.length}</span> of {data?.totalElements ?? 0} doctors
            </p>

            {/* Empty state */}
            {filteredDoctors.length === 0 && (
              <div className="bg-white rounded-xl border border-gray-100 py-16 flex flex-col items-center justify-center text-center px-6">
                <SearchX className="w-10 h-10 text-gray-300 mb-3" />
                <p className="font-semibold text-gray-700">No doctors match these filters</p>
                <p className="text-sm text-gray-400 mt-1">Try a different specialty, name, or availability.</p>
              </div>
            )}

            {/* Doctor Cards — Grid view */}
            {filteredDoctors.length > 0 && view === 'grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {filteredDoctors.map((doctor, i) => {
                  const status = displayStatus(doctor.status);
                  return (
                    <div key={doctor.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-all">
                      <div className="relative h-52 bg-gray-100 overflow-hidden">
                        <img
                          src={doctor.profileImageUrl || doctorImages[i % doctorImages.length]}
                          alt={doctor.fullName}
                          className="w-full h-full object-cover object-top"
                        />
                        <div className="absolute top-3 right-3">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            status === 'Available' ? 'bg-green-500/90 text-white' : 'bg-gray-600/80 text-white'
                          }`}>
                            {status === 'Available' ? '● Available' : status}
                          </span>
                        </div>
                      </div>

                      <div className="p-5">
                        <h3 className={`font-bold text-lg mb-0.5 ${status !== 'Available' ? 'text-gray-500' : 'text-gray-900'}`}>
                          {doctor.fullName}
                        </h3>
                        <p className={`text-sm font-medium mb-3 ${status !== 'Available' ? 'text-gray-400' : 'text-teal-600'}`}>
                          {formatSpecialty(doctor.specialty)}
                        </p>

                        <div className="space-y-1.5 mb-4">
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Clock className="w-3.5 h-3.5" />
                            {doctor.yearsOfExperience} Years Experience
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <MapPin className="w-3.5 h-3.5" />
                            {doctor.consultationAddress || doctor.hospitalAffiliation || 'Location not set'}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                            {doctor.averageRating?.toFixed(1) ?? '—'} ({doctor.totalReviews} reviews)
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => setProfileDoctor(doctor)}
                            className="flex-1 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all"
                          >
                            View Profile
                          </button>
                          {status === 'Available' ? (
                            <button
                              onClick={() => setScheduleDoctor(doctor)}
                              className="flex-1 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all"
                            >
                              Schedule
                            </button>
                          ) : (
                            <button disabled className="flex-1 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-semibold cursor-not-allowed">
                              Unavailable
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Doctor Cards — List view */}
            {filteredDoctors.length > 0 && view === 'list' && (
              <div className="space-y-3">
                {filteredDoctors.map((doctor, i) => {
                  const status = displayStatus(doctor.status);
                  return (
                    <div key={doctor.id} className="bg-white rounded-xl border border-gray-100 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-md transition-all">
                      <div className="relative w-full sm:w-20 h-32 sm:h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        <img
                          src={doctor.profileImageUrl || doctorImages[i % doctorImages.length]}
                          alt={doctor.fullName}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className={`font-bold text-base ${status !== 'Available' ? 'text-gray-500' : 'text-gray-900'}`}>
                            {doctor.fullName}
                          </h3>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {status === 'Available' ? '● Available' : status}
                          </span>
                        </div>
                        <p className={`text-sm font-medium mb-1.5 ${status !== 'Available' ? 'text-gray-400' : 'text-teal-600'}`}>
                          {formatSpecialty(doctor.specialty)}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{doctor.yearsOfExperience} Years Experience</span>
                          <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{doctor.consultationAddress || doctor.hospitalAffiliation || 'Location not set'}</span>
                          <span className="flex items-center gap-1.5">
                            <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                            {doctor.averageRating?.toFixed(1) ?? '—'} ({doctor.totalReviews} reviews)
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 sm:w-auto w-full flex-shrink-0">
                        <button
                          onClick={() => setProfileDoctor(doctor)}
                          className="flex-1 sm:flex-none sm:px-5 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all"
                        >
                          View Profile
                        </button>
                        {status === 'Available' ? (
                          <button
                            onClick={() => setScheduleDoctor(doctor)}
                            className="flex-1 sm:flex-none sm:px-5 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all"
                          >
                            Schedule
                          </button>
                        ) : (
                          <button disabled className="flex-1 sm:flex-none sm:px-5 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-semibold cursor-not-allowed">
                            Unavailable
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="flex items-center justify-between mt-5">
                <p className="text-sm text-gray-500">Page {data.number + 1} of {data.totalPages}</p>
                <div className="flex gap-2">
                  <button
                    disabled={data.first}
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    disabled={data.last}
                    onClick={() => setPage(p => p + 1)}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {profileDoctor && <DoctorProfileModal doctor={profileDoctor} onClose={() => setProfileDoctor(null)} />}
      {scheduleDoctor && <ScheduleModal doctor={scheduleDoctor} onClose={() => setScheduleDoctor(null)} />}
      {showMyProfile && <MyProfileModal onClose={() => setShowMyProfile(false)} />}
      {showAddDoctor && <AddDoctorModal onClose={() => setShowAddDoctor(false)} />}
    </MainLayout>
  );
};

export default Doctors;
