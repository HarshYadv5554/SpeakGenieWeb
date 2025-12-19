import React, { useState, useEffect } from 'react';
import { RecaptchaVerifier, signInWithPhoneNumber, getAdditionalUserInfo, type ConfirmationResult } from 'firebase/auth';
import { auth } from '../../firebase/config';
import { IoChevronBackOutline } from 'react-icons/io5';

interface PhoneAuthProps {
  onSuccess: (isNewUser: boolean) => void;
  onBack?: () => void;
}

const countryCodes = [
  { code: '+91', country: 'India', flag: '🇮🇳' },
  { code: '+1', country: 'USA', flag: '🇺🇸' },
  { code: '+44', country: 'UK', flag: '🇬🇧' },
  { code: '+86', country: 'China', flag: '🇨🇳' },
  { code: '+81', country: 'Japan', flag: '🇯🇵' },
  { code: '+49', country: 'Germany', flag: '🇩🇪' },
  { code: '+33', country: 'France', flag: '🇫🇷' },
  { code: '+61', country: 'Australia', flag: '🇦🇺' },
];

const PhoneAuth: React.FC<PhoneAuthProps> = ({ onSuccess, onBack }) => {
  const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'phone' | 'verification'>('phone');
  const [resendTimer, setResendTimer] = useState(60); // 60 seconds timer
  const [canResend, setCanResend] = useState(false);

  // Timer countdown effect
  useEffect(() => {
    if (step === 'verification' && resendTimer > 0) {
      const timer = setTimeout(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (resendTimer === 0) {
      setCanResend(true);
    }
  }, [resendTimer, step]);

  // Cleanup reCAPTCHA verifier on unmount
  useEffect(() => {
    return () => {
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch (e) {
          // Ignore errors during cleanup
        }
        (window as any).recaptchaVerifier = undefined;
      }
    };
  }, []);

  const setupRecaptcha = () => {
    // Clean up existing verifier if any
    if (window.recaptchaVerifier) {
      try {
        window.recaptchaVerifier.clear();
      } catch (e) {
        console.warn('Error clearing existing reCAPTCHA:', e);
      }
      (window as any).recaptchaVerifier = undefined;
    }

    // Ensure container exists
    const container = document.getElementById('recaptcha-container');
    if (!container) {
      console.error('reCAPTCHA container not found');
      return;
    }

    // Create new verifier
    window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
      callback: () => {
        // reCAPTCHA solved
      }
    });
  };

  const sendVerificationCode = async () => {
    if (isDemoMode) {
      // In demo mode, bypass Firebase and proceed as if login succeeded
      setLoading(true);
      setError('');
      try {
        const fullPhoneNumber = countryCode + phoneNumber.replace(/\s/g, '');
        const demoUser = { uid: `demo-${fullPhoneNumber}`, phoneNumber: fullPhoneNumber };
        localStorage.setItem('speakgenie_demo_user', JSON.stringify(demoUser));
        onSuccess(true);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!phoneNumber.trim()) {
      setError('Please enter a valid phone number');
      return;
    }

    // Basic phone number validation (should be 10 digits for most countries)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phoneNumber.replace(/\s/g, ''))) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      setupRecaptcha();
      const appVerifier = window.recaptchaVerifier;
      const fullPhoneNumber = countryCode + phoneNumber.replace(/\s/g, '');
      const confirmation = await signInWithPhoneNumber(auth, fullPhoneNumber, appVerifier);
      setConfirmationResult(confirmation);
      setStep('verification');
      // Reset timer when sending OTP
      setResendTimer(60);
      setCanResend(false);
    } catch (error: any) {
      console.error('Error sending verification code:', error);
      if (error.code === 'auth/invalid-phone-number') {
        setError('Invalid phone number format.');
      } else if (error.code === 'auth/too-many-requests') {
        setError('Too many requests. Please try again later.');
      } else {
        setError(error.message || 'Failed to send verification code');
      }
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    if (!verificationCode.trim() || !confirmationResult) {
      setError('Please enter the verification code');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const credential = await confirmationResult.confirm(verificationCode);
      const additionalInfo = getAdditionalUserInfo(credential);
      const isNewUser = additionalInfo?.isNewUser ?? false;
      onSuccess(isNewUser);
    } catch (error: any) {
      console.error('Error verifying code:', error);
      setError('Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setStep('phone');
    setVerificationCode('');
    setError('');
  };

  if (step === 'verification') {
    return (
      <div className="min-h-[100dvh] bg-white flex flex-col w-full">
        {/* Header */}
        <div className="px-4 pt-12 pb-6 flex-shrink-0">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={handleBack}
              className="p-2 hover:bg-white/50 rounded-full transition-colors duration-150 touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Go back"
            >
              <IoChevronBackOutline size={20} className="text-gray-700" />
            </button>
            <div className="w-10" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 px-4 overflow-y-auto pb-[6rem]">
          <div className="py-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Enter OTP</h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                We've sent an SMS with an activation code to your phone {countryCode} {phoneNumber}
              </p>
            </div>

            <div className="space-y-6">
              {/* OTP Input Grid */}
              <div className="flex justify-center space-x-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <input
                    key={index}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    className={`w-12 h-12 border-2 rounded-xl text-center text-xl font-semibold focus:outline-none transition-all duration-200 ${verificationCode[index]
                        ? 'border-green-500 bg-green-50'
                        : error
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-300 focus:border-green-500'
                      }`}
                    value={verificationCode[index] || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^\d?$/.test(value)) {
                        const newCode = verificationCode.split('');
                        newCode[index] = value;
                        setVerificationCode(newCode.join(''));

                        // Auto-focus next input
                        if (value && index < 5) {
                          const target = e.target as HTMLInputElement;
                          const nextInput = target.parentElement?.children[index + 1] as HTMLInputElement;
                          nextInput?.focus();
                        }
                      }
                    }}
                    onKeyDown={(e) => {
                      // Handle backspace
                      if (e.key === 'Backspace' && !verificationCode[index] && index > 0) {
                        const target = e.target as HTMLInputElement;
                        const prevInput = target.parentElement?.children[index - 1] as HTMLInputElement;
                        prevInput?.focus();
                      }
                    }}
                  />
                ))}
              </div>

              {error && (
                <div className="text-center">
                  <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg mb-2">
                    {error === 'Invalid verification code' ? 'Wrong code, please try again' : error}
                  </div>
                </div>
              )}

              {/* Timer and Resend Link */}
              <div className="text-center space-y-2">
                {!canResend && (
                  <div>
                    <span className="text-gray-600 text-sm">Resend code in </span>
                    <span className="text-green-500 font-semibold">
                      {Math.floor(resendTimer / 60).toString().padStart(2, '0')}:
                      {(resendTimer % 60).toString().padStart(2, '0')}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-gray-600 text-sm">I didn't receive a code </span>
                  <button
                    onClick={() => {
                      setVerificationCode('');
                      setError('');
                      sendVerificationCode();
                    }}
                    disabled={!canResend}
                    className={`font-medium transition-colors duration-150 ${canResend
                        ? 'text-green-500 hover:text-green-600 cursor-pointer'
                        : 'text-gray-400 cursor-not-allowed'
                      }`}
                  >
                    Resend OTP
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Verify Button - Now in normal flow */}
        <div className="px-4 mt-6 pb-6" style={{ paddingBottom: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-bottom)))' }}>
          <button
            onClick={verifyCode}
            disabled={loading || verificationCode.length !== 6}
            className="w-full bg-green-500 hover:bg-green-600 active:bg-green-700 disabled:bg-gray-300 disabled:text-gray-500 text-white font-bold py-4 px-6 rounded-2xl text-lg transition-all duration-200 shadow-lg active:scale-95 touch-manipulation min-h-[56px]"
          >
            {loading ? 'Verifying...' : 'Verify & Continue'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-white flex flex-col w-full">
      {/* Header */}
      <div className="px-4 pt-12 pb-6 flex-shrink-0">
        <div className="flex items-center justify-between mb-6">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/50 rounded-full transition-colors duration-150 touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Go back"
            >
              <IoChevronBackOutline size={20} className="text-gray-700" />
            </button>
          )}
          <div className="w-10" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 overflow-y-auto pb-[6rem]">
        <div className="py-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Login to your account</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Give us your WhatsApp Number, we will send OTP to this number.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Phone Number</label>
              <div className="relative">
                <div className="flex gap-3">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="px-3 py-4 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white text-base min-w-[90px] shrink-0"
                  >
                    {countryCodes.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.flag} {country.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    maxLength={10}
                    className="flex-1 px-4 py-4 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-lg min-w-0"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-lg">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Button - Now in normal flow */}
        <div className="px-4 mt-6">
          <button
            onClick={sendVerificationCode}
            disabled={loading || !phoneNumber}
            className="w-full bg-green-500 hover:bg-green-600 active:bg-green-700 disabled:bg-gray-300 disabled:text-gray-500 text-white font-bold py-4 px-6 rounded-2xl text-lg transition-all duration-200 shadow-lg active:scale-95 touch-manipulation min-h-[56px]"
          >
            {loading ? 'Sending...' : 'Get OTP'}
          </button>
        </div>

        {/* Terms - Now at bottom */}
        <div className="text-center mt-4 px-4 pb-6" style={{ paddingBottom: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-bottom)))' }}>
          <p className="text-xs text-gray-500 leading-relaxed">
            By continuing, you agree to our{' '}
            <a
              href="https://speakgenie.com/terms.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-500 font-medium hover:underline"
            >
              Terms
            </a>{' '}
            &{' '}
            <a
              href="https://speakgenie.com/privacy.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-500 font-medium hover:underline"
            >
              Privacy Policy
            </a>
          </p>
        </div>
      </div>

      <div id="recaptcha-container"></div>
    </div>
  );
};

export default PhoneAuth;