import React, { useState } from 'react';
import { Settings as SettingsIcon, User, Bell, Shield, Building2, Palette, Save } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';

const tabs = [
  { icon: <User className="w-4 h-4" />, label: 'Profile' },
  { icon: <Bell className="w-4 h-4" />, label: 'Notifications' },
  { icon: <Shield className="w-4 h-4" />, label: 'Security' },
  { icon: <Building2 className="w-4 h-4" />, label: 'Hospital' },
  { icon: <Palette className="w-4 h-4" />, label: 'Appearance' },
];

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Profile');
  const [notifications, setNotifications] = useState({ email: true, sms: false, push: true, labAlerts: true, appointments: true });

  return (
    <MainLayout searchPlaceholder="Search settings...">
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your account preferences and system configuration.</p>
        </div>

        <div className="flex gap-6">
          {/* Sidebar tabs */}
          <div className="w-52 flex-shrink-0">
            <div className="bg-white rounded-xl border border-gray-100 p-2">
              {tabs.map(({ icon, label }) => (
                <button
                  key={label}
                  onClick={() => setActiveTab(label)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === label ? 'bg-[#010211] text-[#6FFBBE]' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {icon} {label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1">
            {activeTab === 'Profile' && (
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-5">Profile Information</h2>
                <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-100">
                  <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-2xl font-bold text-blue-700">D</span>
                  </div>
                  <div>
                    <button className="px-4 py-2 bg-[#010211] text-white rounded-lg text-sm font-semibold">Change Photo</button>
                    <p className="text-xs text-gray-400 mt-1.5">JPG, PNG max 2MB</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'First Name', value: 'Dr. John' },
                    { label: 'Last Name', value: 'Smith' },
                    { label: 'Email', value: 'dr.smith@hospital.org' },
                    { label: 'Phone', value: '(555) 100-0001' },
                    { label: 'Department', value: 'Surgery' },
                    { label: 'Employee ID', value: 'MED-2024-001' },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>
                      <input defaultValue={value} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/20 focus:border-[#6FFBBE]" />
                    </div>
                  ))}
                </div>
                <button className="mt-6 flex items-center gap-2 px-5 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e]">
                  <Save className="w-4 h-4" /> Save Changes
                </button>
              </div>
            )}

            {activeTab === 'Notifications' && (
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-5">Notification Preferences</h2>
                <div className="space-y-4">
                  {Object.entries(notifications).map(([key, val]) => {
                    const labels: Record<string, string> = {
                      email: 'Email Notifications',
                      sms: 'SMS Alerts',
                      push: 'Push Notifications',
                      labAlerts: 'Lab Result Alerts',
                      appointments: 'Appointment Reminders',
                    };
                    return (
                      <div key={key} className="flex items-center justify-between py-3 border-b border-gray-50">
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{labels[key]}</p>
                          <p className="text-xs text-gray-400">Receive {labels[key].toLowerCase()}</p>
                        </div>
                        <button
                          onClick={() => setNotifications(n => ({ ...n, [key]: !val }))}
                          className={`relative w-11 h-6 rounded-full transition-all ${val ? 'bg-[#010211]' : 'bg-gray-200'}`}
                        >
                          <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${val ? 'left-6' : 'left-1'}`} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'Security' && (
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-5">Security Settings</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Current Password</label>
                    <input type="password" placeholder="••••••••" className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/20" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password</label>
                    <input type="password" placeholder="••••••••" className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/20" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm New Password</label>
                    <input type="password" placeholder="••••••••" className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/20" />
                  </div>
                  <button className="flex items-center gap-2 px-5 py-2.5 bg-[#010211] text-white rounded-lg text-sm font-semibold hover:bg-[#1a1a2e]">
                    <Shield className="w-4 h-4" /> Update Password
                  </button>
                </div>
              </div>
            )}

            {(activeTab === 'Hospital' || activeTab === 'Appearance') && (
              <div className="bg-white rounded-xl border border-gray-100 p-6 flex flex-col items-center justify-center h-64">
                <SettingsIcon className="w-12 h-12 text-gray-200 mb-3" />
                <p className="text-gray-400 font-medium">{activeTab} settings coming soon</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Settings;
