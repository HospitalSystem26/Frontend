import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, TrendingUp, FileWarning } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { BILLING_API, authFetch } from '../services/api';
import { ApiResponse, RevenueReportResponse } from '../types';

const inputCls = 'px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';
const primaryBtn = 'px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50';

const fmt = (n: number, currency = 'NGN') => `${currency === 'NGN' ? '₦' : currency + ' '}${n.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

const defaultFrom = () => {
  const d = new Date();
  d.setDate(1);
  return d.toISOString().slice(0, 10);
};
const defaultTo = () => new Date().toISOString().slice(0, 10);

const RevenueReport: React.FC = () => {
  const navigate = useNavigate();
  const [from, setFrom] = useState(defaultFrom());
  const [to, setTo] = useState(defaultTo());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [report, setReport] = useState<RevenueReportResponse | null>(null);

  const runReport = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams({ from: `${from}T00:00:00`, to: `${to}T23:59:59` });
      const res: ApiResponse<RevenueReportResponse> = await authFetch(`${BILLING_API}/api/v1/billing/admin/revenue-report?${params.toString()}`);
      setReport(res.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => { runReport(); /* eslint-disable-next-line */ }, []);

  return (
    <MainLayout searchPlaceholder="Search...">
      <div className="p-4 sm:p-6 max-w-2xl mx-auto">
        <button onClick={() => navigate('/billing')} className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Billing
        </button>

        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2"><TrendingUp className="w-6 h-6 text-[#010211]" /> Revenue Report</h1>
          <p className="text-sm text-gray-500 mt-1">Total revenue and outstanding invoices for a date range.</p>
        </div>

        <form onSubmit={runReport} className="bg-white rounded-xl border border-gray-100 p-5 mb-5 flex flex-col sm:flex-row gap-3 sm:items-end">
          <div>
            <label className={labelCls}>From</label>
            <input type="date" className={inputCls} value={from} onChange={e => setFrom(e.target.value)} required />
          </div>
          <div>
            <label className={labelCls}>To</label>
            <input type="date" className={inputCls} value={to} onChange={e => setTo(e.target.value)} required />
          </div>
          <button type="submit" disabled={loading} className={primaryBtn}>{loading ? 'Loading…' : 'Run Report'}</button>
        </form>

        {loading && <div className="flex items-center justify-center py-16"><Loader2 className="w-6 h-6 text-gray-400 animate-spin" /></div>}

        {error && !loading && (
          <div className="bg-white rounded-xl border border-gray-100 p-8 flex flex-col items-center text-center">
            <FileWarning className="w-8 h-8 text-red-400 mb-2" />
            <p className="text-sm text-red-500 font-medium">Failed to generate the report.</p>
            <p className="text-xs text-gray-400 mt-1">Check that the Billing Service is running on port 8086.</p>
          </div>
        )}

        {report && !loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900">{fmt(report.totalRevenue, report.currency)}</p>
              <p className="text-xs text-gray-400 mt-2">{from} → {to}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Outstanding Invoices</p>
              <p className="text-3xl font-bold text-gray-900">{report.outstandingInvoices}</p>
              <p className="text-xs text-gray-400 mt-2">Issued, partially paid, or overdue</p>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default RevenueReport;
