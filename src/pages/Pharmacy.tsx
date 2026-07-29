import React, { useState, useEffect } from 'react';
import { AlertTriangle, RefreshCw, Download, Plus, Truck, Edit, Trash2, X } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { PHARMACY_API, authFetch } from '../services/api';
import { BackendMedicine, PaginatedResponse, ApiResponse } from '../types';

// Match backend status - these will be computed from quantity and expiry
const statusStyles: Record<string, string> = {
  'In Stock': 'bg-green-100 text-green-700',
  'Low Stock': 'bg-yellow-100 text-yellow-700',
  'Out of Stock': 'bg-red-100 text-red-700',
  'Expiring Soon': 'bg-purple-100 text-purple-700',
};

const quantityColor = (status: string) => {
  if (status === 'Low Stock') return 'text-yellow-600 font-bold';
  if (status === 'Out of Stock') return 'text-red-600 font-bold';
  return 'text-gray-900';
};

// Helper to determine status based on quantity and expiry
const getMedicineStatus = (quantity: number, expiryDate: string): string => {
  if (quantity <= 0) return 'Out of Stock';
  
  // Check if expiring within 30 days
  const expiry = new Date(expiryDate);
  const now = new Date();
  const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysUntilExpiry <= 30) return 'Expiring Soon';
  if (quantity <= 10) return 'Low Stock';
  return 'In Stock';
};

const prescriptionFeed = [
  { id: '#PX-8812', time: '2m ago', patient: 'Jane Cooper', drug: 'Azithromycin 250mg (6-day Pac)', status: 'FULFILLED', statusColor: 'text-green-600' },
  { id: '#PX-8811', time: '15m ago', patient: 'Robert Fox', drug: 'Prednisone 5mg (Qty: 20)', status: 'PROCESSING...', statusColor: 'text-yellow-600' },
  { id: '#PX-8809', time: '1h ago', patient: 'Leslie Alexander', drug: 'Salbutamol Inhaler (Qty: 2)', status: 'FULFILLED', statusColor: 'text-green-600' },
];

