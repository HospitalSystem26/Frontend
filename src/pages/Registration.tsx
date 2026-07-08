import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Check, Stethoscope, Plus, ShieldCheck,
  ChevronDown, Eye, EyeOff, Lock, Mail, User as UserIcon, Phone,
} from 'lucide-react';

const BRAND = '#010211';
const ACCENT = '#6FFBBE';

type Step = 1 | 2 | 3;
type PrimaryRole = 'Doctor' | 'Nurse' | 'Admin';

const departmentOptions = [
  { value: '', label: 'Select Department' },
  { value: 'cardiology', label: 'Cardiology' },
  { value: 'neurology', label: 'Neurology' },
  { value: 'pediatrics', label: 'Pediatrics' },
  { value: 'emergency', label: 'Emergency' },
  { value: 'surgery', label: 'Surgery' },
];

// Custom-styled dropdown — same pattern used on the Doctors directory page,
// so the open menu can actually be themed instead of falling back to native <select> styling.
const CustomDropdown: React.FC<{
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}> = ({ value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const selectedLabel = options.find(o => o.value === value)?.label ?? options[0].label;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-2 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none bg-white hover:border-gray-300 transition-all"
      >
        <span className={value ? 'text-gray-700' : 'text-gray-400'}>{selectedLabel}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1.5 w-full bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-20 max-h-56 overflow-y-auto">
            {options.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-sm text-left transition-colors ${
                  value === opt.value ? 'text-[#010211] font-semibold bg-[#6FFBBE]/10' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {opt.label}
                {value === opt.value && <Check className="w-4 h-4 text-[#010211]" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const Registration: React.FC = () => {
  const [step, setStep] = useState<Step>(1);
  const [error, setError] = useState<string | null>(null);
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
    { num: 2, label: 'Professional' },
    { num: 3, label: 'Security' },
  ];

  const roles: { label: PrimaryRole; sub: string; icon: React.ElementType }[] = [
    { label: 'Doctor', sub: 'Medical Staff', icon: Stethoscope },
    { label: 'Nurse', sub: 'Clinical Staff', icon: Plus },
    { label: 'Admin', sub: 'Operations', icon: ShieldCheck },
  ];

  const goBack = () => {
    setError(null);
    setStep(s => (s > 1 ? ((s - 1) as Step) : s));
  };

  const goNext = () => {
    setError(null);

    if (step === 1) {
      if (!firstName.trim() || !lastName.trim() || !email.trim()) {
        setError('Please fill in your first name, last name, and email to continue.');
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!department) {
        setError('Please select a department to continue.');
        return;
      }
      setStep(3);
      return;
    }

    // Step 3 — final submit
    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    navigate('/');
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
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden">
          {/* Steps */}
          <div className="px-5 sm:px-8 pt-6 sm:pt-8 pb-6 border-b border-gray-100">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">Staff Registration</h2>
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
          <div className="px-5 sm:px-8 py-6">

            {/* Step 1 — Personal */}
            {step === 1 && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Personal Information</h3>
                <p className="text-sm text-gray-500 mb-5">
                  Let's start with the basics — how should we identify you in the system?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">First Name</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={firstName}
                        onChange={e => setFirstName(e.target.value)}
                        placeholder="Jane"
                        className="w-full pl-9 pr-3 border border-gray-200 rounded-lg py-2.5 text-sm outline-none placeholder:text-gray-400 transition-all"
                        onFocus={e => (e.target.style.borderColor = ACCENT)}
                        onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Last Name</label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={e => setLastName(e.target.value)}
                      placeholder="Doe"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none placeholder:text-gray-400 transition-all"
                      onFocus={e => (e.target.style.borderColor = ACCENT)}
                      onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="jane.doe@hospital.org"
                        className="w-full pl-9 pr-3 border border-gray-200 rounded-lg py-2.5 text-sm outline-none placeholder:text-gray-400 transition-all"
                        onFocus={e => (e.target.style.borderColor = ACCENT)}
                        onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="(555) 100-0000"
                        className="w-full pl-9 pr-3 border border-gray-200 rounded-lg py-2.5 text-sm outline-none placeholder:text-gray-400 transition-all"
                        onFocus={e => (e.target.style.borderColor = ACCENT)}
                        onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Step 2 — Professional */}
            {step === 2 && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Professional Details</h3>
                <p className="text-sm text-gray-500 mb-5">
                  Select your primary role and department to set up your access privileges.
                </p>

                <div className="mb-5">
                  <label className="text-sm font-semibold text-gray-700 mb-3 block">Primary Role</label>
                  <div className="grid grid-cols-3 gap-3">
                    {roles.map(({ label, sub, icon: Icon }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setSelectedRole(label)}
                        className="flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl border-2 transition-all"
                        style={{
                          borderColor: selectedRole === label ? BRAND : '#e5e7eb',
                          backgroundColor: selectedRole === label ? `${BRAND}08` : 'white',
                        }}
                      >
                        <div
                          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center"
                          style={{
                            backgroundColor: selectedRole === label ? `${BRAND}15` : '#f3f4f6',
                          }}
                        >
                          <Icon
                            className="w-5 h-5"
                            style={{ color: selectedRole === label ? BRAND : '#6b7280' }}
                          />
                        </div>
                        <div className="text-center">
                          <p
                            className="text-sm font-semibold"
                            style={{ color: selectedRole === label ? BRAND : '#374151' }}
                          >
                            {label}
                          </p>
                          <p className="text-xs text-gray-400">{sub}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                      Department Assignment
                    </label>
                    <CustomDropdown value={department} options={departmentOptions} onChange={setDepartment} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                      Employee ID
                    </label>
                    <input
                      type="text"
                      value={employeeId}
                      onChange={e => setEmployeeId(e.target.value)}
                      placeholder="e.g. MED-2024-001"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none placeholder:text-gray-400 transition-all"
                      onFocus={e => (e.target.style.borderColor = ACCENT)}
                      onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                    />
                  </div>
                </div>
              </>
            )}

            {/* Step 3 — Security */}
            {step === 3 && (
              <>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Account Security</h3>
                <p className="text-sm text-gray-500 mb-5">
                  Create a password to protect your account. Use at least 8 characters.
                </p>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 border border-gray-200 rounded-lg py-2.5 text-sm outline-none transition-all"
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

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 border border-gray-200 rounded-lg py-2.5 text-sm outline-none transition-all"
                        onFocus={e => (e.target.style.borderColor = ACCENT)}
                        onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Validation error */}
            {error && (
              <p className="text-sm text-red-600 mb-4 -mt-2">{error}</p>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={goBack}
                disabled={step === 1}
                className="flex items-center gap-2 px-4 sm:px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={goNext}
                className="flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-lg text-sm font-semibold transition-all border-2"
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
                {step === 3 ? 'Complete Registration' : 'Continue'}{' '}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Already have account */}
            <p className="text-center text-sm text-gray-500 mt-4">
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