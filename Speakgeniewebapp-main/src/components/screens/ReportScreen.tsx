import React from 'react';
import { ChevronLeft, Brain, BookText, BookOpen, Mic, Headphones, ClipboardList } from 'lucide-react';
import { useAuth, getDefaultAvatar } from '../../contexts/AuthContext';

interface ReportScreenProps {
  onBack?: () => void;
}

const ReportScreen: React.FC<ReportScreenProps> = ({ onBack }) => {
  const { userProfile } = useAuth();
  const displayName = userProfile?.firstName || userProfile?.name || 'User';
  
  // Get real category scores from user profile
  const categoryScores = userProfile?.speakingStats?.categoryScores || {
    vocabulary: 0,
    grammar: 0,
    pronunciation: 0,
    listening: 0
  };
  
  const feedbackItems = [
    { id: 'vocabulary', label: 'Vocabulary', value: categoryScores.vocabulary, total: 5, color: '#FF8A3C', icon: BookText },
    { id: 'grammar', label: 'Grammar', value: categoryScores.grammar, total: 5, color: '#16BF75', icon: BookOpen },
    { id: 'pronunciation', label: 'Pronunciation', value: categoryScores.pronunciation, total: 5, color: '#1D9BF0', icon: Mic },
    { id: 'listening', label: 'Listening & Speaking', value: categoryScores.listening, total: 5, color: '#F2C744', icon: Headphones }
  ];
  return (
    <div className="h-screen bg-white dark:bg-gray-900 flex flex-col w-full transition-colors duration-300">
      <div
        className="flex items-center px-4 pb-2 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-[#F5F7FA] dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
          aria-label="Back"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h1 className="flex-1 text-center text-base font-semibold text-[#2D1F3B] dark:text-white">Report</h1>
        <div className="w-9" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-24">
        <div className="flex flex-col items-center text-center">
          <div className="relative w-24 h-24 mb-4">
            <div className="absolute inset-0 rounded-full bg-[#FDECF2] dark:bg-pink-900/30" />
            <div className="absolute inset-1 rounded-full bg-white dark:bg-gray-800 shadow-md overflow-hidden">
              <img
                src={userProfile?.avatar || getDefaultAvatar(userProfile?.gender)}
                alt={`${displayName} avatar`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#EF6DA8] dark:text-pink-400 font-semibold mb-1">
            <Brain className="w-4 h-4" />
            <span>Report</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 dark:text-white mb-1 text-center">
            Hi {displayName}, You're doing great in Listening! Focus more on pronunciation.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-6">
          <div className="rounded-3xl p-4 bg-[#E6F4FF] dark:bg-blue-900/30 text-center shadow-sm">
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Accuracy</div>
            <div className="text-2xl font-semibold text-[#1E88E5] dark:text-blue-400">
              {userProfile?.speakingStats?.overallAccuracy ?? 0}%
            </div>
          </div>
          <div className="rounded-3xl p-4 bg-[#FFE6F4] dark:bg-pink-900/30 text-center shadow-sm">
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Progress</div>
            <div className="text-2xl font-semibold text-[#D32F6F] dark:text-pink-400">
              {userProfile?.progressStats?.curriculumProgress ?? 0}%
            </div>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="flex items-center gap-2 text-base font-semibold text-[#2D1F3B] dark:text-white mb-4">
            <ClipboardList className="w-5 h-5" />
            <span>Your Overall Feedback</span>
          </h2>
          <div className="space-y-4">
            {feedbackItems.map((item) => {
              const percentage = (item.value / item.total) * 100;
              const Icon = item.icon;
              return (
                <div key={item.id} className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-[#F5F7FA] dark:bg-gray-700 flex items-center justify-center">
                      <Icon className="w-5 h-5" style={{ color: item.color }} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">{item.label}</div>
                      <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-700 mt-2">
                        <div
                          className="h-2 rounded-full"
                          style={{ width: `${percentage}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {item.value}/{item.total}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportScreen;

