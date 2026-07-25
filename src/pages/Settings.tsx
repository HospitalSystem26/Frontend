import React, { useState } from 'react';
import { Shield, Laptop, Check, AlertCircle } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';

const Settings: React.FC = () => {
  const { user, role } = useAuth();
  
  // Real client-side UI preference state (persisted in localStorage)
  const [compactView, setCompactView] = useState<boolean>(() => {
    return localStorage.getItem('pref_compact_view') === 'true';
  });

  const toggleCompactView = () => {
    const next = !compactView;
    setCompactView(next);
    localStorage.setItem('pref_compact_view', String(next));
  };

  return (
    <MainLayout searchPlaceholder="Search settings...">
      <div className="p-6 max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Account & System Preferences</h1>
          <p className="text-sm text-gray-500 mt-1">View active session details and manage browser display preferences.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* User Account Info Card */}
          <div className="md:col-span-2 bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-6">
            <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
              <div className="w-16 h-16 rounded-full bg-[#010211] text-[#6FFBBE] font-bold text-2xl flex items-center justify-center shrink-0">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">{user?.name || 'Authenticated User'}</h2>
                <p className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 inline-block mt-1">
                  ROLE: {role ? role.toUpperCase() : 'USER'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Username</label>
                <div className="p-3 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-800 font-medium">
                  {user?.name || 'N/A'}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Account Role</label>
                <div className="p-3 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-800 font-medium">
                  {role ? role.toUpperCase() : 'N/A'}
                </div>
              </div>
            </div>

            {/* Admin management notice */}
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-800 space-y-1">
                <p className="font-bold">Administrative Account Control</p>
                <p>
                  System roles, staff permissions, and password resets are managed centrally by system administrators 
                  via the <strong className="font-semibold">Staff Management</strong> directory.
                </p>
              </div>
            </div>
          </div>

          {/* Client-side preferences card */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
                <Laptop className="w-4 h-4 text-blue-600" />
                Browser Display Preferences
              </h3>
              <p className="text-xs text-gray-500">
                These settings customize your local viewing experience and are stored in your browser.
              </p>

              <div className="pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Compact Density</p>
                    <p className="text-xs text-gray-400">Reduce table padding in views</p>
                  </div>
                  <button
                    onClick={toggleCompactView}
                    className={`w-11 h-6 rounded-full transition-colors relative ${compactView ? 'bg-[#010211]' : 'bg-gray-200'}`}
                  >
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${compactView ? 'left-6' : 'left-1'}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Security Notice */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-3">
              <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
                <Shield className="w-4 h-4 text-green-600" />
                Authentication Security
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                All requests to microservices are authenticated using JWT Bearer tokens with strict RBAC enforcement.
              </p>
              <div className="flex items-center gap-1.5 text-xs text-green-700 font-semibold pt-1">
                <Check className="w-4 h-4" /> JWT Token Session Active
              </div>
            </div>
          </div>

        </div>
      </div>
    </MainLayout>
  );
};

export default Settings;
