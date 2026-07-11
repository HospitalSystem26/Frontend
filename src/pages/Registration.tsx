import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Plus, User, Mail, Lock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const BRAND = '#010211';
const ACCENT = '#6FFBBE';

type Step = 1 | 2 | 3;

const Registration: React.FC = () => {
  const [step,      setStep]      = useState<Step>(1);
  const [username,  setUsername]  = useState('');
  const [email,     setEmail]     = useState('');
  const [password,  setPassword]  = useState('');
  const [error,     setError]     = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { registerPatient } = useAuth();
  const navigate = useNavigate();

  const steps = [
    { num: 1, label: 'Personal'  },
    { num: 2, label: 'Role Info' },
    { num: 3, label: 'Security'  },
  ];

  const handleNext = () => {
    if (step === 1) {
      if (!username.trim() || !email.trim()) {
        setError('Please fill out all fields.');
        return;
      }
      setError('');
      setStep(2);
    } else if (step === 2) {
      setError('');
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((step - 1) as Step);
      setError('');
    }
  };

  const handleSubmit = async () => {
    if (!password.trim()) {
      setError('Password is required.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      await registerPatient(username, email, password);
      navigate('/verify-email');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#f0f4f8' }}>
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-5 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: BRAND }}
          >
            <Plus className="w-5 h-5" style={{ color: ACCENT }} />
          </div>
          <span className="font-bold text-lg" style={{ color: BRAND }}>MediCore HMS</span>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 text-sm font-medium hover:underline"
          style={{ color: BRAND }}
        >
          <ArrowLeft className="w-4 h-4" /> Return to Login
        </Link>
      </header>

      {/* Form card */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden">
          {/* Step indicators */}
          <div className="px-8 pt-8 pb-6 border-b border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-5">Patient Registration</h2>
            <div className="flex items-center">
              {steps.map((s, i) => (
                <React.Fragment key={s.num}>
                  <div className="flex flex-col items-center">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all"
                      style={{
                        backgroundColor: s.num < step ? BRAND : 'white',
                        borderColor:     s.num <= step ? BRAND : '#e5e7eb',
                        color:           s.num < step ? ACCENT : s.num === step ? BRAND : '#9ca3af',
                      }}
                    >
                      {s.num < step ? <Check className="w-4 h-4" /> : s.num}
                    </div>
                    <span
                      className="text-xs font-semibold mt-1.5"
                      style={{ color: s.num === step ? BRAND : '#9ca3af' }}
                    >
                      {s.label}
                    </span>
                  </div>
                  {i < steps.length - 1 && (
                    <div
                      className="flex-1 h-0.5 mx-2 mb-5"
                      style={{ backgroundColor: s.num < step ? BRAND : '#e5e7eb' }}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Step content */}
          <div className="px-8 py-6">
            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                {error}
              </div>
            )}

            {/* Step 1 — Personal details */}
            {step === 1 && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Personal Details</h3>
                <p className="text-sm text-gray-500 mb-5">Let's start with your basic information.</p>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        placeholder="John Doe"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm outline-none placeholder:text-gray-400"
                        onFocus={e => (e.target.style.borderColor = ACCENT)}
                        onBlur={e  => (e.target.style.borderColor = '#e5e7eb')}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="john@example.com"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm outline-none placeholder:text-gray-400"
                        onFocus={e => (e.target.style.borderColor = ACCENT)}
                        onBlur={e  => (e.target.style.borderColor = '#e5e7eb')}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Step 2 — Role info */}
            {step === 2 && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Account Type</h3>
                <p className="text-sm text-gray-500 mb-5">Confirm your account type before continuing.</p>
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl mb-6">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <User className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-blue-900 mb-1">Patient Account</p>
                      <p className="text-xs text-blue-700 leading-relaxed">
                        This registration portal is for <strong>patients only</strong>. Staff accounts
                        (Doctors, Nurses, Admins) must be created internally by a hospital administrator.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Step 3 — Password */}
            {step === 3 && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Security</h3>
                <p className="text-sm text-gray-500 mb-5">Create a secure password for your account.</p>
                <div className="mb-6">
                  <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm outline-none placeholder:text-gray-400"
                      onFocus={e => (e.target.style.borderColor = ACCENT)}
                      onBlur={e  => (e.target.style.borderColor = '#e5e7eb')}
                    />
                  </div>
                </div>
              </>
            )}

            {/* Navigation buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <button
                onClick={handleBack}
                className={`flex items-center gap-2 px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all ${step === 1 ? 'invisible' : ''}`}
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={step === 3 ? handleSubmit : handleNext}
                disabled={isLoading}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all disabled:opacity-50"
                style={{ backgroundColor: BRAND, color: ACCENT }}
                onMouseEnter={e => { if (!isLoading) e.currentTarget.style.opacity = '0.9'; }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
              >
                {step === 3
                  ? (isLoading ? 'Submitting…' : 'Complete Registration')
                  : 'Continue'}
                {step < 3 && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-center text-sm text-gray-500 mt-6">
              Already have an account?{' '}
              <Link to="/" className="font-semibold hover:underline" style={{ color: BRAND }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Registration;
