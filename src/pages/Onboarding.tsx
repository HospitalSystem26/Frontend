import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, CheckCircle2, ArrowRight, ShieldCheck, Stethoscope, Heart, User, Calendar, Bot } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import LottieAnimation from '../components/common/LottieAnimation';

const specialtiesList = [
  { id: 'CARDIOLOGY', name: 'Cardiology & Heart Care', icon: Heart, color: 'text-red-500 bg-red-50' },
  { id: 'NEUROLOGY', name: 'Neurology & Brain Health', icon: Stethoscope, color: 'text-purple-500 bg-purple-50' },
  { id: 'PEDIATRICS', name: 'Pediatrics & Child Health', icon: User, color: 'text-blue-500 bg-blue-50' },
  { id: 'GENERAL_PRACTICE', name: 'General Family Practice', icon: ShieldCheck, color: 'text-emerald-500 bg-emerald-50' },
];

const Onboarding: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>(['CARDIOLOGY', 'GENERAL_PRACTICE']);
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [emergencyNotify, setEmergencyNotify] = useState(true);

  const toggleSpecialty = (id: string) => {
    setSelectedSpecialties(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleFinish = () => {
    navigate('/home');
  };

  return (
    <MainLayout searchPlaceholder="Search onboarding guide...">
      <div className="p-4 sm:p-8 max-w-4xl mx-auto space-y-6">

        {/* Stepper Header */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="px-3 py-1 bg-[#6FFBBE]/15 text-[#010211] border border-[#6FFBBE]/30 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" /> Healthcare Onboarding
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                {step === 1 && 'Welcome to MediCore Healthcare'}
                {step === 2 && 'Choose Your Medical Care Focus'}
                {step === 3 && 'AI Triage & Clinical Assistant Ready'}
              </h1>
            </div>
            <span className="text-xs font-bold text-gray-400">Step {step} of 3</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-[#010211] h-full transition-all duration-500 ease-out"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* STEP 1: Welcome & Profile Overview */}
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Your Complete Digital Health Portal</h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                MediCore HMS connects you directly with certified specialists, automated AI symptom analysis, emergency hospital triage, and transparent billing.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900">AI Symptom Triage</p>
                    <p className="text-[11px] text-gray-500">24/7 symptom checker with immediate ER recommendations.</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900">Live Doctor Booking</p>
                    <p className="text-[11px] text-gray-500">Browse verified doctors, availability slots, and book instantly.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-3 bg-[#010211] text-[#6FFBBE] rounded-xl text-sm font-bold hover:opacity-90 transition-all inline-flex items-center gap-2 shadow-md"
                >
                  Continue to Specialty Care <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <LottieAnimation type="doctor" className="w-full h-72" />
            </div>
          </div>
        )}

        {/* STEP 2: Specialty Selection */}
        {step === 2 && (
          <div className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Select Specialties of Interest</h2>
              <p className="text-sm text-gray-500 mt-1">We will tailor your doctor recommendations and AI health insights based on your choices.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {specialtiesList.map(item => {
                const isSelected = selectedSpecialties.includes(item.id);
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleSpecialty(item.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-[#010211] bg-teal-50/40 ring-2 ring-[#010211]/10'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-bold text-gray-900">{item.name}</p>
                    </div>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-teal-600 flex-shrink-0" />}
                  </div>
                );
              })}
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-gray-100">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-900"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="px-6 py-3 bg-[#010211] text-[#6FFBBE] rounded-xl text-sm font-bold hover:opacity-90 transition-all inline-flex items-center gap-2 shadow-md"
              >
                Continue to AI Setup <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: AI Feature Tour & Launch */}
        {step === 3 && (
          <div className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 text-center">
            <div className="max-w-md mx-auto space-y-2">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#010211] text-[#6FFBBE] flex items-center justify-center shadow-md mb-4">
                <Bot className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">You Are All Set!</h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Your profile is active. You can now use the AI Symptom Checker, browse verified specialists, or manage appointments.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
              <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl space-y-2">
                <Bot className="w-5 h-5 text-teal-600" />
                <p className="text-xs font-bold text-gray-900">AI Symptom Chat</p>
                <p className="text-[11px] text-gray-500">Conversational symptom analysis and triage.</p>
              </div>
              <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl space-y-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <p className="text-xs font-bold text-gray-900">Instant Appointments</p>
                <p className="text-[11px] text-gray-500">Book in-person or video consultations.</p>
              </div>
              <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl space-y-2">
                <ShieldCheck className="w-5 h-5 text-purple-600" />
                <p className="text-xs font-bold text-gray-900">Secure Records</p>
                <p className="text-[11px] text-gray-500">HIPAA compliant health data protection.</p>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 flex justify-center gap-3">
              <button
                onClick={handleFinish}
                className="px-8 py-3.5 bg-[#010211] text-[#6FFBBE] rounded-xl text-sm font-bold hover:opacity-90 transition-all inline-flex items-center gap-2 shadow-lg"
              >
                Launch Healthcare Dashboard <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>
    </MainLayout>
  );
};

export default Onboarding;
