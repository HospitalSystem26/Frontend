import React, { useState } from 'react';
import { Sparkles, Loader2, ClipboardCopy, Check, FileText } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { DOCTOR_API, authFetch } from '../services/api';
import { ApiResponse, CvExtractResult } from '../types';

const prettyKey = (k: string) =>
  k.replace(/([A-Z])/g, ' $1').replace(/[_-]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^./, c => c.toUpperCase());

const DoctorAiTools: React.FC = () => {
  const [cvText, setCvText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [result, setResult] = useState<CvExtractResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cvText.trim()) return;
    setLoading(true);
    setError(false);
    try {
      const res: ApiResponse<CvExtractResult> = await authFetch(`${DOCTOR_API}/api/v1/doctors/ai/extract-cv`, {
        method: 'POST', body: JSON.stringify({ cvText: cvText.trim() }),
      });
      setResult(res.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const copy = (key: string, value: string) => {
    navigator.clipboard.writeText(value).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    });
  };

  return (
    <MainLayout searchPlaceholder="Search...">
      <div className="p-4 sm:p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2"><Sparkles className="w-6 h-6 text-[#010211]" /> AI Tools</h1>
          <p className="text-sm text-gray-500 mt-1">Extract structured doctor information from a CV for faster onboarding.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <form onSubmit={handleExtract} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center gap-2 mb-3"><FileText className="w-4 h-4 text-gray-400" /><h2 className="font-bold text-gray-900 text-sm">CV Text</h2></div>
            <textarea rows={14} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all resize-y"
              placeholder="Paste the doctor's CV text here…" value={cvText} onChange={e => setCvText(e.target.value)} />
            <div className="flex justify-end mt-3">
              <button type="submit" disabled={loading || !cvText.trim()} className="flex items-center gap-2 px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} {loading ? 'Extracting…' : 'Extract Info'}
              </button>
            </div>
          </form>

          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-bold text-gray-900 text-sm mb-3">Extracted Fields</h2>
            {loading && <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 text-gray-400 animate-spin" /></div>}
            {error && <p className="text-sm text-red-500 py-4">Extraction failed. Only doctors and admins can use this tool.</p>}
            {!loading && !result && !error && <p className="text-sm text-gray-400 py-8 text-center">Extracted details will appear here.</p>}
            {result && Object.keys(result).length === 0 && <p className="text-sm text-gray-500 py-4">Nothing could be extracted from that text.</p>}
            {result && Object.keys(result).length > 0 && (
              <div className="space-y-2">
                {Object.entries(result).map(([key, value]) => (
                  <div key={key} className="flex items-start justify-between gap-3 px-3.5 py-2.5 bg-gray-50 rounded-lg">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{prettyKey(key)}</p>
                      <p className="text-sm text-gray-800 break-words">{value || '—'}</p>
                    </div>
                    <button onClick={() => copy(key, value)} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all flex-shrink-0">
                      {copiedKey === key ? <Check className="w-4 h-4 text-green-500" /> : <ClipboardCopy className="w-4 h-4" />}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default DoctorAiTools;
