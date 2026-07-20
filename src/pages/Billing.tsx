import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, FileText, AlertCircle, TrendingUp, Loader2 } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import SearchBar from '../components/common/SearchBar';
import { useAuth } from '../hooks/useAuth';
import { BILLING_API, authFetch } from '../services/api';
import { ApiResponse, SpringPage, BackendInvoice, InvoiceStatus, RevenueReportResponse } from '../types';

const statusStyles: Record<InvoiceStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-500',
  ISSUED: 'bg-blue-100 text-blue-700',
  PAID: 'bg-green-100 text-green-700',
  PARTIALLY_PAID: 'bg-amber-100 text-amber-700',
  OVERDUE: 'bg-red-100 text-red-700',
  WAIVED: 'bg-purple-100 text-purple-700',
  CANCELLED: 'bg-gray-100 text-gray-400',
};

const initials = (name: string) => name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
const fmt = (n: number, currency = 'NGN') => `${currency === 'NGN' ? '₦' : currency + ' '}${n.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

const Billing: React.FC = () => {
  const { role } = useAuth();
  const [invoices, setInvoices] = useState<BackendInvoice[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [isFirst, setIsFirst] = useState(true);
  const [isLast, setIsLast] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');

  const [revenue, setRevenue] = useState<RevenueReportResponse | null>(null);

  // Fixed: Proper endpoint mapping to match backend controller
  const endpointForRole = () => {
    if (role === 'patient') {
      return `${BILLING_API}/api/v1/billing/my-invoices?page=${page}&size=10`;
    }
    if (role === 'doctor') {
      return `${BILLING_API}/api/v1/billing/doctor/invoices?page=${page}&size=10`;
    }
    // Admin or any other role
    return `${BILLING_API}/api/v1/billing/admin/all?page=${page}&size=20`;
  };

  const fetchInvoices = async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await authFetch(endpointForRole());
      // Backend wraps response in ApiResponse with data containing SpringPage
      const data = response.data as SpringPage<BackendInvoice>;
      setInvoices(data.content || []);
      setTotalPages(data.totalPages || 1);
      setTotalElements(data.totalElements || 0);
      setIsFirst(data.first ?? true);
      setIsLast(data.last ?? true);
    } catch (err) {
      console.error('Error fetching invoices:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchRevenue = async () => {
    if (role !== 'admin') return;
    try {
      const now = new Date();
      const from = new Date(now.getFullYear(), now.getMonth(), 1);
      const to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      
      // Format dates for backend: yyyy-MM-ddTHH:mm:ss
      const formatDate = (date: Date) => {
        return date.toISOString().slice(0, 19);
      };
      
      const params = new URLSearchParams({
        from: formatDate(from),
        to: formatDate(to)
      });
      
      const response = await authFetch(
        `${BILLING_API}/api/v1/billing/admin/revenue-report?${params.toString()}`
      );
      setRevenue(response.data);
    } catch (err) {
      console.error('Error fetching revenue:', err);
      // non-critical widget — fail silently
    }
  };

  useEffect(() => {
    fetchInvoices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, role]);

  useEffect(() => {
    fetchRevenue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const filtered = invoices.filter(inv =>
    inv.patientName?.toLowerCase().includes(search.toLowerCase()) ||
    inv.invoiceNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const outstanding = invoices.filter(i => i.status === 'ISSUED' || i.status === 'OVERDUE' || i.status === 'PARTIALLY_PAID');
  const overdueCount = invoices.filter(i => i.status === 'OVERDUE').length;

  return (
    <MainLayout searchPlaceholder="Search invoices, patients...">
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              {role === 'patient' ? 'My Invoices' : role === 'doctor' ? 'My Billing' : 'Financial Overview'}
            </h1>
            <p className="text-sm text-gray-500 mt-1">Billing Service — invoices, payments & insurance.</p>
          </div>
          {role === 'admin' && (
            <Link to="/billing/revenue-report" className="flex items-center gap-2 px-4 py-2 border border-[#010211] text-[#010211] rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all w-fit">
              <TrendingUp className="w-4 h-4" /> Full Revenue Report
            </Link>
          )}
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {role === 'admin' && (
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 bg-gray-50 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-gray-500" />
                </div>
              </div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Revenue (This Month)</p>
              <p className="text-2xl font-bold text-gray-900">
                {revenue ? fmt(revenue.totalRevenue, revenue.currency) : '—'}
              </p>
            </div>
          )}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 bg-gray-50 rounded-lg">
                <FileText className="w-6 h-6 text-gray-500" />
              </div>
            </div>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Invoices (page)</p>
            <p className="text-2xl font-bold text-gray-900">{totalElements}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 bg-yellow-50 rounded-lg">
                <AlertCircle className="w-6 h-6 text-yellow-500" />
              </div>
            </div>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Outstanding (page)</p>
            <p className="text-2xl font-bold text-gray-900">{outstanding.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 bg-red-50 rounded-lg">
                <CreditCard className="w-6 h-6 text-red-500" />
              </div>
            </div>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Overdue (page)</p>
            <p className="text-2xl font-bold text-gray-900">{overdueCount}</p>
          </div>
        </div>

        {/* Invoices table */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h3 className="font-bold text-gray-900">
              {role === 'patient' ? 'My Invoices' : role === 'doctor' ? 'My Patients\' Invoices' : 'All Invoices'}
            </h3>
            <SearchBar placeholder="Search invoice # or patient..." value={search} onChange={setSearch} className="sm:max-w-xs" />
          </div>

          {loading && <div className="flex items-center justify-center py-16"><Loader2 className="w-6 h-6 text-gray-400 animate-spin" /></div>}
          {error && !loading && (
            <div className="py-16 flex flex-col items-center text-center">
              <p className="text-sm text-red-500 font-medium">Failed to load invoices.</p>
              <p className="text-xs text-gray-400 mt-1">Check that the Billing Service is running on port 8086.</p>
            </div>
          )}
          {!loading && !error && filtered.length === 0 && (
            <div className="py-16 flex flex-col items-center text-center">
              <p className="font-semibold text-gray-700">No invoices to show</p>
              {role === 'patient' && <p className="text-sm text-gray-400 mt-1">Invoices are generated automatically after completed appointments.</p>}
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {['INVOICE #', 'PATIENT', 'DATE', 'AMOUNT DUE', 'STATUS', ''].map(h => (
                        <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider py-3 pr-4 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(inv => (
                      <tr key={inv.id} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                        <td className="py-4 pr-4 text-sm font-medium text-gray-700 whitespace-nowrap">{inv.invoiceNumber}</td>
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-200 to-blue-500 flex items-center justify-center flex-shrink-0">
                              <span className="text-xs font-bold text-white">{initials(inv.patientName)}</span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-gray-900 truncate">{inv.patientName}</p>
                              <p className="text-xs text-gray-400 truncate">{inv.doctorSpecialty}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-sm text-gray-500 whitespace-nowrap">{inv.appointmentDate}</td>
                        <td className="py-4 pr-4 text-sm font-bold text-gray-900 whitespace-nowrap">{fmt(inv.amountDue, inv.currency)}</td>
                        <td className="py-4 pr-4">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusStyles[inv.status]}`}>
                            {inv.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-4">
                          <Link to={`/billing/invoices/${inv.id}`} className="px-3 py-1.5 border border-[#010211] text-[#010211] rounded-lg text-xs font-semibold hover:bg-gray-50 transition-all whitespace-nowrap">
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">Page {page + 1} of {totalPages} · {totalElements} total</p>
                <div className="flex gap-2">
                  <button 
                    disabled={isFirst} 
                    onClick={() => setPage(p => Math.max(0, p - 1))} 
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button 
                    disabled={isLast} 
                    onClick={() => setPage(p => p + 1)} 
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default Billing;