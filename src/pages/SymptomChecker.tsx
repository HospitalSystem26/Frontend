import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, Loader2, Sparkles, CalendarPlus, UserCheck } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { APPOINTMENT_API, DOCTOR_API, authFetch } from '../services/api';
import { ApiResponse } from '../types';

const exampleSymptoms = [
  'Chest pain and shortness of breath',
  'Persistent skin rash and itching',
  'Frequent headaches and dizziness',
  'Joint pain and morning stiffness',
];

const urgencyStyles: Record<string, string> = {
  HIGH: 'bg-red-100 text-red-700', EMERGENCY: 'bg-red-100 text-red-700',
  MEDIUM: 'bg-amber-100 text-amber-700', MODERATE: 'bg-amber-100 text-amber-700',
  LOW: 'bg-green-100 text-green-700', ROUTINE: 'bg-green-100 text-green-700',
};

const SymptomChecker: React.FC = () => {
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  // Two independent AI opinions — the Appointment Service's triage (urgency +
  // specialty + reasoning) and the Doctor Service's lighter-weight specialty
  // recommendation. Both are surfaced since both endpoints exist.
  const [triage, setTriage] = useState<any>(null);
  const [triageFailed, setTriageFailed] = useState(false);
  const [recommendation, setRecommendation] = useState<any>(null);
  const [recommendFailed, setRecommendFailed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;
    setLoading(true);
    setError(false);
    setTriage(null);
    setRecommendation(null);
    setTriageFailed(false);
    setRecommendFailed(false);

    const q = encodeURIComponent(symptoms.trim());
    const [triageRes, recommendRes] = await Promise.allSettled([
      authFetch(`${APPOINTMENT_API}/api/v1/appointments/ai/triage?symptoms=${q}`),
      authFetch(`${DOCTOR_API}/api/v1/doctors/recommend?symptoms=${q}`),
    ]);

    if (triageRes.status === 'fulfilled') setTriage((triageRes.value as ApiResponse<any>).data);
    else setTriageFailed(true);

    if (recommendRes.status === 'fulfilled') setRecommendation((recommendRes.value as ApiResponse<any>).data);
    else setRecommendFailed(true);

    if (triageRes.status === 'rejected' && recommendRes.status === 'rejected') setError(true);
    setLoading(false);
  };

  const extractField = (result: any, keys: string[]) => {
    if (typeof result !== 'object' || result === null) return undefined;
    for (const k of keys) if (result[k]) return result[k];
    return undefined;
  };

  const triageSpecialty = extractField(triage, ['specialty', 'recommendedSpecialty', 'department']);
  const urgency = extractField(triage, ['urgency', 'urgencyLevel']);
  const explanation = extractField(triage, ['explanation', 'reasoning', 'summary']) ?? (typeof triage === 'string' ? triage : undefined);

  const recommendSpecialty = extractField(recommendation, ['specialty', 'recommendedSpecialty', 'department']);
  const recommendExplanation = extractField(recommendation, ['explanation', 'reasoning', 'summary']) ?? (typeof recommendation === 'string' ? recommendation : undefined);

  const hasAnyResult = triage || recommendation;

  return (
    <MainLayout searchPlaceholder="Search...">
      <div className="p-4 sm:p-6 max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Stethoscope className="w-6 h-6 text-[#010211]" /> Symptom Checker
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Describe your symptoms and our AI will suggest which specialist to see and how urgent it is.
            This is guidance only — not a medical diagnosis. For emergencies, seek immediate care.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-5 mb-4">
          <textarea
            rows={4}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all resize-y"
            placeholder="e.g. I've had a persistent cough and mild fever for a week…"
            value={symptoms}
            onChange={e => setSymptoms(e.target.value)}
          />
          <div className="flex flex-wrap gap-2 mt-3">
            {exampleSymptoms.map(ex => (
              <button key={ex} type="button" onClick={() => setSymptoms(ex)} className="px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-full text-xs text-gray-600 hover:border-gray-300 transition-all">
                {ex}
              </button>
            ))}
          </div>
          <div className="flex justify-end mt-3">
            <button type="submit" disabled={loading || !symptoms.trim()} className="flex items-center gap-2 px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Analyzing…' : 'Get Recommendation'}
            </button>
          </div>
        </form>

        {error && (
          <div className="bg-white rounded-xl border border-gray-100 p-5 mb-4">
            <p className="text-sm text-red-500">Failed to get a recommendation. Check that the Appointment Service (8084) and Doctor Service (8085) are running and try again.</p>
          </div>
        )}

        {triage && (
          <div className="bg-white rounded-xl border border-gray-100 p-5 mb-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">AI Triage (Appointment Service)</p>
            <div className="flex items-center gap-2 flex-wrap mb-3">
              {triageSpecialty && <span className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-bold uppercase tracking-wide">{triageSpecialty}</span>}
              {urgency && <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${urgencyStyles[String(urgency).toUpperCase()] ?? 'bg-gray-100 text-gray-600'}`}>{urgency}</span>}
            </div>
            {explanation ? <p className="text-sm text-gray-700 whitespace-pre-wrap">{explanation}</p> : (
              <pre className="text-sm text-gray-700 whitespace-pre-wrap">{JSON.stringify(triage, null, 2)}</pre>
            )}
          </div>
        )}
        {triageFailed && !error && <div className="bg-white rounded-xl border border-gray-100 p-5 mb-4"><p className="text-sm text-gray-400">AI triage was unavailable this time.</p></div>}

        {recommendation && (
          <div className="bg-white rounded-xl border border-gray-100 p-5 mb-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"><UserCheck className="w-3.5 h-3.5" /> Specialty Recommendation (Doctor Service)</p>
            {recommendSpecialty && <span className="inline-block px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-bold uppercase tracking-wide mb-2">{recommendSpecialty}</span>}
            {recommendExplanation ? <p className="text-sm text-gray-700 whitespace-pre-wrap">{recommendExplanation}</p> : (
              <pre className="text-sm text-gray-700 whitespace-pre-wrap">{JSON.stringify(recommendation, null, 2)}</pre>
            )}
          </div>
        )}
        {recommendFailed && !error && <div className="bg-white rounded-xl border border-gray-100 p-5 mb-4"><p className="text-sm text-gray-400">Specialty recommendation was unavailable this time.</p></div>}

        {hasAnyResult && (
          <Link to="/appointments/book" className="inline-flex items-center gap-2 px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all">
            <CalendarPlus className="w-4 h-4" /> Book an Appointment
          </Link>
        )}
      </div>
    </MainLayout>
  );
};

export default SymptomChecker;
