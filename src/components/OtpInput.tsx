import React, { useRef } from 'react';

interface OtpInputProps {
  otp: string[];
  setOtp: (otp: string[]) => void;
  disabled?: boolean;
  brandColor?: string;
  accentColor?: string;
}

const OtpInput: React.FC<OtpInputProps> = ({ 
  otp, 
  setOtp, 
  disabled = false,
  brandColor = '#010211',
  accentColor = '#6FFBBE'
}) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // only keep last digit
    setOtp(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
  };

  return (
    <div className="flex gap-3 justify-center mb-8" onPaste={handlePaste}>
      {otp.map((digit, i) => (
        <input
          key={i}
          ref={el => { inputRefs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={e => handleOtpChange(i, e.target.value)}
          onKeyDown={e => handleKeyDown(i, e)}
          disabled={disabled}
          className="w-12 h-14 text-center text-2xl font-bold border-2 rounded-xl outline-none transition-all"
          style={{
            borderColor: digit ? brandColor : '#e5e7eb',
            color: brandColor,
          }}
          onFocus={e => (e.target.style.borderColor = accentColor)}
          onBlur={e => (e.target.style.borderColor = digit ? brandColor : '#e5e7eb')}
        />
      ))}
    </div>
  );
};

export default OtpInput;
