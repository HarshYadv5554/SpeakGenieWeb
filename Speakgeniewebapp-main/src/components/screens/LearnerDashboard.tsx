/**
 * Learner Dashboard
 * Comprehensive view of child's learning progress powered by Supermemory
 */

import React, { useState } from 'react';
import { ChevronLeft, TrendingUp, Book, Star, Target, Award, Brain, Heart } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  useLearnerProfile,
  useProgressReport,
  usePersonalizedChallenges,
  useVocabulary,
  useConfidenceMetrics,
} from '../../hooks/useSupermemory';

interface LearnerDashboardProps {
  onBack: () => void;
}

const LearnerDashboard: React.FC<LearnerDashboardProps> = ({ onBack }) => {
  const { user, userProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'progress' | 'challenges'>('overview');

  const childAge = userProfile?.birthYear 
    ? new Date().getFullYear() - parseInt(userProfile.birthYear)
    : 10;

  const { profile, loading: profileLoading } = useLearnerProfile(
    user?.uid || '',
    userProfile?.firstName || '',
    childAge
  );

  const { report, loading: reportLoading } = useProgressReport(user?.uid || '', 30);
  const { challenges, loading: challengesLoading } = usePersonalizedChallenges(user?.uid || '');
  const { vocabulary } = useVocabulary(user?.uid || '', 50);
  const { latestMetric } = useConfidenceMetrics(user?.uid || '', 7);

  const loading = profileLoading || reportLoading || challengesLoading;

  if (loading) {
    return (
      <div className="h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your learning insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-4" style={{ paddingTop: 'max(1rem, calc(1rem + env(safe-area-inset-top)))' }}>
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center"
          >
            <ChevronLeft className="w-5 h-5 text-purple-600" />
          </button>
          <h1 className="text-xl font-bold text-gray-800">Learning Dashboard</h1>
          <div className="w-10" />
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {['overview', 'progress', 'challenges'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 py-2 px-4 rounded-xl font-medium transition-all ${
                activeTab === tab
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-purple-100 text-purple-600'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6" style={{ paddingBottom: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-bottom)))' }}>
        {activeTab === 'overview' && (
          <OverviewTab
            profile={profile}
            latestMetric={latestMetric}
            vocabulary={vocabulary}
            report={report}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressTab report={report} />
        )}

        {activeTab === 'challenges' && (
          <ChallengesTab challenges={challenges} />
        )}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<any> = ({ profile, latestMetric, vocabulary, report }) => {
  if (!profile) return <div>No profile data</div>;

  return (
    <div className="space-y-4">
      {/* Profile Card */}
      <div className="bg-white rounded-2xl p-6 shadow-md">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-2xl font-bold">
            {profile.firstName.charAt(0)}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{profile.firstName}</h2>
            <p className="text-gray-600">Level: {profile.currentLevel}</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          <StatCard
            icon={<Book className="w-5 h-5" />}
            label="Words"
            value={profile.vocabularySize}
            color="blue"
          />
          <StatCard
            icon={<Star className="w-5 h-5" />}
            label="Confidence"
            value={`${latestMetric?.overall || profile.confidenceMetrics.overall}%`}
            color="yellow"
          />
          <StatCard
            icon={<TrendingUp className="w-5 h-5" />}
            label="Streak"
            value={`${report?.summary.streakDays || 0}d`}
            color="green"
          />
        </div>
      </div>

      {/* Strengths */}
      {profile.strengths && profile.strengths.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-md">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-bold text-gray-800">Strengths</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.strengths.map((strength: string, idx: number) => (
              <span
                key={idx}
                className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium"
              >
                {strength}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Areas for Improvement */}
      {profile.areasForImprovement && profile.areasForImprovement.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-md">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-bold text-gray-800">Focus Areas</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.areasForImprovement.map((area: string, idx: number) => (
              <span
                key={idx}
                className="px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-medium"
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent Vocabulary */}
      {vocabulary && vocabulary.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-md">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-bold text-gray-800">Recent Vocabulary</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {vocabulary.slice(0, 6).map((word: any, idx: number) => (
              <div key={idx} className="p-3 bg-purple-50 rounded-xl">
                <p className="font-semibold text-purple-900">{word.word}</p>
                <p className="text-sm text-purple-600">{word.meaning}</p>
                <div className="mt-2 bg-purple-200 rounded-full h-1.5">
                  <div
                    className="bg-purple-600 h-1.5 rounded-full"
                    style={{ width: `${word.masteryLevel}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Progress Tab Component
const ProgressTab: React.FC<any> = ({ report }) => {
  if (!report) return <div className="text-center text-gray-600">No progress data available</div>;

  return (
    <div className="space-y-4">
      {/* Summary Card */}
      <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl p-6 shadow-lg text-white">
        <h2 className="text-2xl font-bold mb-4">30-Day Summary</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-purple-100 text-sm">Sessions</p>
            <p className="text-3xl font-bold">{report.summary.totalSessions}</p>
          </div>
          <div>
            <p className="text-purple-100 text-sm">Minutes</p>
            <p className="text-3xl font-bold">{report.summary.totalMinutes}</p>
          </div>
          <div>
            <p className="text-purple-100 text-sm">New Words</p>
            <p className="text-3xl font-bold">{report.summary.vocabularyGrowth}</p>
          </div>
          <div>
            <p className="text-purple-100 text-sm">Confidence</p>
            <p className="text-3xl font-bold">
              {report.summary.confidenceChange >= 0 ? '+' : ''}{report.summary.confidenceChange}%
            </p>
          </div>
        </div>
        {report.summary.streakDays > 1 && (
          <div className="mt-4 bg-white/20 rounded-xl p-3 text-center">
            <p className="text-2xl">🔥 {report.summary.streakDays}-Day Streak!</p>
          </div>
        )}
      </div>

      {/* Improvements */}
      {report.improvements && report.improvements.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-md">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Key Improvements
          </h3>
          {report.improvements.map((imp: any, idx: number) => (
            <div key={idx} className="mb-4 last:mb-0">
              <div className="flex justify-between items-center mb-2">
                <p className="font-semibold text-gray-800">{imp.area}</p>
                <span className="text-green-600 font-bold">+{imp.improvement}%</span>
              </div>
              <p className="text-sm text-gray-600 mb-2">{imp.description}</p>
              {imp.examples && imp.examples.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {imp.examples.slice(0, 3).map((ex: string, exIdx: number) => (
                    <span key={exIdx} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      {ex}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Achievements */}
      {report.achievements && report.achievements.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-md">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-600" />
            Achievements Unlocked
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {report.achievements.map((ach: any) => (
              <div key={ach.id} className="p-4 bg-yellow-50 rounded-xl text-center">
                <div className="text-3xl mb-2">{ach.icon || '🏆'}</div>
                <p className="font-semibold text-gray-800 text-sm">{ach.title}</p>
                <p className="text-xs text-gray-600 mt-1">{ach.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {report.recommendations && report.recommendations.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-md">
          <h3 className="text-lg font-bold text-gray-800 mb-4">➡️ What's Next</h3>
          {report.recommendations.slice(0, 3).map((rec: any, idx: number) => (
            <div key={idx} className="mb-3 last:mb-0 p-4 bg-blue-50 rounded-xl">
              <p className="font-semibold text-gray-800">{rec.title}</p>
              <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
              <p className="text-xs text-blue-600 mt-2">
                ⏱️ {rec.estimatedTime} mins • {rec.priority} priority
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Challenges Tab Component
const ChallengesTab: React.FC<any> = ({ challenges }) => {
  if (!challenges || challenges.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-md text-center">
        <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No active challenges yet!</p>
        <p className="text-sm text-gray-500 mt-2">Complete more sessions to unlock personalized challenges</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {challenges.map((challenge: any) => (
        <div key={challenge.id} className="bg-white rounded-2xl p-6 shadow-md">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="font-bold text-gray-800 text-lg">{challenge.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{challenge.description}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              challenge.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
              challenge.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {challenge.difficulty}
            </span>
          </div>

          {/* Progress */}
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">Progress</span>
              <span className="text-purple-600 font-semibold">{challenge.progress}%</span>
            </div>
            <div className="bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all"
                style={{ width: `${challenge.progress}%` }}
              />
            </div>
          </div>

          {/* Goal */}
          <div className="bg-purple-50 rounded-xl p-4 mb-4">
            <p className="text-sm text-purple-600 mb-1">Goal</p>
            <p className="font-semibold text-purple-900">
              {challenge.goal.current} / {challenge.goal.target} {challenge.goal.metric}
            </p>
          </div>

          {/* Reward */}
          <div className="flex items-center justify-between bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4">
            <div>
              <p className="text-sm text-orange-600">Reward</p>
              <p className="font-semibold text-orange-900">{challenge.reward.description}</p>
            </div>
            <Award className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
      ))}
    </div>
  );
};

// Stat Card Component
const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: 'blue' | 'yellow' | 'green';
}> = ({ icon, label, value, color }) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    green: 'bg-green-100 text-green-600',
  };

  return (
    <div className="text-center">
      <div className={`w-12 h-12 rounded-xl ${colors[color]} flex items-center justify-center mx-auto mb-2`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-xs text-gray-600">{label}</p>
    </div>
  );
};

export default LearnerDashboard;

