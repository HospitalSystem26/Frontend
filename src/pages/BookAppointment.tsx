import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, Search, Loader2, Star, Video, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { DOCTOR_API, APPOINTMENT_API, BILLING_API, authFetch } from '../services/api';
import { ApiResponse, SpringPage, BackendDoctor, SlotResponse, AppointmentType2 } from '../types';
import { formatSpecialty, displayStatus } from './Doctors';

export const formatTimeSlot = (rawTime: string | number): { display: string; value: string } => {
  if (!rawTime) return { display: '--:--', value: '09:00:00' };
  let str = String(rawTime).trim().replace(/[^0-9]/g, '');

  if (str.length === 3) {
    str = '0' + str; // e.g. "830" -> "0830"
  } else if (str.length === 2) {
    str = '0' + str[0] + '00'; // e.g. "80" -> "0800"
  } else if (str.length === 1) {
    str = '0' + str + '00';
  }
  
  let hh = 9;
  let mm = 0;

  if (str.length >= 4) {
    hh = parseInt(str.substring(0, 2), 10);
    mm = parseInt(str.substring(2, 4), 10);
  } else {
    hh = parseInt(str, 10) || 9;
  }

  if (isNaN(hh) || hh < 0 || hh > 23) hh = 9;
  if (isNaN(mm) || mm < 0 || mm > 59) mm = 0;

  const hhStr = String(hh).padStart(2, '0');
  const mmStr = String(mm).padStart(2, '0');

  const period = hh >= 12 ? 'PM' : 'AM';
  const displayHh = hh % 12 === 0 ? 12 : hh % 12;
  const displayStr = `${String(displayHh).padStart(2, '0')}:${mmStr} ${period}`;
  const valueStr = `${hhStr}:${mmStr}:00`;

  return { display: displayStr, value: valueStr };
};

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';
const primaryBtn = 'px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50';

