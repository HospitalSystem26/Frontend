import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Plus, Mail, ArrowLeft, RefreshCw } from 'lucide-react';
import { AUTH_API } from '../services/api';
import OtpInput from '../components/OtpInput';

const BRAND = '#010211';
const ACCENT = '#6FFBBE';

const VerifyOtp: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Email is passed via navigation state from Registration
  const emailFromState: string = (location.state as any)?.email || '';
  const [email] = useState(emailFromState);

  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [resendMsg, setResendMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown timer for resend cooldown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  if (!email) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f0f4f8' }}>
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full text-center">
          <p className="text-gray-600 mb-4">No email address found. Please register first.</p>
          <Link to="/register" className="font-semibold hover:underline" style={{ color: BRAND }}>
            Go to Registration
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      setError('Please enter the full 6-digit code.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      const response = await fetch(`${AUTH_API}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: code }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Verification failed.');
      }

      setSuccess('Your email has been verified! Redirecting to login...');
      setTimeout(() => navigate('/', { state: { verified: true } }), 2500);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
      setOtp(['', '', '', '', '', '']);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isResending) return;
    setResendMsg('');
    setError('');
    setIsResending(true);
    try {
      const response = await fetch(`${AUTH_API}/auth/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to resend code.');
      }
      setResendMsg('A new code has been sent to your email.');
      setOtp(['', '', '', '', '', '']);
      setResendCooldown(60);
    } catch (err: any) {
      setError(err.message || 'Failed to resend code.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#f0f4f8' }}>
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-5 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: BRAND }}>
            <Plus className="w-5 h-5" style={{ color: ACCENT }} />
          </div>
          <span className="font-bold text-lg" style={{ color: BRAND }}>MediCore HMS</span>
        </div>
        <Link to="/" className="flex items-center gap-2 text-sm font-medium hover:underline" style={{ color: BRAND }}>
          <ArrowLeft className="w-4 h-4" /> Return to Login
        </Link>
      </header>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${BRAND}10` }}>
              <Mail className="w-8 h-8" style={{ color: BRAND }} />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">Check your email</h2>
          <p className="text-sm text-gray-500 text-center mb-1">
            We sent a 6-digit verification code to
          </p>
          <p className="text-sm font-semibold text-center mb-8" style={{ color: BRAND }}>{email}</p>

          {error && (
            <div className="mb-5 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-5 p-3 bg-green-50 text-green-700 text-sm rounded-lg border border-green-200">
              {success}
            </div>
          )}
          {resendMsg && !error && (
            <div className="mb-5 p-3 bg-blue-50 text-blue-700 text-sm rounded-lg border border-blue-200">
              {resendMsg}
            </div>
          )}

          {!success && (
            <form onSubmit={handleSubmit}>
              {/* OTP inputs */}
              <OtpInput 
                otp={otp} 
                setOtp={(newOtp) => {
                  setOtp(newOtp);
                  setError('');
                }} 
                disabled={isSubmitting} 
                brandColor={BRAND}
                accentColor={ACCENT}
              />

              <button
                type="submit"
                disabled={isSubmitting || otp.join('').length < 6}
                className="w-full py-3 rounded-lg font-semibold text-sm transition-all disabled:opacity-50"
                style={{ backgroundColor: BRAND, color: ACCENT }}
                onMouseEnter={e => { if (!isSubmitting) e.currentTarget.style.opacity = '0.9'; }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
              >
                {isSubmitting ? 'Verifying...' : 'Verify Email'}
              </button>
            </form>
          )}

          {/* Resend */}
          {!success && (
            <p className="text-center text-sm text-gray-500 mt-6">
              Didn't receive a code?{' '}
              <button
                onClick={handleResend}
                disabled={resendCooldown > 0 || isResending}
                className="font-semibold hover:underline disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1"
                style={{ color: BRAND }}
              >
                {isResending
                  ? 'Sending...'
                  : resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : <><RefreshCw className="w-3.5 h-3.5" /> Resend code</>}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
