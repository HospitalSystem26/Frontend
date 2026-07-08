import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Stethoscope, Plus, ShieldCheck } from 'lucide-react';

const BRAND = '#010211';
const ACCENT = '#6FFBBE';

type Step = 1 | 2 | 3;
type PrimaryRole = 'Doctor' | 'Nurse' | 'Admin';

const Registration: React.FC = () => {
  const [step, setStep] = useState<Step>(2);
  const [selectedRole, setSelectedRole] = useState<PrimaryRole>('Nurse');
  const [department, setDepartment] = useState('');
  const navigate = useNavigate();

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
          <span className="font-bold text-lg" style={{ color: BRAND }}>
            MediCore HMS
          </span>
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
          {/* Steps */}
          <div className="px-8 pt-8 pb-6 border-b border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-5">Staff Registration</h2>
            <div className="flex items-center gap-0">
              {steps.map((s, i) => (
                <React.Fragment key={s.num}>
                  <div className="flex flex-col items-center">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all"
                      style={{
                        backgroundColor: s.num < step ? BRAND : s.num === step ? 'white' : 'white',
                        borderColor: s.num <= step ? BRAND : '#e5e7eb',
                        color: s.num < step ? ACCENT : s.num === step ? BRAND : '#9ca3af',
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

          {/* Content */}
          <div className="px-8 py-6">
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
                    onClick={() => setSelectedRole(label)}
                    className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all"
                    style={{
                      borderColor: selectedRole === label ? BRAND : '#e5e7eb',
                      backgroundColor: selectedRole === label ? `${BRAND}08` : 'white',
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center"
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

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                  Department Assignment
                </label>
                <div className="relative">
                  <select
                    value={department}
                    onChange={e => setDepartment(e.target.value)}
                    className="w-full appearance-none border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none bg-white pr-8"
                    onFocus={e => (e.target.style.borderColor = ACCENT)}
                    onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                  >
                    <option value="">Select Department</option>
                    <option value="cardiology">Cardiology</option>
                    <option value="neurology">Neurology</option>
                    <option value="pediatrics">Pediatrics</option>
                    <option value="emergency">Emergency</option>
                    <option value="surgery">Surgery</option>
                  </select>
                  <svg
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                  Employee ID (If known)
                </label>
                <input
                  type="text"
                  placeholder="e.g. MED-2024-001"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none placeholder:text-gray-400"
                  onFocus={e => (e.target.style.borderColor = ACCENT)}
                  onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <button
                onClick={() => setStep(s => (s > 1 ? ((s - 1) as Step) : s))}
                className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={() => {
                  if (step < 3) setStep(s => ((s + 1) as Step));
                  else navigate('/');
                }}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all"
                style={{ backgroundColor: BRAND, color: ACCENT }}
                onMouseEnter={e => (e.currentTarget.style.opacity = '0.9')}
                onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
              >
                {step === 3 ? 'Complete Registration' : 'Continue to Security'}{' '}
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
