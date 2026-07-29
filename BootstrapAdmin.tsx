import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, User, Mail, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from './src/hooks/useAuth';

const BRAND = '#010211';
const ACCENT = '#6FFBBE';

const BootstrapAdmin: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { bootstrapAdmin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !password) {
      setError('Please fill out all fields.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      await bootstrapAdmin(username, email, password);
      navigate('/verify-otp', { state: { email } });
    } catch (err: any) {
      setError(err.message || 'Failed to create admin account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#f0f4f8' }}>
      {/* Header */}
      <header className="flex items-center justify-between px-4 sm:px-8 py-5 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: BRAND }}
          >
            <Plus className="w-5 h-5" style={{ color: ACCENT }} />
          </div>
          <span className="font-bold text-lg" style={{ color: BRAND }}>
            MediCore HMS
          </span>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 text-sm font-medium hover:underline"
          style={{ color: BRAND }}
        >
          <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Return to Login</span>
        </Link>
      </header>

      {/* Form card */}
      <div className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 sm:p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mb-4">
              <ShieldCheck className="w-7 h-7 text-blue-600" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-center" style={{ color: BRAND }}>
              First-Time Setup
            </h1>
            <p className="text-sm text-gray-500 mt-1 text-center">
              Create the initial administrator account for this hospital.
            </p>
          </div>

          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-5">
            <p className="text-xs text-yellow-800 leading-relaxed">
              This only works once. If an admin account already exists, this will fail —
              use the regular sign-in page instead.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm outline-none transition-all"
                  onFocus={e => (e.target.style.borderColor = ACCENT)}
                  onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@hospital.org"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm outline-none transition-all"
                  onFocus={e => (e.target.style.borderColor = ACCENT)}
                  onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm outline-none transition-all"
                  onFocus={e => (e.target.style.borderColor = ACCENT)}
                  onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-lg font-semibold text-sm transition-all disabled:opacity-50"
              style={{ backgroundColor: BRAND, color: ACCENT }}
              onMouseEnter={e => {
                if (!isLoading) e.currentTarget.style.opacity = '0.9';
              }}
              onMouseLeave={e => {
                if (!isLoading) e.currentTarget.style.opacity = '1';
              }}
            >
              {isLoading ? 'Creating account...' : 'Create Admin Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BootstrapAdmin;