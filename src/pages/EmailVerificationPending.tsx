import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MailCheck } from 'lucide-react';

const EmailVerificationPending: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-[#010211] flex items-center justify-center">
            <span className="text-[#6FFBBE] font-bold text-sm">M</span>
          </div>
          <span className="font-bold text-gray-900">MediCore HMS</span>
        </div>

        <div className="w-16 h-16 rounded-full bg-[#6FFBBE]/20 flex items-center justify-center mx-auto mb-6">
          <MailCheck className="w-8 h-8 text-[#010211]" />
        </div>

        <h1 className="text-xl font-bold text-gray-900 mb-2">Check Your Email</h1>
        <p className="text-sm text-gray-500 leading-relaxed mb-8">
          We've sent a verification link to your email address. Please check your inbox and click the link to activate your account.
        </p>

        <button
          onClick={() => navigate('/')}
          className="w-full py-3 bg-[#010211] text-[#6FFBBE] rounded-lg text-sm font-semibold hover:opacity-90 transition-all"
        >
          Back to Login
        </button>

        <p className="text-xs text-gray-400 mt-6">
          Didn't receive the email? Check your spam folder or contact your administrator.
        </p>
      </div>
    </div>
  );
};

export default EmailVerificationPending;
