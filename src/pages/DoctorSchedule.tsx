import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, CalendarOff, CalendarCheck2, Plus, Trash2, Check, AlertCircle } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { DOCTOR_API, authFetch } from '../services/api';
import { 
  ApiResponse, 
  AvailabilityResponse, 
  AvailabilitySlotRequest, 
  AvailabilityRequest,
  BackendDoctor 
} from '../types';

const DAYS: AvailabilitySlotRequest['dayOfWeek'][] = [
  'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY',
];

const dayLabel = (d: string) => d.charAt(0) + d.slice(1).toLowerCase();

const inputCls = 'px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';
const primaryBtn = 'px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50';
const errorCls = 'text-sm text-red-500 bg-red-50 p-3 rounded-lg flex items-center gap-2';

interface DayState { enabled: boolean; startTime: string; endTime: string; }
const defaultDay: DayState = { enabled: false, startTime: '09:00', endTime: '17:00' };

const DoctorSchedule: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState<BackendDoctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [days, setDays] = useState<Record<string, DayState>>(
    Object.fromEntries(DAYS.map(d => [d, { ...defaultDay }]))
  );

  const [blockForm, setBlockForm] = useState({ date: '', reason: '' });
  const [sessionBlocked, setSessionBlocked] = useState<{ date: string; reason?: string }[]>([]);
  const [blockError, setBlockError] = useState<string | null>(null);
  const [unblockError, setUnblockError] = useState<string | null>(null);
  const [blocking, setBlocking] = useState(false);
  const [unblocking, setUnblocking] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchAll = async () => {
    if (!id) return;
    setLoading(true);
    setFetchError(null);
    try {
      const [doctorRes, availRes]: [ApiResponse<BackendDoctor>, ApiResponse<AvailabilityResponse[]>] = await Promise.all([
        authFetch(`${DOCTOR_API}/api/v1/doctors/${id}`),
        authFetch(`${DOCTOR_API}/api/v1/doctors/${id}/availability`),
      ]);
      setDoctor(doctorRes.data);
      
      // Reset days to default first
      const next = Object.fromEntries(DAYS.map(d => [d, { ...defaultDay }]));
      
      // Then populate with existing availability
      if (availRes.data && Array.isArray(availRes.data)) {
        availRes.data.filter(s => s.active).forEach(slot => {
          next[slot.dayOfWeek] = { 
            enabled: true, 
            startTime: slot.startTime.slice(0, 5), 
            endTime: slot.endTime.slice(0, 5) 
          };
        });
      }
      
      setDays(next);
    } catch (err) {
      console.error('Failed to fetch doctor data:', err);
      setFetchError('Failed to load doctor schedule data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); /* eslint-disable-next-line */ }, [id]);

  const setDay = (day: string, patch: Partial<DayState>) =>
    setDays(prev => ({ ...prev, [day]: { ...prev[day], ...patch } }));

  const handleSaveAvailability = async () => {
    if (!id) return;
    
    const slots: AvailabilitySlotRequest[] = DAYS
      .filter(d => days[d].enabled)
      .map(d => ({ 
        dayOfWeek: d, 
        startTime: days[d].startTime, 
        endTime: days[d].endTime 
      }));

    // Validate slots
    for (const slot of slots) {
      if (slot.startTime >= slot.endTime) {
        setSaveError(`Start time must be before end time for ${dayLabel(slot.dayOfWeek)}`);
        return;
      }
    }

    if (slots.length === 0) {
      setSaveError('Please enable at least one day before saving.');
      return;
    }

    setSaving(true);
    setSaveError(null);
    try {
      // Backend expects { slots: [...] }
      const requestBody: AvailabilityRequest = { slots };
      
      await authFetch(`${DOCTOR_API}/api/v1/doctors/${id}/availability`, { 
        method: 'POST', 
        body: JSON.stringify(requestBody)
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      console.error('Failed to save availability:', err);
      setSaveError('Failed to save availability. Please check that times are valid and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !blockForm.date) return;
    
    const payload = { 
      date: blockForm.date, 
      reason: blockForm.reason.trim() || undefined 
    };
    
    setBlocking(true);
    setBlockError(null);
    try {
      await authFetch(`${DOCTOR_API}/api/v1/doctors/${id}/blocked-dates`, { 
        method: 'POST', 
        body: JSON.stringify(payload) 
      });
      setSessionBlocked(prev => (prev.some(b => b.date === payload.date) ? prev : [...prev, payload]));
      setBlockForm({ date: '', reason: '' });
    } catch (err: any) {
      console.error('Failed to block date:', err);
      setBlockError('Failed to block date. It may already be blocked or the date is invalid.');
    } finally {
      setBlocking(false);
    }
  };

  const handleUnblock = async (date: string) => {
    if (!id) return;
    setUnblocking(true);
    setUnblockError(null);
    try {
      await authFetch(`${DOCTOR_API}/api/v1/doctors/${id}/blocked-dates`, { 
        method: 'DELETE', 
        body: JSON.stringify({ date }) 
      });
      setSessionBlocked(prev => prev.filter(b => b.date !== date));
    } catch (err: any) {
      console.error('Failed to unblock date:', err);
      setUnblockError('Failed to unblock date. Please try again.');
    } finally {
      setUnblocking(false);
    }
  };

  const activeDaysCount = DAYS.filter(d => days[d].enabled).length;

  return (
    <MainLayout searchPlaceholder="Search doctors...">
      <div className="p-4 sm:p-6 max-w-4xl mx-auto">
        <button 
          onClick={() => navigate(id ? `/doctors/${id}` : '/doctors')} 
          className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Profile
        </button>

        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Manage Schedule</h1>
          <p className="text-sm text-gray-500 mt-1">
            {doctor ? `Weekly availability and blocked dates for ${doctor.fullName}.` : 'Weekly availability and blocked dates.'}
          </p>
        </div>

        {fetchError && (
          <div className={errorCls}>
            <AlertCircle className="w-4 h-4" />
            {fetchError}
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-100 p-5 sm:p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarCheck2 className="w-5 h-5 text-[#010211]" />
              <h2 className="font-bold text-gray-900">Weekly Availability</h2>
            </div>
            <span className="text-xs text-gray-500">
              {activeDaysCount} days active
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {DAYS.map(day => {
                  const state = days[day];
                  return (
                    <div 
                      key={day} 
                      className={`flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 rounded-lg border transition-all ${
                        state.enabled ? 'border-[#6FFBBE] bg-[#6FFBBE]/5' : 'border-gray-100 bg-gray-50'
                      }`}
                    >
                      <label className="flex items-center gap-3 sm:w-40 cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={state.enabled} 
                          onChange={e => setDay(day, { enabled: e.target.checked })} 
                          className="w-4 h-4 accent-[#010211]" 
                        />
                        <span className={`text-sm font-semibold ${state.enabled ? 'text-gray-900' : 'text-gray-400'}`}>
                          {dayLabel(day)}
                        </span>
                      </label>
                      {state.enabled && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <input 
                            type="time" 
                            className={inputCls} 
                            value={state.startTime} 
                            onChange={e => setDay(day, { startTime: e.target.value })} 
                          />
                          <span className="text-sm text-gray-400">to</span>
                          <input 
                            type="time" 
                            className={inputCls} 
                            value={state.endTime} 
                            onChange={e => setDay(day, { endTime: e.target.value })} 
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {saveError && (
                <div className="mt-3 text-sm text-red-500 bg-red-50 p-3 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {saveError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 mt-4">
                {saved && (
                  <span className="flex items-center gap-1.5 text-sm font-medium text-green-600">
                    <Check className="w-4 h-4" /> Saved successfully
                  </span>
                )}
                <button 
                  onClick={handleSaveAvailability} 
                  disabled={saving} 
                  className={primaryBtn}
                >
                  {saving ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                    </span>
                  ) : (
                    'Save Availability'
                  )}
                </button>
              </div>
            </>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-1">
            <CalendarOff className="w-5 h-5 text-[#010211]" />
            <h2 className="font-bold text-gray-900">Blocked Dates</h2>
          </div>
          <p className="text-xs text-gray-400 mb-4">
            Block specific dates (leave, conferences, holidays). Dates blocked in this session are listed below for quick unblocking.
          </p>

          <form onSubmit={handleBlock} className="flex flex-col sm:flex-row gap-3 sm:items-end mb-4">
            <div>
              <label className={labelCls}>Date *</label>
              <input 
                type="date" 
                className={inputCls} 
                value={blockForm.date} 
                onChange={e => setBlockForm(f => ({ ...f, date: e.target.value }))} 
                required 
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="flex-1">
              <label className={labelCls}>Reason</label>
              <input 
                className={`${inputCls} w-full`} 
                placeholder="e.g. Annual leave, Conference, Holiday" 
                value={blockForm.reason} 
                onChange={e => setBlockForm(f => ({ ...f, reason: e.target.value }))} 
              />
            </div>
            <button 
              type="submit" 
              disabled={blocking || !blockForm.date} 
              className={`${primaryBtn} flex items-center gap-2`}
            >
              {blocking ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )} 
              Block Date
            </button>
          </form>

          {blockError && (
            <div className={errorCls}>
              <AlertCircle className="w-4 h-4" />
              {blockError}
            </div>
          )}
          {unblockError && (
            <div className={errorCls}>
              <AlertCircle className="w-4 h-4" />
              {unblockError}
            </div>
          )}

          {sessionBlocked.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-500">Blocked dates this session:</p>
              {sessionBlocked.map(b => (
                <div key={b.date} className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {new Date(`${b.date}T00:00:00`).toLocaleDateString(undefined, { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                    {b.reason && <p className="text-xs text-gray-500">{b.reason}</p>}
                  </div>
                  <button 
                    onClick={() => handleUnblock(b.date)} 
                    disabled={unblocking} 
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-all disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" /> Unblock
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs font-semibold text-gray-600 mb-2">Unblock a previously blocked date</p>
            <UnblockForm onUnblock={handleUnblock} pending={unblocking} />
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

const UnblockForm: React.FC<{ onUnblock: (date: string) => void; pending: boolean }> = ({ onUnblock, pending }) => {
  const [date, setDate] = useState('');
  
  return (
    <form 
      onSubmit={e => { 
        e.preventDefault(); 
        if (date) { 
          onUnblock(date); 
          setDate(''); 
        } 
      }} 
      className="flex gap-3 items-center flex-wrap"
    >
      <input 
        type="date" 
        className={inputCls} 
        value={date} 
        onChange={e => setDate(e.target.value)} 
        required 
        max={new Date().toISOString().split('T')[0]}
      />
      <button 
        type="submit" 
        disabled={pending || !date} 
        className="px-4 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all disabled:opacity-50"
      >
        {pending ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Unblocking...
          </span>
        ) : (
          'Unblock'
        )}
      </button>
    </form>
  );
};

export default DoctorSchedule;