const BookAppointment: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preselectedDoctorId = params.get('doctorId');
  const preselectedSpecialty = params.get('specialty');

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
  const [selectedTimeValue, setSelectedTimeValue] = useState('');
  const [selectedTimeDisplay, setSelectedTimeDisplay] = useState('');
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
        if (res && res.data) {
          setDoctor(res.data);
        }
      } catch {
        // failed to fetch doctor
      } finally {
        setDoctorLoading(false);
      }
    })();
  }, [preselectedDoctorId]);

  const runSearch = async () => {
    setSearching(true);
    try {
      const p = new URLSearchParams({ page: '0', size: '20' });
      if (query.trim()) p.set('name', query.trim());
      if (preselectedSpecialty) p.set('specialty', preselectedSpecialty);
      const res: ApiResponse<SpringPage<BackendDoctor>> = await authFetch(`${DOCTOR_API}/api/v1/doctors/search?${p.toString()}`);
      if (res && res.data && res.data.content) {
        setResults(res.data.content);
      } else {
        const allRes: ApiResponse<SpringPage<BackendDoctor>> = await authFetch(`${DOCTOR_API}/api/v1/doctors?page=0&size=20`);
        setResults(allRes?.data?.content || []);
      }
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
      setSelectedTimeValue('');
      setSelectedTimeDisplay('');
      try {
        const res: ApiResponse<SlotResponse[]> = await authFetch(`${APPOINTMENT_API}/api/v1/appointments/slots?doctorId=${doctor.id}&date=${date}`);
        setSlots(res.data || []);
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
      const data = res.data;
      let times: string[] = [];
      if (Array.isArray(data)) {
        times = data.map((t: any) => (typeof t === 'string' ? t : t.startTime || t.time)).filter(Boolean);
      } else if (data && Array.isArray(data.slots)) {
        times = data.slots.map((t: any) => (typeof t === 'string' ? t : t.startTime || t.time)).filter(Boolean);
      }
      setSuggestedTimes(times.map(t => formatTimeSlot(t).value));
    } catch {
      setSuggestError(true);
    } finally {
      setSuggesting(false);
    }
  };

  const [createdInvoiceId, setCreatedInvoiceId] = useState<string | null>(null);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctor || !date || !selectedTimeValue || !reason.trim()) return;
    setBooking(true);
    setBookError(null);
    try {
      const apptRes: ApiResponse<any> = await authFetch(`${APPOINTMENT_API}/api/v1/appointments`, {
        method: 'POST',
        body: JSON.stringify({ doctorId: doctor.id, appointmentDate: date, startTime: selectedTimeValue, type, reason: reason.trim() }),
      });
      
      const createdAppt = apptRes.data;
      if (createdAppt && createdAppt.id) {
        try {
          const invRes: ApiResponse<any> = await authFetch(`${BILLING_API}/api/v1/billing/generate-invoice`, {
            method: 'POST',
            body: JSON.stringify({
              appointmentId: createdAppt.id,
              patientId: createdAppt.patientId,
              patientName: createdAppt.patientName || 'Patient',
              patientEmail: createdAppt.patientEmail || 'patient@hospital.com',
              doctorId: doctor.id,
              doctorName: doctor.fullName,
              doctorSpecialty: doctor.specialty,
              appointmentDate: date,
              consultationFee: doctor.consultationFee || 150.0,
            }),
          });
          if (invRes && invRes.data && invRes.data.id) {
            setCreatedInvoiceId(invRes.data.id);
          }
        } catch (invErr) {
          console.warn('Auto invoice notice:', invErr);
        }
      }
      setSuccess(true);
    } catch (err: any) {
      setBookError(err?.message || 'Failed to book this appointment. Please verify slot availability.');
    } finally {
      setBooking(false);
    }
  };

  const minDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  if (success) {
    return (
      <MainLayout searchPlaceholder="Search...">
        <div className="p-4 sm:p-6 max-w-lg mx-auto">
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center shadow-sm space-y-4">
            <CheckCircle2 className="w-14 h-14 text-green-500 mx-auto" />
            <h1 className="text-xl font-bold text-gray-900">Appointment Booked Successfully</h1>
            <p className="text-sm text-gray-500">
              Your appointment with <span className="font-semibold text-gray-900">{doctor?.fullName}</span> on <span className="font-semibold text-gray-900">{date}</span> at <span className="font-semibold text-gray-900">{selectedTimeDisplay}</span> has been created.
            </p>
            
            <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
              {createdInvoiceId ? (
                <Link to={`/billing/invoices/${createdInvoiceId}`} className="px-5 py-3 bg-[#010211] text-[#6FFBBE] rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#6FFBBE]" /> Pay Consultation Fee (₦{(doctor?.consultationFee || 150).toLocaleString()})
                </Link>
              ) : (
                <Link to="/billing" className="px-5 py-3 bg-[#010211] text-[#6FFBBE] rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-2">
                  Go to Billing & Invoices
                </Link>
              )}
              <Link to="/appointments" className="px-4 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all text-center">
                My Appointments
              </Link>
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
          <div className="bg-white rounded-xl border border-gray-100 p-5 mb-6 shadow-sm">
            <h2 className="font-bold text-gray-900 text-sm mb-3">Select a Doctor</h2>
            <div className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  className={`${inputCls} pl-9`}
                  placeholder="Search doctor by name or specialty..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </div>
              <button onClick={runSearch} disabled={searching} className={primaryBtn}>
                {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto">
              {results.length === 0 && <p className="text-sm text-gray-400 py-4 text-center">No doctors found matching that search.</p>}
              {results.map(d => (
                <div key={d.id} className="flex items-center justify-between p-3 border border-gray-100 hover:border-gray-300 rounded-xl transition-all">
                  <div className="flex items-center gap-3">
                    <img src={d.profileImageUrl || 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80'} alt="" className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <p className="text-sm font-bold text-gray-900">{d.fullName}</p>
                      <p className="text-xs text-gray-500">{formatSpecialty(d.specialty)} • {d.yearsOfExperience || 5} yrs exp</p>
                    </div>
                  </div>
                  <button onClick={() => setDoctor(d)} className="px-3 py-1.5 bg-[#010211] text-[#6FFBBE] rounded-lg text-xs font-semibold hover:opacity-90">
                    Select
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {doctor && (
          <form onSubmit={handleBook} className="bg-white rounded-xl border border-gray-100 p-6 space-y-5 shadow-sm">
            {/* Selected Doctor Card */}
            <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-100 rounded-xl">
              <div className="flex items-center gap-3">
                <img src={doctor.profileImageUrl || 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80'} alt="" className="w-11 h-11 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-bold text-gray-900">{doctor.fullName}</p>
                  <p className="text-xs text-gray-500">{formatSpecialty(doctor.specialty)} • Fee: ${doctor.consultationFee || 150}</p>
                </div>
              </div>
              {!preselectedDoctorId && (
                <button type="button" onClick={() => setDoctor(null)} className="text-xs font-semibold text-gray-500 hover:text-gray-900">
                  Change Doctor
                </button>
              )}
            </div>

            <div>
              <label className={labelCls}>Appointment Date *</label>
              <input type="date" min={minDate} className={inputCls} value={date} onChange={e => setDate(e.target.value)} required />
            </div>

            {date && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className={labelCls}>Available Times *</label>
                  {reason.trim() && (
                    <button type="button" onClick={handleSuggestSlots} disabled={suggesting} className="text-xs font-semibold text-teal-600 hover:text-teal-800 flex items-center gap-1">
                      {suggesting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3 text-teal-500" />} AI Suggest Best Times
                    </button>
                  )}
                </div>
                {suggestError && <p className="text-xs text-red-500 mb-2">Couldn't get AI suggestions — pick a time below.</p>}
                {suggestedTimes && suggestedTimes.length > 0 && (
                  <p className="text-xs text-teal-600 mb-2">AI suggests: {suggestedTimes.map(t => formatTimeSlot(t).display).join(', ')}</p>
                )}
                {slotsLoading && <div className="flex items-center gap-2 text-sm text-gray-400 py-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading slots…</div>}
                {!slotsLoading && slots.length === 0 && <p className="text-sm text-gray-500 py-2">No slots configured for this date. Try another day.</p>}
                {!slotsLoading && slots.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {slots.map((slot, idx) => {
                      const formatted = formatTimeSlot(slot.startTime);
                      const selected = selectedTimeValue === formatted.value;
                      const isSuggested = !!suggestedTimes?.includes(formatted.value);
                      return (
                        <button
                          type="button"
                          key={idx}
                          disabled={!slot.available}
                          onClick={() => {
                            setSelectedTimeValue(formatted.value);
                            setSelectedTimeDisplay(formatted.display);
                          }}
                          className={`relative py-2.5 px-2 rounded-xl text-xs font-semibold border transition-all text-center ${
                            !slot.available ? 'border-gray-100 text-gray-300 bg-gray-50 cursor-not-allowed line-through'
                            : selected ? 'bg-[#010211] text-[#6FFBBE] border-[#010211] shadow-sm'
                            : isSuggested ? 'border-teal-400 text-teal-700 bg-teal-50 font-bold'
                            : 'border-gray-200 text-gray-700 hover:border-gray-400 bg-white'
                          }`}
                        >
                          {formatted.display}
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
                <button type="button" onClick={() => setType('IN_PERSON')} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition-all ${type === 'IN_PERSON' ? 'bg-[#010211] text-[#6FFBBE] border-[#010211]' : 'border-gray-200 text-gray-600 bg-white'}`}>
                  <MapPin className="w-4 h-4" /> In Person
                </button>
                <button type="button" onClick={() => setType('TELEMEDICINE')} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition-all ${type === 'TELEMEDICINE' ? 'bg-[#010211] text-[#6FFBBE] border-[#010211]' : 'border-gray-200 text-gray-600 bg-white'}`}>
                  <Video className="w-4 h-4" /> Telemedicine
                </button>
              </div>
            </div>

            <div>
              <label className={labelCls}>Reason for Visit *</label>
              <textarea rows={3} className={inputCls} value={reason} onChange={e => setReason(e.target.value)} placeholder="Briefly describe your symptoms or reason for the visit…" required />
            </div>

            {bookError && <p className="text-sm text-red-500 p-2 bg-red-50 rounded-lg">{bookError}</p>}

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={booking || !date || !selectedTimeValue || !reason.trim()} className={primaryBtn}>
                {booking ? 'Booking…' : 'Book Appointment'}
              </button>
            </div>
          </form>
        )}
      </div>
    </MainLayout>
  );
};

export default BookAppointment;
