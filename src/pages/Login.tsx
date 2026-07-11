import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Plus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

const BRAND = '#010211';
const ACCENT = '#6FFBBE';

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [keepSigned, setKeepSigned] = useState(false);
  const { devLogin } = useAuth();
  const navigate = useNavigate();

  const handleLogin = (role: UserRole) => {
    devLogin(role);
    if (role === 'admin') navigate('/dashboard');
    else navigate('/doctor-dashboard');
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-y-auto py-8 px-4"
      style={{
        backgroundImage:
          'linear-gradient(rgba(1,2,17,0.7), rgba(1,2,17,0.7)), url(https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1600&q=80)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 sm:p-8">
        {/* Logo */}
        <div className="flex flex-col items-center mb-6">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
            style={{ backgroundColor: BRAND }}
          >
            <Plus className="w-7 h-7" style={{ color: ACCENT }} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-center" style={{ color: BRAND }}>
            MediCore HMS
          </h1>
          <p className="text-sm text-gray-500 mt-1 text-center">Secure Staff Portal Sign In</p>
        </div>

        {/* Form */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Professional Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                placeholder="dr.smith@hospital.org"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg text-sm outline-none transition-all"
                style={{ '--tw-ring-color': ACCENT } as React.CSSProperties}
                onFocus={e => (e.target.style.borderColor = ACCENT)}
                onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5 gap-2">
              <label className="text-sm font-semibold text-gray-700">Password</label>
              <button
                className="text-sm font-semibold hover:underline whitespace-nowrap"
                style={{ color: BRAND }}
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-lg text-sm outline-none transition-all"
                onFocus={e => (e.target.style.borderColor = ACCENT)}
                onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="keep"
              checked={keepSigned}
              onChange={e => setKeepSigned(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 flex-shrink-0"
              style={{ accentColor: BRAND }}
            />
            <label htmlFor="keep" className="text-sm text-gray-600">
              Keep me securely signed in
            </label>
          </div>

          {/* Login buttons — both share the same bordered style now */}
          <div className="space-y-2 pt-1">
            <button
              onClick={() => handleLogin('admin')}
              className="w-full py-3 rounded-lg font-semibold text-sm transition-all border-2"
              style={{ borderColor: BRAND, color: BRAND, backgroundColor: 'transparent' }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = BRAND;
                e.currentTarget.style.color = ACCENT;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = BRAND;
              }}
            >
              Sign In to Portal (Admin / Executive)
            </button>
            <button
              onClick={() => handleLogin('doctor')}
              className="w-full py-3 rounded-lg font-semibold text-sm transition-all border-2"
              style={{ borderColor: BRAND, color: BRAND, backgroundColor: 'transparent' }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = BRAND;
                e.currentTarget.style.color = ACCENT;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = BRAND;
              }}
            >
              Sign In as Doctor
            </button>
          </div>
        </div>

        {/* SSO */}
        <div className="mt-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-gray-200"></div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider text-center whitespace-nowrap">
              Or continue with SSO
            </span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <button className="flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 border border-gray-200 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                <path fill="#00A4EF" d="M0 0h11v11H0z" />
                <path fill="#7FBA00" d="M13 0h11v11H13z" />
                <path fill="#FFB900" d="M13 13h11v11H13z" />
                <path fill="#F25022" d="M0 13h11v11H0z" />
              </svg>
              Microsoft
            </button>
            <button className="flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 border border-gray-200 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="12" fill="#010211" />
                <text x="12" y="16" textAnchor="middle" fill="#6FFBBE" fontSize="10" fontWeight="bold">
                  G
                </text>
              </svg>
              Google
            </button>
          </div>
        </div>

        {/* Sign up link */}
        <p className="text-center text-sm text-gray-500 mt-5">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-semibold hover:underline transition-all"
            style={{ color: BRAND }}
            onMouseEnter={e => (e.currentTarget.style.color = '#6FFBBE')}
            onMouseLeave={e => (e.currentTarget.style.color = BRAND)}
          >
            Sign up here
          </Link>
        </p>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-3 leading-relaxed">
          By signing in, you agree to the{' '}
          <a href="#" className="underline" style={{ color: BRAND }}>
            Terms of Service
          </a>{' '}
          and acknowledge our{' '}
          <a href="#" className="underline" style={{ color: BRAND }}>
            Privacy Policy
          </a>
          . Unauthorized access is strictly prohibited.
        </p>
      </div>
    </div>
  );
};

export default Login;