import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, User, Mail, Lock, Stethoscope, ShieldCheck, ClipboardList, FlaskConical, Check } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

const BRAND = '#010211';
const ACCENT = '#6FFBBE';

// Patients register themselves via the public form — this admin tool is only
// for accounts an admin needs to create directly.
const staffRoleOptions: { value: UserRole; label: string; sub: string; icon: React.ElementType }[] = [
  { value: 'doctor', label: 'Doctor', sub: 'Medical Staff', icon: Stethoscope },
  { value: 'nurse', label: 'Nurse', sub: 'Clinical Staff', icon: Plus },
  { value: 'receptionist', label: 'Receptionist', sub: 'Front Desk', icon: ClipboardList },
  { value: 'lab_technician', label: 'Lab Technician', sub: 'Laboratory', icon: FlaskConical },
  { value: 'admin', label: 'Admin', sub: 'Operations', icon: ShieldCheck },
];

const StaffRegistration: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { registerStaff } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !password || !selectedRole) {
      setError('Please fill out all fields and select a role.');
      return;
    }
    setError('');
    setSuccess('');
    setIsLoading(true);
    try {
      await registerStaff(username, email, password, selectedRole);
      setSuccess(`${username} has been registered as ${selectedRole.replace('_', ' ')}. A verification email has been sent to them.`);
      setUsername('');
      setEmail('');
      setPassword('');
      setSelectedRole(null);
    } catch (err: any) {
      setError(err.message || 'Failed to create staff account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MainLayout searchPlaceholder="Search staff...">
      <div className="p-3 sm:p-4 md:p-6">
        <div className="mb-4 sm:mb-6">
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">Add Staff Member</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">Create a new account for a doctor, nurse, or other staff role.</p>
        </div>

        <div className="w-full"> {/* Full width - removed max-w constraint */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5 md:p-6">
            {success && (
              <div className="mb-4 p-3 bg-green-50 text-green-700 text-sm rounded-lg border border-green-200 flex items-start gap-2">
                <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="break-words">{success}</span>
              </div>
            )}
            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              {/* Name and Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      placeholder="Dr. Jane Smith"
                      className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 border border-gray-200 rounded-lg text-sm outline-none placeholder:text-gray-400 transition-all focus:border-[#6FFBBE]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="jane.smith@hospital.org"
                      className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 border border-gray-200 rounded-lg text-sm outline-none placeholder:text-gray-400 transition-all focus:border-[#6FFBBE]"
                    />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">Temporary Password</label>
                <div className="relative max-w-full sm:max-w-md">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 border border-gray-200 rounded-lg text-sm outline-none placeholder:text-gray-400 transition-all focus:border-[#6FFBBE]"
                  />
                </div>
              </div>

              {/* Role selection - fully responsive */}
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-3">Role</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3">
                  {staffRoleOptions.map(({ value, label, sub, icon: Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setSelectedRole(value)}
                      className="flex flex-col items-center gap-1 sm:gap-2 p-2 sm:p-3 md:p-4 rounded-xl border-2 transition-all hover:shadow-md"
                      style={{
                        borderColor: selectedRole === value ? BRAND : '#e5e7eb',
                        backgroundColor: selectedRole === value ? `${BRAND}08` : 'white',
                      }}
                    >
                      <div
                        className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center"
                        style={{
                          backgroundColor: selectedRole === value ? `${BRAND}15` : '#f3f4f6',
                        }}
                      >
                        <Icon
                          className="w-4 h-4 sm:w-5 sm:h-5"
                          style={{ color: selectedRole === value ? BRAND : '#6b7280' }}
                        />
                      </div>
                      <div className="text-center">
                        <p
                          className="text-xs sm:text-sm font-semibold"
                          style={{ color: selectedRole === value ? BRAND : '#374151' }}
                        >
                          {label}
                        </p>
                        <p className="text-[10px] sm:text-xs text-gray-400 hidden xs:block">{sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Buttons - responsive */}
              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2 sm:gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => navigate('/staff')}
                  className="w-full sm:w-auto px-4 sm:px-5 py-2 sm:py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg text-sm font-semibold transition-all disabled:opacity-50"
                  style={{ backgroundColor: BRAND, color: ACCENT }}
                  onMouseEnter={e => {
                    if (!isLoading) e.currentTarget.style.opacity = '0.9';
                  }}
                  onMouseLeave={e => {
                    if (!isLoading) e.currentTarget.style.opacity = '1';
                  }}
                >
                  {isLoading ? 'Creating...' : 'Create Staff Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default StaffRegistration;