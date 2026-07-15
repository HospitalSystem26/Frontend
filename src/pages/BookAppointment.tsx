import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, Search, Loader2, Star, Video, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { DOCTOR_API, APPOINTMENT_API, authFetch } from '../services/api';
import { ApiResponse, SpringPage, BackendDoctor, SlotResponse, AppointmentType2 } from '../types';
import { formatSpecialty, displayStatus } from './Doctors';

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';
const primaryBtn = 'px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50';

const BookAppointment: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preselectedDoctorId = params.get('doctorId');

  const [doctor, setDoctor] = useState<BackendDoctor | null>(null);
  const [doctorLoading, setDoctorLoading] = useState(!!preselectedDoctorId);

  // Doctor search (shown when no doctor is pre-selected)
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<BackendDoctor[]>([]);
  const [searching, setSearching] = useState(false);

  // Booking form
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState<SlotResponse[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedTime, setSelectedTime] = useState('');
  const [type, setType] = useState<AppointmentType2>('IN_PERSON');
  const [reason, setReason] = useState('');
  const [booking, setBooking] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [suggestedTimes, setSuggestedTimes] = useState<string[] | null>(null);
  const [suggestError, setSuggestError] = useState(false);

  useEffect(() => {
    if (!preselectedDoctorId) return;
    (async () => {
      setDoctorLoading(true);
      try {
        const res: ApiResponse<BackendDoctor> = await authFetch(`${DOCTOR_API}/api/v1/doctors/${preselectedDoctorId}`);
        setDoctor(res.data);
      } catch {
        // fall through to search UI
      } finally {
        setDoctorLoading(false);
      }
    })();
  }, [preselectedDoctorId]);

  const runSearch = async () => {
    setSearching(true);
    try {
      const p = new URLSearchParams({ page: '0', size: '10' });
      if (query.trim()) p.set('name', query.trim());
      const res: ApiResponse<SpringPage<BackendDoctor>> = await authFetch(`${DOCTOR_API}/api/v1/doctors/search?${p.toString()}`);
      setResults(res.data.content);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => { if (!doctor) runSearch(); /* eslint-disable-next-line */ }, [doctor]);

  useEffect(() => {
    if (!doctor || !date) { setSlots([]); return; }
    setSuggestedTimes(null);
    setSuggestError(false);
    (async () => {
      setSlotsLoading(true);
      setSelectedTime('');
      try {
        const res: ApiResponse<SlotResponse[]> = await authFetch(`${APPOINTMENT_API}/api/v1/appointments/slots?doctorId=${doctor.id}&date=${date}`);
        setSlots(res.data);
      } catch {
        setSlots([]);
      } finally {
        setSlotsLoading(false);
      }
    })();
  }, [doctor, date]);

  const handleSuggestSlots = async () => {
    if (!doctor || !date || !reason.trim()) return;
    setSuggesting(true);
    setSuggestError(false);
    try {
      const res: ApiResponse<any> = await authFetch(
        `${APPOINTMENT_API}/api/v1/appointments/ai/suggest-slots?doctorId=${doctor.id}&date=${date}&reason=${encodeURIComponent(reason.trim())}`
      );
      // Response shape from Groq is flexible — normalize to a list of "HH:mm" strings.
      const data = res.data;
      let times: string[] = [];
      if (Array.isArray(data)) {
        times = data.map((t: any) => (typeof t === 'string' ? t : t.startTime || t.time)).filter(Boolean).map((t: string) => t.slice(0, 5));
      } else if (data && Array.isArray(data.slots)) {
        times = data.slots.map((t: any) => (typeof t === 'string' ? t : t.startTime || t.time)).filter(Boolean).map((t: string) => t.slice(0, 5));
      }
      setSuggestedTimes(times);
    } catch {
      setSuggestError(true);
    } finally {
      setSuggesting(false);
    }
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctor || !date || !selectedTime || !reason.trim()) return;
    setBooking(true);
    setBookError(null);
    try {
      await authFetch(`${APPOINTMENT_API}/api/v1/appointments`, {
        method: 'POST',
        body: JSON.stringify({ doctorId: doctor.id, appointmentDate: date, startTime: selectedTime, type, reason: reason.trim() }),
      });
      setSuccess(true);
    } catch {
      setBookError('Failed to book this appointment. The slot may no longer be available.');
    } finally {
      setBooking(false);
    }
  };

  const minDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10); // tomorrow, since backend requires @Future

  if (success) {
    return (
      <MainLayout searchPlaceholder="Search...">
        <div className="p-4 sm:p-6 max-w-lg mx-auto">
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-gray-900 mb-2">Appointment Booked</h1>
            <p className="text-sm text-gray-500 mb-6">
              Your appointment with {doctor?.fullName} on {date} at {selectedTime} has been requested and is pending confirmation.
            </p>
            <div className="flex justify-center gap-3">
              <Link to="/appointments" className={primaryBtn}>View My Appointments</Link>
              <Link to="/doctors" className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Back to Doctors</Link>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout searchPlaceholder="Search...">
      <div className="p-4 sm:p-6 max-w-2xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="mb-6 flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Book an Appointment</h1>
            <p className="text-sm text-gray-500 mt-1">Choose a doctor, date, and time that works for you.</p>
          </div>
          <Link to="/symptom-checker" className="flex items-center gap-2 px-3 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all">
            <Sparkles className="w-4 h-4" /> Not sure who to see?
          </Link>
        </div>

        {/* Doctor selection */}
        {doctorLoading && <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-gray-400 animate-spin" /></div>}

        {!doctorLoading && !doctor && (
          <div className="bg-white rounded-xl border border-gray-100 p-5 mb-5">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[#6FFBBE]/30"
                placeholder="Search doctors by name…"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && runSearch()}
              />
            </div>
            {searching && <div className="flex items-center justify-center py-8"><Loader2 className="w-5 h-5 text-gray-400 animate-spin" /></div>}
            {!searching && results.length === 0 && <p className="text-sm text-gray-500 text-center py-6">No doctors found.</p>}
            {!searching && results.length > 0 && (
              <div className="space-y-2">
                {results.map(d => (
                  <button key={d.id} onClick={() => setDoctor(d)} disabled={displayStatus(d.status) !== 'Available'}
                    className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-left">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{d.fullName}</p>
                      <p className="text-xs text-teal-600">{formatSpecialty(d.specialty)}</p>
                    </div>
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" /> {d.averageRating?.toFixed(1) ?? '—'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {doctor && (
          <>
            <div className="bg-white rounded-xl border border-gray-100 p-5 mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">{doctor.fullName}</p>
                <p className="text-xs text-teal-600">{formatSpecialty(doctor.specialty)} · ₦{doctor.consultationFee.toLocaleString()}</p>
              </div>
              <button onClick={() => { setDoctor(null); setDate(''); }} className="text-xs font-semibold text-gray-500 hover:text-gray-800">Change Doctor</button>
            </div>

            <form onSubmit={handleBook} className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
              <div>
                <label className={labelCls}>Appointment Date *</label>
                <input type="date" min={minDate} className={inputCls} value={date} onChange={e => setDate(e.target.value)} required />
              </div>

              {date && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className={labelCls}>Available Times *</label>
                    {reason.trim() && (
                      <button type="button" onClick={handleSuggestSlots} disabled={suggesting} className="flex items-center gap-1.5 text-xs font-semibold text-[#010211] hover:underline disabled:opacity-50">
                        {suggesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />} AI Suggest Best Times
                      </button>
                    )}
                  </div>
                  {suggestError && <p className="text-xs text-red-500 mb-2">Couldn't get AI suggestions this time — pick a time below.</p>}
                  {suggestedTimes && suggestedTimes.length > 0 && (
                    <p className="text-xs text-teal-600 mb-2">AI suggests: {suggestedTimes.join(', ')} (highlighted below)</p>
                  )}
                  {slotsLoading && <div className="flex items-center gap-2 text-sm text-gray-400 py-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading slots…</div>}
                  {!slotsLoading && slots.length === 0 && <p className="text-sm text-gray-500 py-2">No slots configured for this date. Try another day.</p>}
                  {!slotsLoading && slots.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {slots.map(slot => {
                        const time = slot.startTime.slice(0, 5);
                        const selected = selectedTime === time;
                        const isSuggested = !!suggestedTimes?.includes(time);
                        return (
                          <button
                            type="button"
                            key={time}
                            disabled={!slot.available}
                            onClick={() => setSelectedTime(time)}
                            className={`relative py-2 rounded-lg text-sm font-medium border transition-all ${
                              !slot.available ? 'border-gray-100 text-gray-300 cursor-not-allowed line-through'
                              : selected ? 'bg-[#010211] text-[#6FFBBE] border-[#010211]'
                              : isSuggested ? 'border-teal-400 text-teal-700 bg-teal-50'
                              : 'border-gray-200 text-gray-700 hover:border-gray-400'
                            }`}
                          >
                            {time}
                            {isSuggested && !selected && <Sparkles className="w-3 h-3 absolute top-1 right-1 text-teal-500" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className={labelCls}>Appointment Type</label>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setType('IN_PERSON')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold border transition-all ${type === 'IN_PERSON' ? 'bg-[#010211] text-[#6FFBBE] border-[#010211]' : 'border-gray-200 text-gray-600'}`}>
                    <MapPin className="w-4 h-4" /> In Person
                  </button>
                  <button type="button" onClick={() => setType('TELEMEDICINE')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold border transition-all ${type === 'TELEMEDICINE' ? 'bg-[#010211] text-[#6FFBBE] border-[#010211]' : 'border-gray-200 text-gray-600'}`}>
                    <Video className="w-4 h-4" /> Telemedicine
                  </button>
                </div>
              </div>

              <div>
                <label className={labelCls}>Reason for Visit *</label>
                <textarea rows={3} className={inputCls} value={reason} onChange={e => setReason(e.target.value)} placeholder="Briefly describe your symptoms or reason for the visit…" required />
              </div>

              {bookError && <p className="text-sm text-red-500">{bookError}</p>}

              <div className="flex justify-end pt-2">
                <button type="submit" disabled={booking || !date || !selectedTime || !reason.trim()} className={primaryBtn}>
                  {booking ? 'Booking…' : 'Book Appointment'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default BookAppointment;
