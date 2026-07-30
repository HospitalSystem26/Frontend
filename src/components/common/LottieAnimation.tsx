import React, { useState } from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { Activity, ShieldCheck, Stethoscope, Sparkles } from 'lucide-react';

interface LottieAnimationProps {
  src?: string;
  type?: string;
  className?: string;
}

const HealthcareVectorFallback: React.FC = () => {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-8 text-white">
      <div className="relative z-10 flex items-center justify-center mb-6">
        <div className="w-28 h-28 rounded-full bg-[#6FFBBE]/10 border border-[#6FFBBE]/30 flex items-center justify-center shadow-lg animate-pulse">
          <Stethoscope className="w-14 h-14 text-[#6FFBBE]" />
        </div>
        <div className="absolute w-36 h-36 rounded-full border border-[#6FFBBE]/20 animate-ping" />
      </div>

      <div className="text-center max-w-sm space-y-2 z-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#6FFBBE]/20 text-[#6FFBBE] text-xs font-bold uppercase tracking-wider rounded-full border border-[#6FFBBE]/40">
          <Sparkles className="w-3.5 h-3.5" /> Next-Gen HMS AI
        </span>
        <h3 className="text-2xl font-extrabold text-white">Advanced Healthcare Management</h3>
        <p className="text-xs text-gray-300 leading-relaxed">
          Integrated microservices, AI symptom triage, electronic health records, and instant appointment scheduling.
        </p>
      </div>

      <div className="absolute inset-0 bg-gradient-to-tr from-[#6FFBBE]/10 via-transparent to-teal-500/10 pointer-events-none rounded-2xl" />
    </div>
  );
};

const LottieAnimation: React.FC<LottieAnimationProps> = ({
  src = '/medical-healthcare.lottie',
  className = 'w-full h-72 sm:h-96 max-w-lg mx-auto',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return <HealthcareVectorFallback />;
  }

  return (
    <div className={`flex items-center justify-center relative ${className}`}>
      <DotLottieReact
        src={src}
        loop
        autoplay
        onError={() => setHasError(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
};

export default LottieAnimation;
