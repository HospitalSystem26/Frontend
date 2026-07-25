import React, { useEffect, useState } from 'react';
import {
  Package, AlertTriangle, Plus, Search, Edit, Trash2, X,
  RefreshCw, Loader2, ShieldAlert, TriangleAlert,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { INVENTORY_API, authFetch } from '../services/api';
import { BackendInventoryItem, InventoryItemRequest, SpringPage } from '../types';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const isLowStock = (item: BackendInventoryItem) => item.quantity < item.reorderThreshold;

const stockBadge = (item: BackendInventoryItem) => {
  if (item.quantity === 0) return { label: 'Out of Stock', cls: 'bg-red-100 text-red-700' };
  if (isLowStock(item))    return { label: 'Low Stock',    cls: 'bg-amber-100 text-amber-700' };
  return                          { label: 'In Stock',     cls: 'bg-green-100 text-green-700' };
};

const CATEGORIES = ['PPE', 'Consumables', 'Equipment', 'Surgical Supplies'];

const inputCls = 'w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-transparent transition-all';
const labelCls = 'block text-xs font-semibold text-gray-600 mb-1.5';
const primaryBtn = 'px-4 py-2.5 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50';
const ghostBtn = 'px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors';

// ─── Modal wrapper ────────────────────────────────────────────────────────────

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
        <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
        <button type="button" onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

// ─── Item Form ────────────────────────────────────────────────────────────────

const EMPTY_FORM: InventoryItemRequest = {
  name: '', category: 'PPE', quantity: 0, unit: 'units', reorderThreshold: 50, supplier: '',
};

interface ItemFormProps {
  initial: InventoryItemRequest;
  onSave: (data: InventoryItemRequest) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
}

const ItemForm: React.FC<ItemFormProps> = ({ initial, onSave, onCancel, submitLabel }) => {
  const [form, setForm] = useState<InventoryItemRequest>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof InventoryItemRequest) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: ['quantity', 'reorderThreshold'].includes(k) ? Number(e.target.value) : e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave(form);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelCls}>Item Name *</label>
        <input required className={inputCls} value={form.name} onChange={set('name')} placeholder="e.g. Surgical Masks (N95)" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Category *</label>
          <select required className={inputCls} value={form.category} onChange={set('category')}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Unit *</label>
          <input required className={inputCls} value={form.unit} onChange={set('unit')} placeholder="e.g. boxes, units, packs" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Quantity *</label>
          <input required type="number" min={0} className={inputCls} value={form.quantity} onChange={set('quantity')} />
        </div>
        <div>
          <label className={labelCls}>Reorder Threshold *</label>
          <input required type="number" min={0} className={inputCls} value={form.reorderThreshold} onChange={set('reorderThreshold')} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Supplier *</label>
        <input required className={inputCls} value={form.supplier} onChange={set('supplier')} placeholder="Supplier name" />
      </div>
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
          <TriangleAlert className="w-4 h-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
        <button type="button" onClick={onCancel} className={ghostBtn}>Cancel</button>
        <button type="submit" disabled={saving} className={primaryBtn}>
          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const Inventory: React.FC = () => {
  const { role } = useAuth();
  const isAdmin = role === 'admin';

  const [items, setItems] = useState<BackendInventoryItem[]>([]);
  const [lowStockItems, setLowStockItems] = useState<BackendInventoryItem[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BackendInventoryItem | null>(null);
  const [restockTarget, setRestockTarget] = useState<BackendInventoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BackendInventoryItem | null>(null);

  // Restock form
  const [quantityToAdd, setQuantityToAdd] = useState(1);
  const [restockSaving, setRestockSaving] = useState(false);
  const [restockError, setRestockError] = useState<string | null>(null);

  // Delete state
  const [deleting, setDeleting] = useState(false);

  const fetchItems = async () => {
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams({ page: String(page), size: '10', sort: 'name,asc' });
      if (categoryFilter) params.set('category', categoryFilter);
      if (search) params.set('name', search);

      const res: SpringPage<BackendInventoryItem> = await authFetch(`${INVENTORY_API}/inventory?${params}`);
      setItems(res.content);
      setTotalPages(res.totalPages);
      setTotalElements(res.totalElements);

      // Also fetch low-stock
      const ls: BackendInventoryItem[] = await authFetch(`${INVENTORY_API}/inventory/low-stock`);
      setLowStockItems(ls);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, [page, categoryFilter]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => { setPage(0); fetchItems(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleCreate = async (data: InventoryItemRequest) => {
    await authFetch(`${INVENTORY_API}/inventory`, { method: 'POST', body: JSON.stringify(data) });
    setIsAddModalOpen(false);
    await fetchItems();
  };

  const handleUpdate = async (data: InventoryItemRequest) => {
    await authFetch(`${INVENTORY_API}/inventory/${editTarget!.id}`, { method: 'PUT', body: JSON.stringify(data) });
    setEditTarget(null);
    await fetchItems();
  };

  const handleRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    setRestockSaving(true);
    setRestockError(null);
    try {
      await authFetch(`${INVENTORY_API}/inventory/${restockTarget!.id}/restock`, {
        method: 'PATCH',
        body: JSON.stringify({ quantityAdded: quantityToAdd }),
      });
      setRestockTarget(null);
      setQuantityToAdd(1);
      await fetchItems();
    } catch (err: any) {
      setRestockError(err.message || 'Restock failed');
    } finally {
      setRestockSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await authFetch(`${INVENTORY_API}/inventory/${deleteTarget!.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await fetchItems();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const displayedItems = showLowStockOnly ? lowStockItems : items;

  return (
    <MainLayout searchPlaceholder="Search inventory...">
      <div className="p-6 max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
            <p className="text-sm text-gray-500 mt-1">Track hospital supplies, equipment, and consumables.</p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Item
          </button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Item Types</p>
              <p className="text-2xl font-bold text-gray-900">{totalElements}</p>
            </div>
          </div>
          <button
            onClick={() => { setShowLowStockOnly(s => !s); setPage(0); }}
            className={`w-full text-left p-5 rounded-xl border shadow-sm flex items-center gap-4 transition-all ${showLowStockOnly ? 'border-amber-400 bg-amber-50' : 'bg-white border-gray-100 hover:border-amber-300'}`}
          >
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Low Stock Items</p>
              <p className="text-2xl font-bold text-gray-900">{lowStockItems.length}</p>
              <p className="text-xs text-amber-600 mt-0.5">{showLowStockOnly ? 'Click to show all' : 'Click to filter'}</p>
            </div>
          </button>
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Out of Stock</p>
              <p className="text-2xl font-bold text-gray-900">{items.filter(i => i.quantity === 0).length}</p>
            </div>
          </div>
        </div>

        {/* Table card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <h3 className="font-bold text-gray-900 whitespace-nowrap">
                {showLowStockOnly ? '⚠️ Low Stock Items' : 'All Items'}
              </h3>
              {showLowStockOnly && (
                <button onClick={() => setShowLowStockOnly(false)} className="text-xs text-gray-400 hover:text-gray-600 underline">Clear filter</button>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-56">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  placeholder="Search items..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setShowLowStockOnly(false); }}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/20 transition-shadow"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={e => { setCategoryFilter(e.target.value); setPage(0); setShowLowStockOnly(false); }}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/20 text-gray-600"
              >
                <option value="">All Categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {loading && (
            <div className="flex justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          )}

          {error && !loading && (
            <div className="py-16 flex flex-col items-center text-center max-w-sm mx-auto">
              <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-gray-900">Connection Failed</p>
              <p className="text-xs text-gray-500 mt-1">Make sure inventory-service is running on port 8090.</p>
              <button onClick={fetchItems} className="mt-4 flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">
                <RefreshCw className="w-4 h-4" /> Retry
              </button>
            </div>
          )}

          {!loading && !error && displayedItems.length === 0 && (
            <div className="py-16 text-center text-gray-500">
              <Package className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p className="text-sm">No inventory items found.</p>
            </div>
          )}

          {!loading && !error && displayedItems.length > 0 && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full whitespace-nowrap text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50 text-left">
                      {['Item Name', 'Category', 'Quantity', 'Status', 'Reorder At', 'Supplier', 'Last Restocked', 'Actions'].map(h => (
                        <th key={h} className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {displayedItems.map(item => {
                      const badge = stockBadge(item);
                      return (
                        <tr key={item.id} className={`hover:bg-gray-50/50 transition-colors ${isLowStock(item) ? 'bg-amber-50/30' : ''}`}>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              {isLowStock(item) && <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                              <p className="font-semibold text-gray-900">{item.name}</p>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-600">{item.category}</span>
                          </td>
                          <td className={`px-5 py-4 font-bold ${item.quantity === 0 ? 'text-red-600' : isLowStock(item) ? 'text-amber-600' : 'text-gray-900'}`}>
                            {item.quantity} <span className="font-normal text-gray-500 text-xs">{item.unit}</span>
                          </td>
                          <td className="px-5 py-4">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badge.cls}`}>{badge.label}</span>
                          </td>
                          <td className="px-5 py-4 text-gray-500">{item.reorderThreshold} {item.unit}</td>
                          <td className="px-5 py-4 text-gray-600">{item.supplier}</td>
                          <td className="px-5 py-4 text-gray-500">
                            {item.lastRestockedDate
                              ? new Date(item.lastRestockedDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                              : '—'}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => { setRestockTarget(item); setQuantityToAdd(50); setRestockError(null); }}
                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Restock"
                              >
                                <RefreshCw className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setEditTarget(item)}
                                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              {isAdmin && (
                                <button
                                  onClick={() => setDeleteTarget(item)}
                                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination (only shown when not in low-stock mode) */}
              {!showLowStockOnly && (
                <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
                  <p className="text-sm text-gray-500">Page {page + 1} of {totalPages} · {totalElements} items</p>
                  <div className="flex gap-2">
                    <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40">Prev</button>
                    <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40">Next</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add Item Modal */}
      {isAddModalOpen && (
        <Modal title="Add Inventory Item" onClose={() => setIsAddModalOpen(false)}>
          <ItemForm initial={EMPTY_FORM} onSave={handleCreate} onCancel={() => setIsAddModalOpen(false)} submitLabel="Add Item" />
        </Modal>
      )}

      {/* Edit Item Modal */}
      {editTarget && (
        <Modal title="Edit Inventory Item" onClose={() => setEditTarget(null)}>
          <ItemForm
            initial={{
              name: editTarget.name,
              category: editTarget.category,
              quantity: editTarget.quantity,
              unit: editTarget.unit,
              reorderThreshold: editTarget.reorderThreshold,
              supplier: editTarget.supplier,
            }}
            onSave={handleUpdate}
            onCancel={() => setEditTarget(null)}
            submitLabel="Save Changes"
          />
        </Modal>
      )}

      {/* Restock Modal */}
      {restockTarget && (
        <Modal title="Restock Item" onClose={() => setRestockTarget(null)}>
          <form onSubmit={handleRestock} className="space-y-4">
            <p className="text-sm text-gray-600">
              Add stock to <strong>{restockTarget.name}</strong>.{' '}
              Current quantity: <strong>{restockTarget.quantity} {restockTarget.unit}</strong>.
            </p>
            <div>
              <label className={labelCls}>Quantity to Add *</label>
              <input
                required
                type="number"
                min={1}
                className={inputCls}
                value={quantityToAdd}
                onChange={e => setQuantityToAdd(Number(e.target.value))}
              />
            </div>
            {restockError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                <TriangleAlert className="w-4 h-4 shrink-0" />
                <p>{restockError}</p>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button type="button" onClick={() => setRestockTarget(null)} className={ghostBtn}>Cancel</button>
              <button type="submit" disabled={restockSaving} className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50">
                {restockSaving ? 'Restocking...' : `Add ${quantityToAdd} ${restockTarget.unit}`}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <Modal title="Confirm Delete" onClose={() => setDeleteTarget(null)}>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to permanently delete{' '}
              <strong>{deleteTarget.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button onClick={() => setDeleteTarget(null)} className={ghostBtn}>Cancel</button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2.5 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete Item'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </MainLayout>
  );
};

export default Inventory;
