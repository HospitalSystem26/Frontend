import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Loader2, Download, CreditCard, Banknote, Sparkles, Percent,
  ShieldCheck, ShieldAlert, FileWarning, X, ExternalLink,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { BILLING_API, authFetch, getAuthToken } from '../services/api';
import { ApiResponse, BackendInvoice, InvoiceStatus, BackendPayment } from '../types';

const statusStyles: Record<InvoiceStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-500',
  ISSUED: 'bg-blue-100 text-blue-700',
  PAID: 'bg-green-100 text-green-700',
  PARTIALLY_PAID: 'bg-amber-100 text-amber-700',
  OVERDUE: 'bg-red-100 text-red-700',
  WAIVED: 'bg-purple-100 text-purple-700',
  CANCELLED: 'bg-gray-100 text-gray-400',
};

const fmt = (n: number, currency = 'NGN') => `${currency === 'NGN' ? '₦' : currency + ' '}${n.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';
const primaryBtn = 'px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50';

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/40" onClick={onClose} />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
        <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
        <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

const CashPaymentModal: React.FC<{ invoiceId: string; max: number; onClose: () => void; onDone: () => void }> = ({ invoiceId, max, onClose, onDone }) => {
  const [amount, setAmount] = useState(max);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await authFetch(`${BILLING_API}/api/v1/billing/invoices/${invoiceId}/pay/cash`, { method: 'POST', body: JSON.stringify({ amount }) });
      onDone();
      onClose();
    } catch {
      setError('Failed to record cash payment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Record Cash Payment" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className={labelCls}>Amount *</label><input type="number" min={0.01} step={0.01} className={inputCls} value={amount} onChange={e => setAmount(Number(e.target.value))} required /></div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Cancel</button>
          <button type="submit" disabled={saving} className={primaryBtn}>{saving ? 'Recording…' : 'Record Payment'}</button>
        </div>
      </form>
    </Modal>
  );
};

const DiscountModal: React.FC<{ invoiceId: string; onClose: () => void; onDone: () => void }> = ({ invoiceId, onClose, onDone }) => {
  const [amount, setAmount] = useState(0);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim() || amount <= 0) return;
    setSaving(true);
    setError(null);
    try {
      await authFetch(`${BILLING_API}/api/v1/billing/invoices/${invoiceId}/discount`, { method: 'PATCH', body: JSON.stringify({ amount, reason: reason.trim() }) });
      onDone();
      onClose();
    } catch {
      setError('Failed to apply discount.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Apply Discount" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className={labelCls}>Amount *</label><input type="number" min={0.01} step={0.01} className={inputCls} value={amount} onChange={e => setAmount(Number(e.target.value))} required /></div>
        <div><label className={labelCls}>Reason *</label><input className={inputCls} value={reason} onChange={e => setReason(e.target.value)} required /></div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Cancel</button>
          <button type="submit" disabled={saving} className={primaryBtn}>{saving ? 'Applying…' : 'Apply Discount'}</button>
        </div>
      </form>
    </Modal>
  );
};

const InsuranceModal: React.FC<{ invoiceId: string; onClose: () => void; onDone: () => void }> = ({ invoiceId, onClose, onDone }) => {
  const [provider, setProvider] = useState('');
  const [policyNumber, setPolicyNumber] = useState('');
  const [coverageAmount, setCoverageAmount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await authFetch(`${BILLING_API}/api/v1/billing/invoices/${invoiceId}/insurance`, { method: 'PATCH', body: JSON.stringify({ provider, policyNumber, coverageAmount }) });
      onDone();
      onClose();
    } catch {
      setError('Failed to add insurance coverage.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Add Insurance Coverage" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className={labelCls}>Provider *</label><input className={inputCls} value={provider} onChange={e => setProvider(e.target.value)} required /></div>
        <div><label className={labelCls}>Policy Number *</label><input className={inputCls} value={policyNumber} onChange={e => setPolicyNumber(e.target.value)} required /></div>
        <div><label className={labelCls}>Coverage Amount *</label><input type="number" min={0.01} step={0.01} className={inputCls} value={coverageAmount} onChange={e => setCoverageAmount(Number(e.target.value))} required /></div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">Cancel</button>
          <button type="submit" disabled={saving} className={primaryBtn}>{saving ? 'Saving…' : 'Add Insurance'}</button>
        </div>
      </form>
    </Modal>
  );
};

const InvoiceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { role } = useAuth();

  const [invoice, setInvoice] = useState<BackendInvoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [payingGateway, setPayingGateway] = useState<'FLUTTERWAVE' | 'PAYAZA' | null>(null);
  const [payError, setPayError] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const [explaining, setExplaining] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [claimLetter, setClaimLetter] = useState<string | null>(null);
  const [generatingClaim, setGeneratingClaim] = useState(false);
  const [fraudResult, setFraudResult] = useState<any>(null);
  const [checkingFraud, setCheckingFraud] = useState(false);

  const [showCash, setShowCash] = useState(false);
  const [showDiscount, setShowDiscount] = useState(false);
  const [showInsurance, setShowInsurance] = useState(false);
  const [waiving, setWaiving] = useState(false);

  const isAdmin = role === 'admin';

  const fetchInvoice = async () => {
    if (!id) return;
    setLoading(true);
    setError(false);
    try {
      const res: ApiResponse<BackendInvoice> = await authFetch(`${BILLING_API}/api/v1/billing/invoices/${id}`);
      setInvoice(res.data);
      setAiExplanation(res.data.aiExplanation);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInvoice(); /* eslint-disable-next-line */ }, [id]);

  const handlePay = async (gateway: 'FLUTTERWAVE' | 'PAYAZA') => {
    if (!id) return;
    setPayingGateway(gateway);
    setPayError(null);
    try {
      const path = gateway === 'FLUTTERWAVE' ? 'flutterwave' : 'payaza';
      const res: ApiResponse<BackendPayment> = await authFetch(`${BILLING_API}/api/v1/billing/invoices/${id}/pay/${path}`, { method: 'POST' });
      if (res.data.paymentLink) {
        window.open(res.data.paymentLink, '_blank', 'noopener,noreferrer');
      }
    } catch {
      setPayError('Failed to initiate payment. Please try again.');
    } finally {
      setPayingGateway(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!id) return;
    setDownloadingPdf(true);
    try {
      const token = getAuthToken();
      const res = await fetch(`${BILLING_API}/api/v1/billing/invoices/${id}/pdf`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${invoice?.invoiceNumber ?? 'invoice'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert('Failed to download PDF.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleExplain = async () => {
    if (!id) return;
    setExplaining(true);
    try {
      const res: ApiResponse<string> = await authFetch(`${BILLING_API}/api/v1/billing/invoices/${id}/ai/explain`, { method: 'POST' });
      setAiExplanation(res.data);
    } catch {
      alert('Failed to generate explanation.');
    } finally {
      setExplaining(false);
    }
  };

  const handleClaimLetter = async () => {
    if (!id) return;
    setGeneratingClaim(true);
    try {
      const res: ApiResponse<string> = await authFetch(`${BILLING_API}/api/v1/billing/invoices/${id}/ai/insurance-claim`, { method: 'POST' });
      setClaimLetter(res.data);
    } catch {
      alert('Failed to generate insurance claim letter.');
    } finally {
      setGeneratingClaim(false);
    }
  };

  const handleFraudCheck = async () => {
    if (!id) return;
    setCheckingFraud(true);
    try {
      const res: ApiResponse<any> = await authFetch(`${BILLING_API}/api/v1/billing/invoices/${id}/ai/fraud-check`, { method: 'POST' });
      setFraudResult(res.data);
    } catch {
      alert('Failed to run fraud check.');
    } finally {
      setCheckingFraud(false);
    }
  };

  const handleWaive = async () => {
    if (!id) return;
    const reason = window.prompt('Reason for waiving this invoice:');
    if (!reason || !reason.trim()) return;
    setWaiving(true);
    try {
      await authFetch(`${BILLING_API}/api/v1/billing/invoices/${id}/waive?reason=${encodeURIComponent(reason.trim())}`, { method: 'PATCH' });
      fetchInvoice();
    } catch {
      alert('Failed to waive invoice.');
    } finally {
      setWaiving(false);
    }
  };

  return (
    <MainLayout searchPlaceholder="Search...">
      <div className="p-4 sm:p-6 max-w-3xl mx-auto">
        <button onClick={() => navigate('/billing')} className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Billing
        </button>

        {loading && <div className="flex items-center justify-center py-24"><Loader2 className="w-6 h-6 text-gray-400 animate-spin" /></div>}
        {error && !loading && (
          <div className="bg-white rounded-xl border border-gray-100 py-16 flex flex-col items-center text-center px-6">
            <p className="text-sm text-red-500 font-medium">Failed to load this invoice.</p>
            <p className="text-xs text-gray-400 mt-1">Check that the Billing Service is running on port 8086.</p>
          </div>
        )}

        {invoice && (
          <>
            <div className="bg-white rounded-xl border border-gray-100 p-5 sm:p-6 mb-5">
              <div className="flex items-start justify-between gap-3 flex-wrap mb-5">
                <div>
                  <h1 className="text-xl font-bold text-gray-900">{invoice.invoiceNumber}</h1>
                  <p className="text-sm text-gray-500">{invoice.patientName} · {invoice.doctorName} ({invoice.doctorSpecialty})</p>
                  <p className="text-xs text-gray-400 mt-0.5">Appointment: {invoice.appointmentDate}</p>
                </div>
                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${statusStyles[invoice.status]}`}>{invoice.status.replace('_', ' ')}</span>
              </div>

              <div className="space-y-2 text-sm border-t border-gray-100 pt-4">
                <div className="flex justify-between"><span className="text-gray-500">Consultation Fee</span><span className="text-gray-900">{fmt(invoice.consultationFee, invoice.currency)}</span></div>
                {invoice.additionalCharges > 0 && <div className="flex justify-between"><span className="text-gray-500">Additional Charges</span><span className="text-gray-900">{fmt(invoice.additionalCharges, invoice.currency)}</span></div>}
                {invoice.discountAmount > 0 && <div className="flex justify-between"><span className="text-gray-500">Discount</span><span className="text-green-600">-{fmt(invoice.discountAmount, invoice.currency)}</span></div>}
                {invoice.vatAmount > 0 && <div className="flex justify-between"><span className="text-gray-500">VAT</span><span className="text-gray-900">{fmt(invoice.vatAmount, invoice.currency)}</span></div>}
                {!!invoice.insuranceCoverageAmount && (
                  <div className="flex justify-between"><span className="text-gray-500">Insurance Coverage ({invoice.insuranceProvider})</span><span className="text-green-600">-{fmt(invoice.insuranceCoverageAmount, invoice.currency)}</span></div>
                )}
                <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-100"><span>Total</span><span>{fmt(invoice.totalAmount, invoice.currency)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Amount Paid</span><span className="text-green-600">{fmt(invoice.amountPaid, invoice.currency)}</span></div>
                <div className="flex justify-between font-semibold"><span className="text-gray-700">Amount Due</span><span className="text-gray-900">{fmt(invoice.amountDue, invoice.currency)}</span></div>
                {invoice.waiverReason && <p className="text-xs text-purple-600 pt-2">Waived: {invoice.waiverReason}</p>}
              </div>
            </div>

            {/* Payment actions */}
            {invoice.amountDue > 0 && invoice.status !== 'WAIVED' && invoice.status !== 'CANCELLED' && (
              <div className="bg-white rounded-xl border border-gray-100 p-5 mb-5">
                <h3 className="font-bold text-gray-900 mb-3">Pay Invoice</h3>
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => handlePay('FLUTTERWAVE')} disabled={payingGateway !== null} className={`${primaryBtn} flex items-center gap-2`}>
                    {payingGateway === 'FLUTTERWAVE' ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />} Pay with Flutterwave
                  </button>
                  <button onClick={() => handlePay('PAYAZA')} disabled={payingGateway !== null} className="px-4 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all disabled:opacity-50 flex items-center gap-2">
                    {payingGateway === 'PAYAZA' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />} Pay with Payaza
                  </button>
                  {isAdmin && (
                    <button onClick={() => setShowCash(true)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all flex items-center gap-2">
                      <Banknote className="w-4 h-4" /> Record Cash Payment
                    </button>
                  )}
                </div>
                {payError && <p className="text-sm text-red-500 mt-3">{payError}</p>}
              </div>
            )}

            {/* Admin adjustments */}
            {isAdmin && (
              <div className="bg-white rounded-xl border border-gray-100 p-5 mb-5">
                <h3 className="font-bold text-gray-900 mb-3">Adjustments</h3>
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => setShowDiscount(true)} className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all"><Percent className="w-4 h-4" /> Apply Discount</button>
                  <button onClick={() => setShowInsurance(true)} className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all"><ShieldCheck className="w-4 h-4" /> Add Insurance</button>
                  <button onClick={handleWaive} disabled={waiving} className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all disabled:opacity-50">
                    {waiving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />} Waive Invoice
                  </button>
                  <button onClick={handleFraudCheck} disabled={checkingFraud} className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all disabled:opacity-50">
                    {checkingFraud ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileWarning className="w-4 h-4" />} AI Fraud Check
                  </button>
                </div>
                {fraudResult && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Fraud Analysis</p>
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap">{typeof fraudResult === 'string' ? fraudResult : JSON.stringify(fraudResult, null, 2)}</pre>
                  </div>
                )}
              </div>
            )}

            {/* AI tools */}
            <div className="bg-white rounded-xl border border-gray-100 p-5 mb-5">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4" /> AI Tools</h3>
              <div className="flex flex-wrap gap-3 mb-4">
                <button onClick={handleExplain} disabled={explaining} className="flex items-center gap-2 px-4 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all disabled:opacity-50">
                  {explaining ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Explain This Invoice
                </button>
                <button onClick={handleClaimLetter} disabled={generatingClaim} className="flex items-center gap-2 px-4 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all disabled:opacity-50">
                  {generatingClaim ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} Generate Insurance Claim Letter
                </button>
                <button onClick={handleDownloadPdf} disabled={downloadingPdf} className="flex items-center gap-2 px-4 py-2 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50">
                  {downloadingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Download PDF
                </button>
              </div>
              {aiExplanation && (
                <div className="p-3 bg-gray-50 rounded-lg mb-3">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Plain-English Explanation</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{aiExplanation}</p>
                </div>
              )}
              {claimLetter && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Insurance Claim Letter</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{claimLetter}</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {invoice && showCash && <CashPaymentModal invoiceId={invoice.id} max={invoice.amountDue} onClose={() => setShowCash(false)} onDone={fetchInvoice} />}
      {invoice && showDiscount && <DiscountModal invoiceId={invoice.id} onClose={() => setShowDiscount(false)} onDone={fetchInvoice} />}
      {invoice && showInsurance && <InsuranceModal invoiceId={invoice.id} onClose={() => setShowInsurance(false)} onDone={fetchInvoice} />}
    </MainLayout>
  );
};

export default InvoiceDetail;
