import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Plus, Sparkles, ShieldAlert, ArrowRight } from 'lucide-react';
import { AUTH_API, parseApiError } from '../services/api';
import { useAuth, AccountNotVerifiedError } from '../hooks/useAuth';
import LottieAnimation from '../components/common/LottieAnimation';

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [keepSigned, setKeepSigned] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email, password);
      navigate('/home');
    } catch (err: any) {
      if (err instanceof AccountNotVerifiedError) {
        navigate('/verify-otp', { state: { email } });
        return;
      }
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Please enter your email address first to reset your password.');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const response = await fetch(`${AUTH_API}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        throw new Error(await parseApiError(response, 'Failed to initiate password reset'));
      }
      navigate('/reset-password-otp', { state: { email } });
    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 flex items-stretch overflow-hidden">
      {/* LEFT COLUMN: Clean Professional Login Form (50% on desktop) */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-12 bg-white z-10 overflow-y-auto">
        <div>
          {/* Header & Logo */}
          <div className="flex items-center justify-between mb-10 sm:mb-14">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#010211] flex items-center justify-center text-[#6FFBBE] shadow-md">
                <Plus className="w-6 h-6 stroke-[3]" />
              </div>
              <div>
                <h1 className="font-extrabold text-xl tracking-tight text-gray-900">MediCore HMS</h1>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Enterprise Healthcare System</p>
              </div>
            </Link>
          </div>

          {/* Form Header */}
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">Sign In</h2>
            <p className="text-sm text-gray-500 mt-1.5">Enter your credentials to access your secure portal.</p>
          </div>

          {/* Form */}
          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  placeholder="name@hospital.com"
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-[#010211] focus:bg-white transition-all"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-semibold text-teal-600 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#6FFBBE]/30 focus:border-[#010211] focus:bg-white transition-all"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={keepSigned}
                  onChange={e => setKeepSigned(e.target.checked)}
                  className="rounded border-gray-300 text-[#010211] focus:ring-[#6FFBBE]"
                />
                Keep me signed in
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-[#010211] text-[#6FFBBE] rounded-xl text-sm font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50 mt-2"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-[#6FFBBE] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Sign In <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer Register Link */}
          <div className="mt-8 text-center">
            <p className="text-xs text-gray-500">
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-[#010211] hover:underline">
                Create Account
              </Link>
            </p>
          </div>
        </div>

        {/* System Status Footer */}
        <div className="pt-6 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
          <span>MediCore Healthcare Portal</span>
          <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Secure System Active
          </span>
        </div>
      </div>

      {/* RIGHT COLUMN: Premium DotLottie Healthcare Animation Canvas */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-[#010211] via-[#0d142b] to-[#010211] p-12 flex-col justify-between relative overflow-hidden text-white">
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-[#6FFBBE]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Top Badges */}
        <div className="flex items-center justify-between z-10">
          <span className="px-3.5 py-1.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-xs font-bold text-[#6FFBBE] uppercase tracking-wider flex items-center gap-2 shadow-sm">
            <Sparkles className="w-4 h-4 text-[#6FFBBE]" /> AI Clinical Management
          </span>
        </div>

        {/* Center Lottie Healthcare Animation */}
        <div className="relative z-10 my-auto py-4">
          <LottieAnimation src="/medical-healthcare.lottie" className="w-full h-80 max-h-[380px]" />
          
          <div className="mt-6 text-center space-y-2.5 max-w-md mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              Integrated Clinical Intelligence
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed font-normal">
              Empowering healthcare providers and patients with AI symptom triage, electronic medical records, and automated consultation workflows.
            </p>
          </div>
        </div>

        {/* Bottom Feature Badges Grid */}
        <div className="grid grid-cols-3 gap-3 z-10">
          <div className="p-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-center">
            <p className="text-lg font-extrabold text-[#6FFBBE]">99.8%</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Triage Accuracy</p>
          </div>
          <div className="p-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-center">
            <p className="text-lg font-extrabold text-[#6FFBBE]">24/7</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Virtual Care Assistant</p>
          </div>
          <div className="p-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-center">
            <p className="text-lg font-extrabold text-[#6FFBBE]">256-Bit</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Encrypted Records</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;