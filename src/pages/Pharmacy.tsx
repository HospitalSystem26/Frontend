import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle, RefreshCw, Plus, Package, X, Loader2, Pencil, Trash2, TrendingUp,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import SearchBar from '../components/common/SearchBar';
import { useAuth } from '../hooks/useAuth';
import {
  useMedicines, useExpiringSoonMedicines, useLowStockMedicines,
  useCreateMedicine, useUpdateMedicine, useDeleteMedicine,
} from '../store/mutations/usePharmacy';
import { MedicineResponse, MedicineRequest, MedicineStatus } from '../types';

const statusStyles: Record<MedicineStatus, string> = {
  'In Stock': 'bg-green-100 text-green-700',
  'Low Stock': 'bg-yellow-100 text-yellow-700',
  'Out of Stock': 'bg-gray-100 text-gray-500',
  'Expiring Soon': 'bg-purple-100 text-purple-700',
};

const quantityColor = (status: MedicineStatus) => {
  if (status === 'Low Stock') return 'text-yellow-600 font-bold';
  if (status === 'Out of Stock') return 'text-red-600 font-bold';
  return 'text-gray-900';
};

const daysUntil = (dateStr: string) => {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const timeAgo = (ts: number) => {
  const seconds = Math.floor((Date.now() - ts) / 1000);
  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
};

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/40" onClick={onClose} />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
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

// ── Create / Edit medicine form modal (ADMIN only) ──────────────────────
const MedicineFormModal: React.FC<{ medicine?: MedicineResponse; onClose: () => void }> = ({ medicine, onClose }) => {
  const isEdit = !!medicine;
  const create = useCreateMedicine();
  const update = useUpdateMedicine();
  const { mutate, isPending, error } = isEdit ? update : create;

  const [form, setForm] = useState<MedicineRequest>({
    name: medicine?.name ?? '',
    quantity: medicine?.quantity ?? 0,
    expiryDate: medicine?.expiryDate ?? '',
    supplier: medicine?.supplier ?? '',
    pricePerUnit: medicine?.pricePerUnit ?? 0,
  });

  const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
  const labelCls = 'block text-xs font-semibold text-gray-600 mb-1';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.supplier || !form.expiryDate || form.quantity < 0 || form.pricePerUnit < 0) return;
    if (isEdit) {
      (mutate as ReturnType<typeof useUpdateMedicine>['mutate'])({ id: medicine!.id, payload: form }, { onSuccess: onClose });
    } else {
      (mutate as ReturnType<typeof useCreateMedicine>['mutate'])(form, { onSuccess: onClose });
    }
  };

  return (
    <Modal title={isEdit ? 'Edit Medicine' : 'Add New Stock'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Medicine Name *</label>
          <input className={inputCls} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Quantity *</label>
            <input type="number" min={0} className={inputCls} value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))} required />
          </div>
          <div>
            <label className={labelCls}>Price/Unit (₦) *</label>
            <input type="number" min={0} step="0.01" className={inputCls} value={form.pricePerUnit} onChange={e => setForm(f => ({ ...f, pricePerUnit: Number(e.target.value) }))} required />
          </div>
        </div>
        <div>
          <label className={labelCls}>Supplier *</label>
          <input className={inputCls} value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} required />
        </div>
        <div>
          <label className={labelCls}>Expiry Date *</label>
          <input type="date" className={inputCls} value={form.expiryDate} onChange={e => setForm(f => ({ ...f, expiryDate: e.target.value }))} required />
        </div>

        {!!error && <p className="text-sm text-red-500">Failed to save this medicine. Please check the fields and try again.</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50"
          >
            {isPending ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Stock'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

const DeleteConfirmModal: React.FC<{ medicine: MedicineResponse; onClose: () => void }> = ({ medicine, onClose }) => {
  const { mutate, isPending, error } = useDeleteMedicine();
  return (
    <Modal title="Delete Medicine" onClose={onClose}>
      <p className="text-sm text-gray-600 mb-4">
        Are you sure you want to delete <span className="font-semibold text-gray-900">{medicine.name}</span>? This can't be undone.
      </p>
      {!!error && <p className="text-sm text-red-500 mb-3">Failed to delete. Please try again.</p>}
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-all">
          Cancel
        </button>
        <button
          disabled={isPending}
          onClick={() => mutate(medicine.id, { onSuccess: onClose })}
          className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600 transition-all disabled:opacity-50"
        >
          {isPending ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
};

const Pharmacy: React.FC = () => {
  const { role } = useAuth();
  const isAdmin = role === 'admin';

  const [nameQuery, setNameQuery] = useState('');
  const [page, setPage] = useState(0);
  const [, forceTick] = useState(0);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editMedicine, setEditMedicine] = useState<MedicineResponse | null>(null);
  const [deleteMedicine, setDeleteMedicine] = useState<MedicineResponse | null>(null);

  const { data, isLoading, error, dataUpdatedAt, refetch, isFetching } = useMedicines({
    name: nameQuery.trim() || undefined,
    page,
    size: 10,
  });
  const { data: expiringSoon, isLoading: expiringLoading } = useExpiringSoonMedicines();
  const { data: lowStock, isLoading: lowStockLoading } = useLowStockMedicines(10);
  const { data: recentlyUpdated } = useMedicines({ sort: 'updatedAt,desc', size: 3 });

  // Re-render every 15s so the "LIVE UPDATES" timestamp stays fresh-looking.
  useEffect(() => {
    const interval = setInterval(() => forceTick(t => t + 1), 15000);
    return () => clearInterval(interval);
  }, []);

  const medicines = data?.content ?? [];

  const pageStats = useMemo(() => {
    const totalUnits = medicines.reduce((sum, m) => sum + m.quantity, 0);
    const totalValue = medicines.reduce((sum, m) => sum + m.quantity * m.pricePerUnit, 0);
    return { totalUnits, totalValue };
  }, [medicines]);

  return (
    <MainLayout searchPlaceholder="Search pharmacy database...">
      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Pharmacy Inventory</h1>
            <p className="text-sm text-gray-500 mt-1">Real-time stock monitoring across the Pharmacy Service.</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => refetch()}
              className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-5">
            {/* Medicine Stock List */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <h3 className="font-bold text-gray-900">Medicine Stock List</h3>
                <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                  {dataUpdatedAt ? `Updated ${timeAgo(dataUpdatedAt)}` : 'LIVE UPDATES'}
                </span>
              </div>

              <SearchBar
                placeholder="Search by medicine name..."
                value={nameQuery}
                onChange={v => { setNameQuery(v); setPage(0); }}
                className="mb-4"
              />

              {isLoading && (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
                </div>
              )}

              {!!error && !isLoading && (
                <p className="text-sm text-red-500 text-center py-8">
                  Failed to load medicines. Check that the Pharmacy Service is running on port 8082.
                </p>
              )}

              {!isLoading && !error && medicines.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">No medicines found.</p>
              )}

              {!isLoading && !error && medicines.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100">
                        {['Medicine Name', 'Supplier', 'Quantity', 'Price/Unit', 'Expiry Date', 'Status', ...(isAdmin ? ['Actions'] : [])].map(h => (
                          <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider pb-3 pr-4 whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {medicines.map((med) => (
                        <tr key={med.id} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                          <td className="py-4 pr-4">
                            <p className="text-sm font-bold text-gray-900">{med.name}</p>
                          </td>
                          <td className="py-4 pr-4 text-sm text-gray-600">{med.supplier}</td>
                          <td className="py-4 pr-4">
                            <span className={`text-sm ${quantityColor(med.status)}`}>
                              {med.quantity === 0 ? '0 Units' : `${med.quantity.toLocaleString()} Units`}
                            </span>
                          </td>
                          <td className="py-4 pr-4 text-sm text-gray-600">₦{med.pricePerUnit.toLocaleString()}</td>
                          <td className="py-4 pr-4">
                            <span className={`text-sm ${med.status === 'Expiring Soon' ? 'font-bold text-gray-900' : 'text-gray-600'}`}>
                              {new Date(med.expiryDate).toLocaleDateString()}
                            </span>
                          </td>
                          <td className="py-4 pr-4">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${statusStyles[med.status]}`}>
                              {med.status}
                            </span>
                          </td>
                          {isAdmin && (
                            <td className="py-4">
                              <div className="flex gap-2">
                                <button onClick={() => setEditMedicine(med)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button onClick={() => setDeleteMedicine(med)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {data && data.totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                      <p className="text-sm text-gray-500">
                        Showing {data.number * data.size + 1}-{data.number * data.size + medicines.length} of {data.totalElements} medications
                      </p>
                      <div className="flex gap-2">
                        <button
                          disabled={data.first}
                          onClick={() => setPage(p => Math.max(0, p - 1))}
                          className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                        >
                          Previous
                        </button>
                        <button
                          disabled={data.last}
                          onClick={() => setPage(p => p + 1)}
                          className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Inventory Snapshot (real, derived from current page) */}
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-[#010211]" />
                  <h3 className="font-bold text-gray-900">Inventory Snapshot</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Total Medicines</span>
                    <span className="text-sm font-bold text-gray-900">{data?.totalElements ?? '—'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Units (this page)</span>
                    <span className="text-sm font-bold text-gray-900">{pageStats.totalUnits.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Est. Value (this page)</span>
                    <span className="text-sm font-bold text-gray-900">₦{pageStats.totalValue.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Low Stock Overview */}
              <div className="bg-gray-900 rounded-xl p-5 text-white">
                <h3 className="font-bold mb-1">Low Stock Overview</h3>
                <p className="text-xs text-gray-400 mb-4">
                  {lowStockLoading ? 'Checking stock levels…' : `${lowStock?.length ?? 0} medicines below the reorder threshold.`}
                </p>
                {lowStockLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                  </div>
                ) : (
                  <div className="space-y-2 mb-4">
                    {(lowStock ?? []).slice(0, 3).map((med) => (
                      <div key={med.id} className="flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <Package className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="text-sm font-medium truncate">{med.name}</span>
                        </div>
                        <span className="text-xs font-semibold text-yellow-400 flex-shrink-0">{med.quantity} left</span>
                      </div>
                    ))}
                    {(lowStock ?? []).length === 0 && (
                      <p className="text-xs text-gray-400 py-2">Nothing is currently low on stock.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Critical Alerts — Expiring Soon */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <h3 className="font-bold text-gray-900">Expiring Soon</h3>
                </div>
                <span className="px-2 py-0.5 bg-red-50 text-red-600 text-xs font-bold rounded-full">
                  {expiringLoading ? '…' : `${expiringSoon?.length ?? 0} New`}
                </span>
              </div>

              {expiringLoading && (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                </div>
              )}

              {!expiringLoading && (expiringSoon?.length ?? 0) === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">Nothing expiring in the next 30 days.</p>
              )}

              {!expiringLoading && (expiringSoon?.length ?? 0) > 0 && (
                <div className="space-y-4">
                  {expiringSoon!.slice(0, 3).map((med, i) => {
                    const days = daysUntil(med.expiryDate);
                    const critical = days <= 7;
                    return (
                      <div key={med.id} className={i > 0 ? 'border-t border-gray-100 pt-4' : ''}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm font-semibold text-gray-900 truncate">{med.name}</span>
                          <span className={`text-xs font-bold flex-shrink-0 ml-2 ${critical ? 'text-red-500' : 'text-yellow-600'}`}>
                            {critical ? 'Critical' : 'Warning'}
                          </span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full mb-1.5">
                          <div
                            className={`h-full rounded-full ${critical ? 'bg-red-500' : 'bg-yellow-400'}`}
                            style={{ width: `${Math.max(5, Math.min(100, 100 - (days / 30) * 100))}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500">
                          Expires in {days <= 0 ? 'less than a day' : `${days} day${days === 1 ? '' : 's'}`} · {med.quantity} units left
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recently Updated */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Recently Updated</h3>
              </div>
              <div className="space-y-3">
                {(recentlyUpdated?.content ?? []).length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">No recent updates.</p>
                )}
                {(recentlyUpdated?.content ?? []).map((med) => (
                  <div key={med.id} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <Package className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{med.name}</p>
                      <p className="text-xs text-gray-500">{med.supplier} · {med.quantity.toLocaleString()} units</p>
                      <p className="text-xs text-gray-400 mt-0.5">Updated {new Date(med.updatedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FAB — ADMIN only */}
      {isAdmin && (
        <button
          onClick={() => setShowAddModal(true)}
          className="fixed bottom-6 right-6 w-12 h-12 bg-gray-900 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-700 transition-all z-40"
          aria-label="Add new stock"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {showAddModal && <MedicineFormModal onClose={() => setShowAddModal(false)} />}
      {editMedicine && <MedicineFormModal medicine={editMedicine} onClose={() => setEditMedicine(null)} />}
      {deleteMedicine && <DeleteConfirmModal medicine={deleteMedicine} onClose={() => setDeleteMedicine(null)} />}
    </MainLayout>
  );
};

export default Pharmacy;
