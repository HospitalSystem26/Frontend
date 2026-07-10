import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Plus, User, Mail, Lock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const BRAND = '#010211';
const ACCENT = '#6FFBBE';

type Step = 1 | 2 | 3;

const Registration: React.FC = () => {
  const [step, setStep] = useState<Step>(1);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { registerPatient } = useAuth();
  const navigate = useNavigate();

  // Step 1 — Personal
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Step 2 — Professional
const [selectedRole, setSelectedRole] = useState<PrimaryRole | null>(null);
  const [department, setDepartment] = useState('');
  const [employeeId, setEmployeeId] = useState('');

  // Step 3 — Security
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const steps = [
    { num: 1, label: 'Personal' },
    { num: 2, label: 'Role Check' },
    { num: 3, label: 'Security' },
  ];

  const handleNext = () => {
    if (step === 1) {
      if (!username || !email) {
        setError('Please fill out all fields.');
        return;
      }
      setError('');
      setStep(2);
    } else if (step === 2) {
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
    if (!password) {
      setError('Password is required.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      await registerPatient(username, email, password);
      navigate('/verify-otp', { state: { email } });
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center relative py-8 px-4" style={{ backgroundColor: '#f0f4f8' }}>
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Registration Successful</h2>
          <p className="text-gray-600 mb-8">{success}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold transition-all"
            style={{ backgroundColor: BRAND, color: ACCENT }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '0.9')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
          >
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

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
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden">
          {/* Steps */}
          <div className="px-8 pt-8 pb-6 border-b border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-5">Patient Registration</h2>
            <div className="flex items-center gap-0">
              {steps.map((s, i) => (
                <React.Fragment key={s.num}>
                  <div className="flex flex-col items-center">
                    <div
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all"
                      style={{
                        backgroundColor: s.num < step ? BRAND : 'white',
                        borderColor: s.num <= step ? BRAND : '#e5e7eb',
                        color: s.num < step ? ACCENT : s.num === step ? BRAND : '#9ca3af',
                      }}
                    >
                      {s.num < step ? <Check className="w-4 h-4" /> : s.num}
                    </div>
                    <span
                      className="text-[11px] sm:text-xs font-semibold mt-1.5"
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

          {/* Content */}
          <div className="px-8 py-6">
            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                {error}
              </div>
            )}

            {step === 1 && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Personal Details</h3>
                <p className="text-sm text-gray-500 mb-5">
                  Let's start with your basic information.
                </p>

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
                        onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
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
                        onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Role Verification</h3>
                <p className="text-sm text-gray-500 mb-5">
                  Confirm your account type.
                </p>

                <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl mb-6">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <User className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-blue-900 mb-1">Patient Account</p>
                      <p className="text-xs text-blue-700 leading-relaxed">
                        This registration portal is for <strong>patients only</strong>. Staff accounts (Doctors, Nurses, Admins) must be created internally by your hospital administrator via the staff management portal.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Security</h3>
                <p className="text-sm text-gray-500 mb-5">
                  Create a secure password for your account.
                </p>

                <div className="space-y-4 mb-6">
                  <div>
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
                        onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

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
                onMouseEnter={e => {
                  if(!isLoading) e.currentTarget.style.opacity = '0.9';
                }}
                onMouseLeave={e => {
                  if(!isLoading) e.currentTarget.style.opacity = '1';
                }}
              >
                {step === 3 ? (isLoading ? 'Submitting...' : 'Complete Registration') : 'Continue'}{' '}
                {step < 3 && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>

            {/* Already have account */}
            <p className="text-center text-sm text-gray-500 mt-6">
              Already have an account?{' '}
              <Link
                to="/"
                className="font-semibold hover:underline"
                style={{ color: BRAND }}
              >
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