const Pharmacy: React.FC = () => {
  const { role } = useAuth();
  const isAdmin = role === 'admin';

  const [medicines, setMedicines] = useState<BackendMedicine[]>([]);
  const [lowStock, setLowStock] = useState<BackendMedicine[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<BackendMedicine | null>(null);
  
  // Form states
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [expiryDate, setExpiryDate] = useState('');
  const [supplier, setSupplier] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState(0);

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchMedicines = async () => {
    setLoading(true);
    setError(null);
    try {
      const response: ApiResponse<PaginatedResponse<BackendMedicine>> = await authFetch(
        `${PHARMACY_API}/medicines?page=${page}&size=5`
      );
      const data = response.data || response;
      setMedicines(data.content || []);
      setTotalPages(data.totalPages || 1);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      console.error('Failed to fetch medicines', err);
      setError('Failed to load medicines');
    } finally {
      setLoading(false);
    }
  };

  const fetchLowStock = async () => {
    try {
      const data: BackendMedicine[] = await authFetch(`${PHARMACY_API}/medicines/low-stock?threshold=10`);
      setLowStock(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch low stock', err);
      // Don't set error here as this is a secondary feature
    }
  };

  useEffect(() => {
    fetchMedicines();
    fetchLowStock();
  }, [page]);

  const openAddModal = () => {
    setEditingMedicine(null);
    setName('');
    setQuantity(0);
    setExpiryDate('');
    setSupplier('');
    setPricePerUnit(0);
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (med: BackendMedicine) => {
    setEditingMedicine(med);
    setName(med.name);
    setQuantity(med.quantity);
    setExpiryDate(med.expiryDate);
    setSupplier(med.supplier);
    setPricePerUnit(med.pricePerUnit);
    setError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const payload = { 
      name, 
      quantity, 
      expiryDate, 
      supplier, 
      pricePerUnit 
    };
    try {
      if (editingMedicine) {
        await authFetch(`${PHARMACY_API}/medicines/${editingMedicine.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await authFetch(`${PHARMACY_API}/medicines`, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setIsModalOpen(false);
      await fetchMedicines();
      await fetchLowStock();
    } catch (err) {
      setError('Failed to save medicine');
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setError(null);
    try {
      await authFetch(`${PHARMACY_API}/medicines/${deletingId}`, {
        method: 'DELETE',
      });
      setIsDeleteModalOpen(false);
      setDeletingId(null);
      await fetchMedicines();
      await fetchLowStock();
    } catch (err) {
      setError('Failed to delete medicine');
      console.error(err);
    }
  };

  // Compute status for each medicine
  const getMedicineWithStatus = (med: BackendMedicine) => {
    return {
      ...med,
      computedStatus: getMedicineStatus(med.quantity, med.expiryDate)
    };
  };

  return (
    <MainLayout searchPlaceholder="Search pharmacy database...">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pharmacy Inventory</h1>
            <p className="text-sm text-gray-500 mt-1">Real-time stock monitoring and prescription fulfillment tracking.</p>
          </div>
          <div className="flex gap-3">
            {error && (
              <div className="flex items-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg text-sm">
                <AlertTriangle className="w-4 h-4" />
                {error}
              </div>
            )}
            <button className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-not-allowed opacity-50">
              Supplier Filter
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800">
              <Download className="w-4 h-4" /> Export Report
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Left - Medicine Stock + Bottom cards */}
          <div className="col-span-2 space-y-5">
            {/* Medicine Stock List */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Medicine Stock List</h3>
                <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                  LIVE UPDATES
                </span>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </div>
              ) : (
                <>
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100">
                        {['Medicine Name', 'Quantity', 'Expiry Date', 'Supplier', 'Status'].map(h => (
                          <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider pb-3 pr-4">{h}</th>
                        ))}
                        {isAdmin && <th className="text-right text-[10px] font-bold text-gray-400 uppercase tracking-wider pb-3">Actions</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {medicines.map((med) => {
                        const status = getMedicineStatus(med.quantity, med.expiryDate);
                        return (
                          <tr key={med.id} className="border-b border-gray-50 hover:bg-gray-50 transition-all">
                            <td className="py-4 pr-4">
                              <p className="text-sm font-bold text-gray-900">{med.name}</p>
                            </td>
                            <td className="py-4 pr-4">
                              <span className={`text-sm ${quantityColor(status)}`}>
                                {med.quantity === 0 ? '0 Units' : `${med.quantity.toLocaleString()} Units`}
                              </span>
                            </td>
                            <td className="py-4 pr-4">
                              <span className={`text-sm ${status === 'Expiring Soon' ? 'font-bold text-red-600' : 'text-gray-600'}`}>
                                {med.expiryDate}
                              </span>
                            </td>
                            <td className="py-4 pr-4 text-sm text-gray-600">{med.supplier}</td>
                            <td className="py-4">
                              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusStyles[status]}`}>
                                {status}
                              </span>
                            </td>
                            {isAdmin && (
                              <td className="py-4 text-right">
                                <button onClick={() => openEditModal(med)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded mr-1">
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button onClick={() => { setDeletingId(med.id); setError(null); setIsDeleteModalOpen(true); }} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                      {medicines.length === 0 && (
                        <tr>
                          <td colSpan={isAdmin ? 6 : 5} className="py-8 text-center text-sm text-gray-500">
                            No medicines found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                    <p className="text-sm text-gray-500">
                      Showing {medicines.length > 0 ? page * 5 + 1 : 0}-{Math.min((page + 1) * 5, totalElements)} of {totalElements} medications
                    </p>
                    <div className="flex gap-2">
                      <button 
                        disabled={page === 0}
                        onClick={() => setPage(p => p - 1)}
                        className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Previous
                      </button>
                      <button 
                        disabled={page >= totalPages - 1}
                        onClick={() => setPage(p => p + 1)}
                        className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Bottom row (Static Placeholders) */}
            <div className="grid grid-cols-2 gap-5 opacity-70">
              {/* Stock Value Trend */}
              <div className="bg-white rounded-xl border border-gray-100 p-5 relative">
                <div className="absolute top-2 right-2 px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-bold rounded-full">COMING SOON</div>
                <h3 className="font-bold text-gray-900 mb-4">Stock Value Trend</h3>
                <div className="h-28 flex items-end gap-2">
                  {[35, 55, 45, 70, 60, 80, 65].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full bg-blue-100 rounded-t-md" style={{ height: `${h}%` }}>
                        <div className="w-full bg-[#010211]/40 rounded-t-md" style={{ height: '60%' }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-2">
                  {['$12k', '$24k', '$48k Total'].map((l) => (
                    <span key={l} className="text-[10px] text-gray-400 font-medium">{l}</span>
                  ))}
                </div>
              </div>

              {/* Automated Reorder */}
              <div className="bg-gray-900 rounded-xl p-5 text-white relative">
                <div className="absolute top-2 right-2 px-2 py-0.5 bg-gray-800 text-gray-400 text-[10px] font-bold rounded-full">COMING SOON</div>
                <h3 className="font-bold mb-1">Automated Reorder</h3>
                <p className="text-xs text-gray-400 mb-4">3 Suppliers have been automatically notified of low stock levels.</p>
                <div className="space-y-2 mb-4">
                  {[
                    { supplier: 'Global Pharma Inc.', status: 'Pending', statusColor: 'text-yellow-400' },
                    { supplier: 'MedTech Solutions', status: 'Confirmed', statusColor: 'text-green-400' },
                  ].map(({ supplier, status, statusColor }) => (
                    <div key={supplier} className="flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium">{supplier}</span>
                      </div>
                      <span className={`text-xs font-semibold ${statusColor}`}>{status}</span>
                    </div>
                  ))}
                </div>
                <button className="w-full py-2.5 bg-gray-800 border border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-700 transition-all cursor-not-allowed">
                  View All Logistics
                </button>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Critical Alerts (Real Data) */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <h3 className="font-bold text-gray-900">Critical Alerts</h3>
                </div>
                <span className="px-2 py-0.5 bg-red-50 text-red-600 text-xs font-bold rounded-full">{lowStock.length} Alerts</span>
              </div>
              <div className="space-y-4">
                {lowStock.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No critical stock alerts.</p>
                ) : (
                  lowStock.slice(0, 3).map((med, index) => {
                    const status = getMedicineStatus(med.quantity, med.expiryDate);
                    return (
                      <div key={med.id} className={index > 0 ? "border-t border-gray-100 pt-4" : ""}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm font-semibold text-gray-900">{med.name}</span>
                          <span className={`text-xs font-bold ${med.quantity === 0 ? 'text-red-500' : 'text-yellow-600'}`}>
                            {med.quantity === 0 ? 'Out of Stock' : 'Low Stock'}
                          </span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full mb-1.5">
                          <div 
                            className={`h-full rounded-full ${med.quantity === 0 ? 'bg-red-500' : 'bg-yellow-400'}`} 
                            style={{ width: `${Math.min((med.quantity / 10) * 100, 100)}%` }} 
                          />
                        </div>
                        <p className="text-xs text-gray-500">Only {med.quantity} units remaining. Supplier: {med.supplier}</p>
                      </div>
                    );
                  })
                )}
              </div>
              {lowStock.length > 3 && (
                <button className="w-full mt-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all">
                  Review All {lowStock.length} Alerts
                </button>
              )}
            </div>

            {/* Prescription Feed (Static Placeholder) */}
            <div className="bg-white rounded-xl border border-gray-100 p-5 opacity-70 relative">
              <div className="absolute top-2 right-2 px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-bold rounded-full">COMING SOON</div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Prescription Feed</h3>
                <button className="text-gray-400 hover:text-gray-600 cursor-not-allowed">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                {prescriptionFeed.map((rx, i) => (
                  <div key={i} className="flex items-start gap-3 pb-3 border-b border-gray-50 last:border-0">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs">📋</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-400">ID: {rx.id} • {rx.time}</p>
                      <p className="text-sm font-semibold text-gray-900">{rx.patient}</p>
                      <p className="text-xs text-gray-500 truncate">{rx.drug}</p>
                      <p className={`text-xs font-bold mt-0.5 ${rx.statusColor}`}>● {rx.status}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all cursor-not-allowed">
                View Full Log
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FAB - Admin Only */}
      {isAdmin && (
        <button 
          onClick={openAddModal}
          className="fixed bottom-6 right-6 w-12 h-12 bg-gray-900 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-700 transition-all z-50"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">{editingMedicine ? 'Edit Medicine' : 'Add Medicine'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-4 space-y-4">
              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-2 rounded-lg">{error}</div>
              )}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Quantity</label>
                  <input required type="number" min="0" value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Price per Unit</label>
                  <input required type="number" min="0.01" step="0.01" value={pricePerUnit} onChange={e => setPricePerUnit(Number(e.target.value))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Expiry Date</label>
                <input required type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Supplier</label>
                <input required type="text" value={supplier} onChange={e => setSupplier(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500" />
              </div>
              <div className="pt-2 flex justify-end gap-2 border-t border-gray-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Medicine?</h3>
            <p className="text-sm text-gray-500 mb-6">Are you sure you want to delete this medicine? This action cannot be undone.</p>
            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-2 rounded-lg mb-4">{error}</div>
            )}
            <div className="flex justify-center gap-3">
              <button onClick={() => setIsDeleteModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all">Cancel</button>
              <button onClick={handleDelete} className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-all">Delete</button>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default Pharmacy;