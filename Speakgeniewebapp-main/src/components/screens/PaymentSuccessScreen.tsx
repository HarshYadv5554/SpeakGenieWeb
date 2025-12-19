import React from 'react';
import { CheckCircle, X } from 'lucide-react';

interface PaymentSuccessScreenProps {
  onContinue: () => void;
  onClose: () => void;
}

const PaymentSuccessScreen: React.FC<PaymentSuccessScreenProps> = ({ onContinue, onClose }) => {
  return (
    <div className="h-screen bg-gray-900/50 flex items-center justify-center w-full relative">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50"></div>
      
      {/* Success Modal */}
      <div className="relative z-10 bg-white rounded-3xl p-8 mx-6 w-full max-w-sm">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center"
        >
          <X className="w-4 h-4 text-gray-600" />
        </button>

        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center animate-bounce-in">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
        </div>

        {/* Success Message */}
        <div className="text-center mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Congratulations</h2>
          <p className="text-gray-600 leading-relaxed">
            You have successfully subscribed to the Premium Membership
          </p>
        </div>

        {/* Continue Button */}
        <button
          onClick={onContinue}
          className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-bold py-4 rounded-2xl hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg"
        >
          Learn Now
        </button>
      </div>
    </div>
  );
};

export default PaymentSuccessScreen;