import React from 'react';
import { Package, Plus, AlertTriangle } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';

const items = [
  { name: 'Surgical Gloves (L)', category: 'PPE', quantity: 2400, unit: 'pairs', reorder: 500, status: 'In Stock' },
  { name: 'Syringes 5ml', category: 'Disposables', quantity: 180, unit: 'units', reorder: 200, status: 'Low Stock' },
  { name: 'IV Drip Sets', category: 'IV Supplies', quantity: 0, unit: 'units', reorder: 100, status: 'Out of Stock' },
  { name: 'Blood Pressure Cuff', category: 'Equipment', quantity: 24, unit: 'units', reorder: 10, status: 'In Stock' },
  { name: 'N95 Masks', category: 'PPE', quantity: 320, unit: 'units', reorder: 400, status: 'Low Stock' },
];

const statusStyles: Record<string, string> = {
  'In Stock': 'bg-green-100 text-green-700',
  'Low Stock': 'bg-yellow-100 text-yellow-700',
  'Out of Stock': 'bg-red-100 text-red-700',
};

const Inventory: React.FC = () => (
  <MainLayout searchPlaceholder="Search inventory...">
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="text-sm text-gray-500 mt-1">Track medical supplies, equipment, and stock levels.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e]">
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Items', value: '1,248', color: 'text-gray-900' },
          { label: 'Low Stock', value: '23', color: 'text-yellow-600' },
          { label: 'Out of Stock', value: '7', color: 'text-red-600' },
          { label: 'Pending Orders', value: '12', color: 'text-blue-600' },
        ].map(({ label, value, color }, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
            <Package className="w-6 h-6 text-gray-400 mb-3" />
            <p className="text-sm text-gray-500">{label}</p>
            <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">Stock List</h3>
          <div className="flex items-center gap-2 text-xs text-yellow-600 font-semibold">
            <AlertTriangle className="w-4 h-4" /> 2 items need reorder
          </div>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {['Item Name', 'Category', 'Quantity', 'Reorder Point', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left text-[10px] font-bold text-gray-400 uppercase py-3 pr-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-4 pr-4 text-sm font-semibold text-gray-900">{item.name}</td>
                <td className="py-4 pr-4 text-sm text-gray-500">{item.category}</td>
                <td className="py-4 pr-4 text-sm text-gray-700">
                  <span className={item.quantity === 0 ? 'text-red-600 font-bold' : item.quantity <= item.reorder ? 'text-yellow-600 font-bold' : ''}>
                    {item.quantity} {item.unit}
                  </span>
                </td>
                <td className="py-4 pr-4 text-sm text-gray-400">{item.reorder} {item.unit}</td>
                <td className="py-4 pr-4">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusStyles[item.status]}`}>{item.status}</span>
                </td>
                <td className="py-4">
                  <button className="text-xs font-semibold text-[#010211] hover:underline mr-3">Edit</button>
                  <button className="text-xs font-semibold text-gray-500 hover:underline">Reorder</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </MainLayout>
);

export default Inventory;
