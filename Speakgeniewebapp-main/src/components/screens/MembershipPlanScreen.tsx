import React, { useState } from 'react';
import { ChevronLeft, Crown, Star, CheckCircle, Puzzle, MessageCircle } from 'lucide-react';

interface MembershipPlanScreenProps {
  onBack: () => void;
  onNavigateToPayment: (plan: 'monthly' | 'annual') => void;
}

const MembershipPlanScreen: React.FC<MembershipPlanScreenProps> = ({ onBack, onNavigateToPayment }) => {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');

  const features = [
    {
      icon: <Star className="w-5 h-5" />,
      title: "24/7 Personal AI Tutor"
    },
    {
      icon: <Puzzle className="w-5 h-5" />,
      title: "Personalized Learning Journey"
    },
    {
      icon: <CheckCircle className="w-5 h-5" />,
      title: "Unlimited Lessons & Practice"
    },
    {
      icon: <MessageCircle className="w-5 h-5" />,
      title: "Master 100+ Real-Life Scenarios"
    },
    {
      icon: <Star className="w-5 h-5" />,
      title: "AI-Powered Feedback for Fluency"
    }
  ];

  return (
    <div className="h-screen flex flex-col w-full relative overflow-hidden">
      {/* Green Background Section */}
      <div className="bg-gradient-to-b from-green-500 via-green-500 to-green-400 relative">
        {/* Header with Back Button and Title */}
        <div className="relative flex items-center justify-center px-4 py-3" style={{ paddingTop: 'max(1rem, calc(1rem + env(safe-area-inset-top)))' }}>
          <button
            onClick={onBack}
            className="absolute left-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center"
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>
          
          {/* Crown and Title Section - Centered */}
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg mb-2">
              <Crown className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-white">Go Premium</h1>
              <h2 className="text-lg font-semibold text-white">Learn Like Never Before!</h2>
              <p className="text-white/90 text-sm">Start your journey for just ₹250/- month</p>
            </div>
          </div>
        </div>

        {/* Features Section - Centered */}
        <div className="px-6 py-6">
          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  {React.cloneElement(feature.icon, { className: "w-4 h-4 text-white" })}
                </div>
                <span className="text-white font-medium text-base">{feature.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* White Bottom Section - Scrollable */}
      <div className="flex-1 bg-white overflow-y-auto">
        <div className="px-6 py-6 min-h-full flex flex-col">
          <h3 className="text-xl font-bold text-gray-900 text-center mb-6">Membership Plan</h3>
          
          <div className="grid grid-cols-2 gap-4 items-start flex-1">
            {/* 6 Month Plan */}
            <div 
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                selectedPlan === 'monthly' 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-gray-200 bg-white'
              }`}
              onClick={() => setSelectedPlan('monthly')}
            >
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-semibold text-gray-900">6 Month Plan</h4>
                <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 ${
                  selectedPlan === 'monthly' 
                    ? 'border-green-500 bg-green-500' 
                    : 'border-gray-300'
                }`}>
                  {selectedPlan === 'monthly' && (
                    <div className="w-full h-full rounded-full bg-white scale-50"></div>
                  )}
                </div>
              </div>
              
              <div className="space-y-1">
                <div className="flex items-baseline space-x-2">
                  <span className="text-2xl font-bold text-gray-900">₹1800</span>
                  <span className="text-sm text-gray-500 line-through">₹2100</span>
                </div>
                <p className="text-sm text-gray-600">Monthly ₹300/-</p>
              </div>
            </div>

            {/* Annual Plan */}
            <div className="relative">
              <div className="absolute -top-3 right-3 z-10">
                <div className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  Most Popular
                </div>
              </div>
              <div 
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  selectedPlan === 'annual' 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-gray-200 bg-white'
                }`}
                onClick={() => setSelectedPlan('annual')}
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-semibold text-gray-900">Annual Plan</h4>
                  <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 ${
                    selectedPlan === 'annual' 
                      ? 'border-green-500 bg-green-500' 
                      : 'border-gray-300'
                  }`}>
                    {selectedPlan === 'annual' && (
                      <div className="w-full h-full rounded-full bg-white scale-50"></div>
                    )}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-baseline space-x-2">
                    <span className="text-2xl font-bold text-gray-900">₹3000</span>
                    <span className="text-sm text-gray-500 line-through">₹6000</span>
                  </div>
                  <p className="text-sm text-gray-600">Monthly ₹250/-</p>
                </div>
              </div>
            </div>
          </div>

          {/* Fixed Bottom Section */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            {/* Upgrade Button */}
            <button
              onClick={() => onNavigateToPayment(selectedPlan)}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-bold py-4 rounded-2xl hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg"
            >
              Upgrade to Premium
            </button>

            {/* Terms */}
            <p className="text-xs text-gray-600 text-center mt-4 pb-4">
              By Upgrading you agree to our{' '}
              <span className="text-green-600 underline">Terms of use</span>
              {' '}&{' '}
              <span className="text-green-600 underline">Privacy Policy</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MembershipPlanScreen;