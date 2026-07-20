import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Star, Mail, Phone, Award, Building2, MapPin, Clock, Camera,
  Loader2, Pencil, Sparkles, Trash2, Flag, X, CalendarDays, ShieldAlert, CalendarPlus,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { DOCTOR_API, authFetch, getAuthToken } from '../services/api';
import {
  ApiResponse, SpringPage, BackendDoctor, BackendDoctorStatus, UpdateDoctorRequest,
  AvailabilityResponse, ReviewResponse, ReviewRequest,
} from '../types';
import { formatSpecialty } from './Doctors';

const fallbackImage = 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80';

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';
const primaryBtn = 'px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50';
const outlineBtn = 'px-4 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all disabled:opacity-50';

const statusStyles: Record<BackendDoctorStatus, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  ON_LEAVE: 'bg-amber-100 text-amber-700',
  INACTIVE: 'bg-gray-100 text-gray-500',
  SUSPENDED: 'bg-red-100 text-red-600',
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

// ── Edit profile modal (PUT /doctors/{id}) ──────────────────────────────
const EditProfileModal: React.FC<{ doctor: BackendDoctor; onClose: () => void; onSaved: () => void }> = ({ doctor, onClose, onSaved }) => {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<UpdateDoctorRequest>({
    firstName: doctor.firstName,
    lastName: doctor.lastName,
    phoneNumber: doctor.phoneNumber,
    bio: doctor.bio ?? '',
    qualifications: doctor.qualifications ?? '',
    hospitalAffiliation: doctor.hospitalAffiliation ?? '',
    consultationAddress: doctor.consultationAddress ?? '',
    consultationFee: doctor.consultationFee,
    slotDurationMinutes: doctor.slotDurationMinutes,
    acceptingNewPatients: doctor.acceptingNewPatients,
  });

  const set = (key: keyof UpdateDoctorRequest, value: string | number | boolean) =>
    setForm(f => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await authFetch(`${DOCTOR_API}/api/v1/doctors/${doctor.id}`, { method: 'PUT', body: JSON.stringify(form) });
      onSaved();
      onClose();
    } catch {
      setError('Failed to update profile. Please check the fields and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Edit Profile" onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div><label className={labelCls}>First Name</label><input className={inputCls} value={form.firstName} onChange={e => set('firstName', e.target.value)} /></div>
        <div><label className={labelCls}>Last Name</label><input className={inputCls} value={form.lastName} onChange={e => set('lastName', e.target.value)} /></div>
        <div><label className={labelCls}>Phone Number</label><input className={inputCls} value={form.phoneNumber} onChange={e => set('phoneNumber', e.target.value)} /></div>
        <div><label className={labelCls}>Consultation Fee (₦)</label><input type="number" min={1} className={inputCls} value={form.consultationFee} onChange={e => set('consultationFee', Number(e.target.value))} /></div>
        <div><label className={labelCls}>Slot Duration (minutes)</label><input type="number" min={5} step={5} className={inputCls} value={form.slotDurationMinutes} onChange={e => set('slotDurationMinutes', Number(e.target.value))} /></div>
        <div>
          <label className={labelCls}>Accepting New Patients</label>
          <select className={inputCls} value={form.acceptingNewPatients ? 'yes' : 'no'} onChange={e => set('acceptingNewPatients', e.target.value === 'yes')}>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        <div className="sm:col-span-2"><label className={labelCls}>Qualifications</label><input className={inputCls} placeholder="e.g. MBBS, FMCP" value={form.qualifications} onChange={e => set('qualifications', e.target.value)} /></div>
        <div className="sm:col-span-2"><label className={labelCls}>Hospital Affiliation</label><input className={inputCls} value={form.hospitalAffiliation} onChange={e => set('hospitalAffiliation', e.target.value)} /></div>
        <div className="sm:col-span-2"><label className={labelCls}>Consultation Address</label><input className={inputCls} value={form.consultationAddress} onChange={e => set('consultationAddress', e.target.value)} /></div>
        <div className="sm:col-span-2"><label className={labelCls}>Bio</label><textarea rows={4} className={inputCls} value={form.bio} onChange={e => set('bio', e.target.value)} /></div>

        {error && <p className="sm:col-span-2 text-sm text-red-500">{error}</p>}

        <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Cancel</button>
          <button type="submit" disabled={saving} className={primaryBtn}>{saving ? 'Saving…' : 'Save Changes'}</button>
        </div>
      </form>
    </Modal>
  );
};

// ── Add review modal (POST /doctors/{id}/reviews — PATIENT role) ────────
const AddReviewModal: React.FC<{ doctorId: string; onClose: () => void; onSaved: () => void }> = ({ doctorId, onClose, onSaved }) => {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ReviewRequest>({ rating: 5, comment: '', patientName: user?.name ?? '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientName.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await authFetch(`${DOCTOR_API}/api/v1/doctors/${doctorId}/reviews`, { method: 'POST', body: JSON.stringify(form) });
      onSaved();
      onClose();
    } catch {
      setError('Failed to submit review. Only patients can review, and each patient may review a doctor once.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Write a Review" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Rating</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} type="button" onClick={() => setForm(f => ({ ...f, rating: n }))} className="p-1" aria-label={`${n} stars`}>
                <Star className={`w-7 h-7 transition-colors ${n <= form.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
              </button>
            ))}
          </div>
        </div>
        <div><label className={labelCls}>Your Name *</label><input className={inputCls} value={form.patientName} onChange={e => setForm(f => ({ ...f, patientName: e.target.value }))} required /></div>
        <div><label className={labelCls}>Comment</label><textarea rows={4} maxLength={1000} className={inputCls} value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} placeholder="Share your experience (optional, max 1000 characters)" /></div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Cancel</button>
          <button type="submit" disabled={saving} className={primaryBtn}>{saving ? 'Submitting…' : 'Submit Review'}</button>
        </div>
      </form>
    </Modal>
  );
};

// ── Flag review modal ────────────────────────────────────────────────────
const FlagReviewModal: React.FC<{ doctorId: string; reviewId: string; onClose: () => void; onSaved: () => void }> = ({ doctorId, reviewId, onClose, onSaved }) => {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await authFetch(`${DOCTOR_API}/api/v1/doctors/${doctorId}/reviews/${reviewId}/flag?reason=${encodeURIComponent(reason.trim())}`, { method: 'POST' });
      onSaved();
      onClose();
    } catch {
      setError('Failed to flag review. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Flag Review" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className={labelCls}>Reason *</label><textarea rows={3} className={inputCls} value={reason} onChange={e => setReason(e.target.value)} placeholder="Why is this review inappropriate?" required /></div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Cancel</button>
          <button type="submit" disabled={saving} className={primaryBtn}>{saving ? 'Flagging…' : 'Flag Review'}</button>
        </div>
      </form>
    </Modal>
  );
};

// ── Reviews tab ──────────────────────────────────────────────────────────
const ReviewsTab: React.FC<{ doctorId: string; refreshKey: number; onChanged: () => void }> = ({ doctorId, refreshKey, onChanged }) => {
  const { role } = useAuth();
  const [page, setPage] = useState(0);
  const [data, setData] = useState<SpringPage<ReviewResponse> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showAddReview, setShowAddReview] = useState(false);
  const [flagTarget, setFlagTarget] = useState<string | null>(null);

  const canModerate = role === 'doctor' || role === 'admin';

  const fetchReviews = async () => {
    setLoading(true);
    setError(false);
    try {
      const res: ApiResponse<SpringPage<ReviewResponse>> = await authFetch(`${DOCTOR_API}/api/v1/doctors/${doctorId}/reviews?page=${page}&size=10`);
      setData(res.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReviews(); /* eslint-disable-next-line */ }, [doctorId, page, refreshKey]);

  const handleDelete = async (reviewId: string) => {
    if (!window.confirm('Delete this review permanently?')) return;
    try {
      await authFetch(`${DOCTOR_API}/api/v1/doctors/${doctorId}/reviews/${reviewId}`, { method: 'DELETE' });
      fetchReviews();
      onChanged();
    } catch {
      alert('Failed to delete review');
    }
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={() => setShowAddReview(true)} className={primaryBtn}>Write a Review</button>
      </div>

      {loading && <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-gray-400 animate-spin" /></div>}
      {error && <p className="text-sm text-red-500 py-4">Failed to load reviews. Please try again.</p>}
      {data && data.content.length === 0 && <p className="text-sm text-gray-500 py-8 text-center">No reviews yet. Be the first to share your experience.</p>}

      {data && data.content.length > 0 && (
        <div className="space-y-3">
          {data.content.map(review => (
            <div key={review.id} className="bg-white rounded-xl border border-gray-100 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900 text-sm">{review.patientName}</p>
                    {review.flagged && (
                      <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-600">
                        <ShieldAlert className="w-3 h-3" /> Flagged
                      </span>
                    )}
                    {review.sentiment && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 uppercase tracking-wide">{review.sentiment}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-0.5 mt-1">
                    {[1, 2, 3, 4, 5].map(n => (
                      <Star key={n} className={`w-3.5 h-3.5 ${n <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                    ))}
                    <span className="text-xs text-gray-400 ml-2">{new Date(review.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                {canModerate && (
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => setFlagTarget(review.id)} className="p-1.5 text-gray-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-all" title="Flag review">
                      <Flag className="w-4 h-4" />
                    </button>
                    {role === 'admin' && (
                      <button onClick={() => handleDelete(review.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all" title="Delete review (admin)">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
              {review.comment && <p className="text-sm text-gray-600 mt-2">{review.comment}</p>}
            </div>
          ))}
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between mt-5">
          <p className="text-sm text-gray-500">Page {data.number + 1} of {data.totalPages}</p>
          <div className="flex gap-2">
            <button disabled={data.first} onClick={() => setPage(p => Math.max(0, p - 1))} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40">Previous</button>
            <button disabled={data.last} onClick={() => setPage(p => p + 1)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}

      {showAddReview && <AddReviewModal doctorId={doctorId} onClose={() => setShowAddReview(false)} onSaved={() => { fetchReviews(); onChanged(); }} />}
      {flagTarget && <FlagReviewModal doctorId={doctorId} reviewId={flagTarget} onClose={() => setFlagTarget(null)} onSaved={fetchReviews} />}
    </div>
  );
};

// ── Availability tab (read-only; managed from the schedule page) ────────
const AvailabilityTab: React.FC<{ doctorId: string; canManage: boolean }> = ({ doctorId, canManage }) => {
  const [data, setData] = useState<AvailabilityResponse[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(false);
      try {
        const res: ApiResponse<AvailabilityResponse[]> = await authFetch(`${DOCTOR_API}/api/v1/doctors/${doctorId}/availability`);
        setData(res.data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [doctorId]);

  return (
    <div>
      {canManage && (
        <div className="flex justify-end mb-4">
          <Link to={`/doctors/${doctorId}/schedule`} className={primaryBtn}>Manage Schedule</Link>
        </div>
      )}
      {loading && <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-gray-400 animate-spin" /></div>}
      {error && <p className="text-sm text-red-500 py-4">Failed to load availability. Please try again.</p>}
      {data && data.filter(s => s.active).length === 0 && <p className="text-sm text-gray-500 py-8 text-center">No availability has been set for this doctor yet.</p>}
      {data && data.filter(s => s.active).length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {data.filter(slot => slot.active).map(slot => (
            <div key={slot.id} className="flex items-center justify-between px-4 py-3 bg-white border border-gray-100 rounded-lg">
              <span className="text-sm font-semibold text-gray-800">{slot.dayOfWeek.charAt(0) + slot.dayOfWeek.slice(1).toLowerCase()}</span>
              <span className="text-sm text-gray-600">{slot.startTime.slice(0, 5)} – {slot.endTime.slice(0, 5)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Page ─────────────────────────────────────────────────────────────────
const DoctorProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role } = useAuth();

  const [doctor, setDoctor] = useState<BackendDoctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<'overview' | 'availability' | 'reviews'>('overview');
  const [showEdit, setShowEdit] = useState(false);
  const [reviewsRefresh, setReviewsRefresh] = useState(0);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [generatingBio, setGeneratingBio] = useState(false);
  const [bioError, setBioError] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);

  const canManage = role === 'doctor' || role === 'admin';
  const isAdmin = role === 'admin';

  const fetchDoctor = async () => {
    if (!id) return;
    setLoading(true);
    setError(false);
    try {
      const res: ApiResponse<BackendDoctor> = await authFetch(`${DOCTOR_API}/api/v1/doctors/${id}`);
      setDoctor(res.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoctor(); /* eslint-disable-next-line */ }, [id]);

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !id) return;
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      // Bypass authFetch here — it force-sets Content-Type: application/json,
      // which breaks multipart uploads (the browser needs to set its own
      // boundary-bearing Content-Type for FormData bodies).
      const token = getAuthToken();
      const response = await fetch(`${DOCTOR_API}/api/v1/doctors/${id}/upload-photo`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      fetchDoctor();
    } catch {
      alert('Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !doctor) return;
    if (!window.confirm(`Deactivate ${doctor.fullName}? This soft-deletes the doctor.`)) return;
    setDeactivating(true);
    try {
      await authFetch(`${DOCTOR_API}/api/v1/doctors/${id}`, { method: 'DELETE' });
      navigate('/doctors');
    } catch {
      alert('Failed to deactivate doctor');
      setDeactivating(false);
    }
  };

  const handleStatusChange = async (status: BackendDoctorStatus) => {
    if (!id) return;
    setStatusSaving(true);
    try {
      await authFetch(`${DOCTOR_API}/api/v1/doctors/${id}/status?status=${status}`, { method: 'PATCH' });
      fetchDoctor();
    } catch {
      alert('Failed to update status');
    } finally {
      setStatusSaving(false);
    }
  };

  const handleGenerateBio = async () => {
    if (!id) return;
    setGeneratingBio(true);
    setBioError(false);
    try {
      await authFetch(`${DOCTOR_API}/api/v1/doctors/${id}/ai/generate-bio`, { method: 'POST' });
      fetchDoctor();
    } catch {
      setBioError(true);
    } finally {
      setGeneratingBio(false);
    }
  };

  const tabs: { key: typeof tab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'availability', label: 'Availability' },
    { key: 'reviews', label: 'Reviews' },
  ];

  return (
    <MainLayout searchPlaceholder="Search doctors...">
      <div className="p-4 sm:p-6 max-w-5xl mx-auto">
        <button onClick={() => navigate('/doctors')} className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Doctors
        </button>

        {loading && <div className="flex items-center justify-center py-24"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#010211]" /></div>}

        {error && !loading && (
          <div className="bg-white rounded-xl border border-gray-100 py-16 flex flex-col items-center text-center px-6">
            <p className="text-sm text-red-500 font-medium">Failed to load this doctor's profile.</p>
            <p className="text-xs text-gray-400 mt-1">The doctor may not exist, or the Doctor Service (port 8085) may be down.</p>
          </div>
        )}

        {doctor && (
          <>
            <div className="bg-white rounded-xl border border-gray-100 p-5 sm:p-6 mb-4">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="relative flex-shrink-0">
                  <div className="w-24 h-24 rounded-2xl bg-gray-100 overflow-hidden">
                    <img src={doctor.profileImageUrl || fallbackImage} alt={doctor.fullName} className="w-full h-full object-cover object-top" />
                  </div>
                  {canManage && (
                    <>
                      <button onClick={() => fileRef.current?.click()} disabled={uploadingPhoto} className="absolute -bottom-2 -right-2 p-2 bg-[#010211] text-[#6FFBBE] rounded-full shadow hover:opacity-90 transition-all disabled:opacity-50" title="Upload photo">
                        {uploadingPhoto ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                      </button>
                      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoSelected} />
                    </>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{doctor.fullName}</h1>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusStyles[doctor.status]}`}>{doctor.status.replace('_', ' ')}</span>
                    {!doctor.acceptingNewPatients && <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Not accepting new patients</span>}
                  </div>
                  <p className="text-sm font-medium text-teal-600 mt-0.5">{formatSpecialty(doctor.specialty)}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 mt-2">
                    <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />{doctor.averageRating?.toFixed(1) ?? '—'} ({doctor.totalReviews} reviews)</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{doctor.yearsOfExperience} yrs experience</span>
                    <span className="flex items-center gap-1.5"><CalendarDays className="w-3.5 h-3.5" />{doctor.slotDurationMinutes} min slots</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                  {role === 'patient' && doctor.status === 'ACTIVE' && (
                    <Link to={`/appointments/book?doctorId=${doctor.id}`} className={`${primaryBtn} flex items-center gap-2`}>
                      <CalendarPlus className="w-4 h-4" /> Book Appointment
                    </Link>
                  )}
                  {canManage && (
                    <>
                      <button onClick={() => setShowEdit(true)} className={`${outlineBtn} flex items-center gap-2`}><Pencil className="w-4 h-4" /> Edit Profile</button>
                      <button onClick={handleGenerateBio} disabled={generatingBio} className={`${primaryBtn} flex items-center gap-2`} title="Generate a professional bio with AI">
                        {generatingBio ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        {generatingBio ? 'Generating…' : 'AI Bio'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {bioError && <p className="text-sm text-red-500 mt-3">Failed to generate bio. Please try again.</p>}

              {isAdmin && (
                <div className="flex flex-wrap items-center gap-3 mt-5 pt-4 border-t border-gray-100">
                  <label className="text-xs font-semibold text-gray-600">Status:</label>
                  <select className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30" value={doctor.status} disabled={statusSaving} onChange={e => handleStatusChange(e.target.value as BackendDoctorStatus)}>
                    <option value="ACTIVE">Active</option>
                    <option value="ON_LEAVE">On Leave</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="SUSPENDED">Suspended</option>
                  </select>
                  <button onClick={handleDelete} disabled={deactivating} className="ml-auto flex items-center gap-2 px-3 py-1.5 text-sm font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-all disabled:opacity-50">
                    <Trash2 className="w-4 h-4" /> {deactivating ? 'Deactivating…' : 'Deactivate Doctor'}
                  </button>
                </div>
              )}
            </div>

            <div className="flex gap-1 bg-white border border-gray-100 rounded-xl p-1 mb-4 w-fit">
              {tabs.map(t => (
                <button key={t.key} onClick={() => setTab(t.key)} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t.key ? 'bg-[#010211] text-[#6FFBBE]' : 'text-gray-500 hover:bg-gray-50'}`}>
                  {t.label}
                </button>
              ))}
            </div>

            {tab === 'overview' && (
              <div className="bg-white rounded-xl border border-gray-100 p-5 sm:p-6">
                {doctor.bio && <p className="text-sm text-gray-600 mb-5">{doctor.bio}</p>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-start gap-2"><Mail className="w-4 h-4 text-gray-400 mt-0.5" /><span className="text-gray-700">{doctor.email}</span></div>
                  <div className="flex items-start gap-2"><Phone className="w-4 h-4 text-gray-400 mt-0.5" /><span className="text-gray-700">{doctor.phoneNumber}</span></div>
                  <div className="flex items-start gap-2"><Award className="w-4 h-4 text-gray-400 mt-0.5" /><span className="text-gray-700">License {doctor.licenseNumber} · {doctor.qualifications || 'N/A'}</span></div>
                  <div className="flex items-start gap-2"><Building2 className="w-4 h-4 text-gray-400 mt-0.5" /><span className="text-gray-700">{doctor.hospitalAffiliation || 'Independent'}</span></div>
                  <div className="flex items-start gap-2"><MapPin className="w-4 h-4 text-gray-400 mt-0.5" /><span className="text-gray-700">{doctor.consultationAddress || 'Not specified'}</span></div>
                  <div className="flex items-start gap-2 sm:col-span-2 pt-2 border-t border-gray-100">
                    <span className="text-gray-500">Consultation fee:</span>
                    <span className="font-semibold text-gray-900">₦{doctor.consultationFee.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {tab === 'availability' && <AvailabilityTab doctorId={doctor.id} canManage={canManage} />}
            {tab === 'reviews' && <ReviewsTab doctorId={doctor.id} refreshKey={reviewsRefresh} onChanged={() => { fetchDoctor(); setReviewsRefresh(k => k + 1); }} />}

            {showEdit && <EditProfileModal doctor={doctor} onClose={() => setShowEdit(false)} onSaved={fetchDoctor} />}
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default DoctorProfile;
