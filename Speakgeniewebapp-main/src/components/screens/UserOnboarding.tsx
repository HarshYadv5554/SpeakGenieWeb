import React, { useState } from 'react';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../firebase/config';
import { IoChevronBackOutline } from 'react-icons/io5';
import { initializeProgressStats } from '../../services/progressStatsService';
import AvatarPickerModal from '../AvatarPickerModal';
import { getAssetUrl } from '../../utils/assetUrl';

interface UserOnboardingProps {
  onComplete: () => void;
}

interface OnboardingData {
  firstName: string;
  schoolName: string;
  grade: string;
  schoolBoard: string;
  gender: string;
  birthYear: string;
  englishLevel: 'beginner' | 'intermediate' | 'advanced';
  nativeLanguage: string;
  avatar: string;
}

const UserOnboarding: React.FC<UserOnboardingProps> = ({ onComplete }) => {
  const { user, refreshUserProfile } = useAuth() as any;
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    firstName: '',
    schoolName: '',
    grade: '',
    schoolBoard: '',
    gender: '',
    birthYear: '',
    englishLevel: 'beginner',
    nativeLanguage: 'hindi',
    avatar: ''
  });

  const grades = [
    'Pre-KG','LKG','UKG','1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'
  ];

  const schoolBoards = ['CBSE','ICSE','State Board','IB','IGCSE','Other'];

  const genders = [
    { id: 'male', label: 'Male', emoji: '👦' },
    { id: 'female', label: 'Female', emoji: '👧' },
    { id: 'other', label: 'Other', emoji: '🧒' }
  ];

  // First 10 avatars to display in onboarding
  const previewAvatars = [
    '10750675-c5e5-41df-8155-f09a7b7459cd.webp',
    '0f6b33d7-5bf4-47bb-a876-26421142b4c1.webp',
    '19a20bd3-077e-43c8-823b-58cd93f6a2f2.webp',
    '4300_4_03.webp',
    '4900_10_07.webp',
    '5rjg_q2ds_230531.webp',
    '612aea54-87b2-4325-8971-5e3708bf7766.webp',
    '7febc190-081f-49df-9d4d-6d309936e27f.webp',
    '9304574.webp',
    '9488646.webp',
  ].map(filename => getAssetUrl(`images/Profile/avatars/${filename}`));

  const handleNext = () => setCurrentStep((s) => Math.min(1, s + 1));
  const handleBack = () => setCurrentStep((s) => Math.max(0, s - 1));

  const handleComplete = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'users', user.uid), {
        ...data,
        hasCompletedOnboarding: true,
        experienceCounter: 0,
        createdAt: Timestamp.now(),
        phoneNumber: (user && user.phoneNumber) || null,
        totalTimeMs: 0,
        xp: {
          total: 0,
          level: 1,
          currentLevelXP: 0,
          nextLevelXP: 100,
          lastUpdated: Timestamp.now()
        },
        xpBreakdown: {
          aiCalling: 0,
          p2pCalling: 0,
          audioStories: 0,
          quizzes: 0,
          other: 0
        },
        weeklyXP: {},
        activityHistory: [],
        speakingStats: {
          overallAccuracy: 0,
          averageScores: {
            fluency: 0,
            pronunciation: 0,
            vocabulary: 0,
            confidence: 0,
            overall: 0
          },
          totalCallsCompleted: 0,
          totalCallDuration: 0,
          lastCallDate: Timestamp.now(),
          categoryScores: {
            vocabulary: 0,
            grammar: 0,
            pronunciation: 0,
            listening: 0
          }
        },
        progressStats: initializeProgressStats()
      });

      if (refreshUserProfile) await refreshUserProfile();
      onComplete();
    } catch (err) {
      console.error('Error saving user onboarding:', err);
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (currentStep === 0) {
      return (
        data.firstName.trim().length > 0 &&
        data.schoolName.trim().length > 0 &&
        data.grade.length > 0 &&
        data.schoolBoard.length > 0
      );
    }
    if (currentStep === 1) {
      return data.gender.length > 0 && data.birthYear.length === 4 && data.englishLevel.length > 0 && data.avatar.length > 0;
    }
    return false;
  };

  const renderStep = () => {
    if (currentStep === 0) {
      return (
        <div className="space-y-4 md:space-y-5">
          <div className="text-center mb-3 md:mb-4">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800">Child Details</h2>
            <p className="text-gray-600 text-xs md:text-sm mt-1">Tell us about the child</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <input
                type="text"
                value={data.firstName}
                onChange={(e) => setData({ ...data, firstName: e.target.value })}
                placeholder="Child name"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">School</label>
              <input
                type="text"
                value={data.schoolName}
                onChange={(e) => setData({ ...data, schoolName: e.target.value })}
                placeholder="School name"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
              <select
                value={data.grade}
                onChange={(e) => setData({ ...data, grade: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
              >
                <option value="">Select Class</option>
                {grades.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Board</label>
              <select
                value={data.schoolBoard}
                onChange={(e) => setData({ ...data, schoolBoard: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
              >
                <option value="">Select Board</option>
                {schoolBoards.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      );
    }

    // step 1: identity
    return (
      <div className="space-y-4 md:space-y-5">
        <div className="text-center mb-3 md:mb-4">
          <h2 className="text-xl md:text-2xl font-bold text-gray-800">Choose identity</h2>
          <p className="text-gray-600 text-xs md:text-sm mt-1">Select a profile and birth year</p>
        </div>

        {/* Avatar Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Choose Your Avatar</label>
          <div className="grid grid-cols-5 gap-2 mb-3">
            {previewAvatars.map((avatarUrl, index) => (
              <button
                key={index}
                onClick={() => setData({ ...data, avatar: avatarUrl })}
                className={`aspect-square rounded-xl overflow-hidden border-2 transition-all hover:scale-105 ${
                  data.avatar === avatarUrl
                    ? 'border-green-500 ring-2 ring-green-500/30 scale-105'
                    : 'border-gray-200 hover:border-green-500'
                }`}
              >
                <img
                  src={avatarUrl}
                  alt={`Avatar ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAvatarModal(true)}
            className="w-full py-2.5 rounded-xl border-2 border-green-500 text-green-500 font-semibold hover:bg-green-50 transition-colors text-sm"
          >
            View All Avatars
          </button>
        </div>

        <div className="space-y-2 md:space-y-3">
          {genders.map((g) => (
            <button
              key={g.id}
              onClick={() => setData({ ...data, gender: g.id })}
              className={`w-full flex items-center p-3 rounded-2xl border-2 ${
                data.gender === g.id ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mr-4">{g.emoji}</div>
              <div className="text-left">
                <div className="font-medium text-gray-800">{g.label}</div>
              </div>
            </button>
          ))}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Birth Year</label>
          <select
            value={data.birthYear}
            onChange={(e) => setData({ ...data, birthYear: e.target.value })}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          >
            <option value="">Select Year</option>
            {Array.from({ length: 30 }, (_, i) => {
              const year = new Date().getFullYear() - i - 5;
              return <option key={year} value={year.toString()}>{year}</option>;
            })}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">English Level</label>
          <select
            value={data.englishLevel}
            onChange={(e) => setData({ ...data, englishLevel: e.target.value as 'beginner' | 'intermediate' | 'advanced' })}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          >
            <option value="beginner">Beginner - Just starting to learn</option>
            <option value="intermediate">Intermediate - Can have basic conversations</option>
            <option value="advanced">Advanced - Comfortable speaking English</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Native Language</label>
          <select
            value={data.nativeLanguage}
            onChange={(e) => setData({ ...data, nativeLanguage: e.target.value })}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
          >
            <option value="hindi">Hindi / हिंदी</option>
            <option value="marathi">Marathi / मराठी</option>
            <option value="telugu">Telugu / తెలుగు</option>
            <option value="tamil">Tamil / தமிழ்</option>
            <option value="bengali">Bengali / বাংলা</option>
          </select>
        </div>
      </div>
    );
  };

  return (
    <>
      <AvatarPickerModal
        isOpen={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        onSelect={(avatarUrl) => setData({ ...data, avatar: avatarUrl })}
        currentAvatar={data.avatar}
      />
      <div className="h-screen md:h-[100dvh] bg-gradient-to-br from-pink-50 via-blue-50 to-yellow-50 flex flex-col w-full overflow-hidden">
      <div className="px-4 pt-6 md:pt-8 pb-3 md:pb-4 flex-shrink-0" style={{ paddingTop: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-top)))' }}>
        <div className="flex items-center justify-between mb-3 md:mb-4">
          {currentStep > 0 ? (
            <button onClick={handleBack} className="p-2 rounded-full">
              <IoChevronBackOutline size={20} className="text-gray-700" />
            </button>
          ) : <div className="w-8" />}

          <div className="flex-1 mx-3 md:mx-4">
            <div className="flex space-x-2">
              {[0, 1].map((step) => (
                <div key={step} className={`flex-1 h-1.5 md:h-2 rounded-full ${step <= currentStep ? 'bg-green-500' : 'bg-gray-200'}`} />
              ))}
            </div>
          </div>

          <div className="text-green-500 font-semibold text-xs md:text-sm">{currentStep + 1}/2</div>
        </div>
      </div>

      <div className="flex-1 px-4 overflow-y-auto min-h-0" style={{ paddingBottom: '1rem' }}>
        <div className="pb-32 md:pb-40">
          <div className="bg-white rounded-3xl p-4 md:p-6 shadow-xl max-w-2xl mx-auto">
            {renderStep()}
          </div>
        </div>
      </div>

      <div 
        className="px-4 pt-2 pb-4 flex-shrink-0 max-w-2xl mx-auto w-full relative z-10" 
        style={{ 
          paddingBottom: 'max(4rem, calc(4rem + env(safe-area-inset-bottom)))',
          paddingTop: '0.5rem'
        }}
      >
        <button
          onClick={currentStep === 1 ? handleComplete : handleNext}
          disabled={!canProceed() || loading}
          className="w-full bg-green-500 hover:bg-green-600 active:bg-green-700 disabled:bg-gray-300 disabled:text-gray-500 text-white font-bold py-3 md:py-4 rounded-2xl text-base md:text-lg transition-all duration-200 shadow-lg active:scale-95 touch-manipulation min-h-[48px] md:min-h-[56px]"
        >
          {loading ? 'Saving...' : currentStep === 1 ? 'Complete Setup' : 'Next'}
        </button>
      </div>
    </div>
    </>
  );
};

export default UserOnboarding;