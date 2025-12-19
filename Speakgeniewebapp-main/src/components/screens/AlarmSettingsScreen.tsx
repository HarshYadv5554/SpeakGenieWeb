import React, { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase/config';
import { notificationService } from '../../services/notificationService';
import { ChevronLeft } from 'lucide-react';
import { BsClock, BsBell } from 'react-icons/bs';
import { AiOutlineQuestionCircle } from 'react-icons/ai';

interface AlarmSettingsScreenProps {
  onBack?: () => void;
}

interface AlarmSettings {
  wordOfTheHour: {
    enabled: boolean;
    interval: number; // in hours
  };
  dailyPractice: {
    enabled: boolean;
    time: string; // HH:MM format
  };
  quizNotifications: {
    enabled: boolean;
    frequency: 'daily' | 'twice-daily' | 'hourly';
  };
}

const defaultAlarmSettings: AlarmSettings = {
  wordOfTheHour: {
    enabled: true,
    interval: 1
  },
  dailyPractice: {
    enabled: true,
    time: '08:00'
  },
  quizNotifications: {
    enabled: true,
    frequency: 'daily'
  }
};

const AlarmSettingsScreen: React.FC<AlarmSettingsScreenProps> = ({ onBack }) => {
  const [settings, setSettings] = useState<AlarmSettings>(defaultAlarmSettings);
  const [initialSettings, setInitialSettings] = useState<AlarmSettings>(defaultAlarmSettings);
  const [saving, setSaving] = useState(false);

  // Check if any changes have been made
  const hasChanges = JSON.stringify(settings) !== JSON.stringify(initialSettings);

  useEffect(() => {
    const fetchAlarmSettings = async () => {
      if (!auth.currentUser) return;
      const userRef = doc(db, 'users', auth.currentUser.uid);
      try {
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          const alarmSettings = data.alarmSettings || defaultAlarmSettings;
          setSettings(alarmSettings);
          setInitialSettings(alarmSettings);
        }
      } catch (error) {
        console.error('Error fetching alarm settings:', error);
      }
    };
    fetchAlarmSettings();
  }, []);

  const handleSave = async () => {
    if (!auth.currentUser) return;
    setSaving(true);
    try {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userRef, {
        alarmSettings: settings
      });
      setInitialSettings(settings);
      
      // Request notification permission and start alarms
      await notificationService.startAlarms(settings);
      
      alert('Alarm settings saved!');
    } catch (error) {
      console.error('Error saving alarm settings:', error);
      alert('Failed to save alarm settings');
    }
    setSaving(false);
  };

  return (
    <div className="h-screen bg-white dark:bg-gray-900 flex flex-col w-full transition-colors duration-300">
      <div className="flex items-center justify-between px-4 pb-2 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-[#F5F7FA] dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
          aria-label="Back"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <h1 className="text-base font-semibold text-gray-900 dark:text-white">Alarm Settings</h1>

        <div className="w-9" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-24">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 mt-4">
          Set up reminders to practice English throughout your day
        </p>

        {/* Word of the Hour */}
        <div className="rounded-3xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 mb-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E9F5FF] dark:bg-blue-900/30 flex items-center justify-center shrink-0">
              <BsClock className="w-6 h-6 text-[#2196F3] dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">Word of the Hour</h3>
                <button
                  onClick={() => setSettings(s => ({
                    ...s,
                    wordOfTheHour: { ...s.wordOfTheHour, enabled: !s.wordOfTheHour.enabled }
                  }))}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                    settings.wordOfTheHour.enabled ? 'bg-[#16BF75]' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                  aria-label="Toggle Word of the Hour"
                >
                  <div
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-300 ${
                      settings.wordOfTheHour.enabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Get a new word with meaning and example every hour
              </p>
              
              {settings.wordOfTheHour.enabled && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">
                    Interval (hours)
                  </label>
                  <select
                    value={settings.wordOfTheHour.interval}
                    onChange={(e) => setSettings(s => ({
                      ...s,
                      wordOfTheHour: { ...s.wordOfTheHour, interval: parseInt(e.target.value) }
                    }))}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#16BF75]/40"
                  >
                    <option value="1">Every hour</option>
                    <option value="2">Every 2 hours</option>
                    <option value="3">Every 3 hours</option>
                    <option value="4">Every 4 hours</option>
                    <option value="6">Every 6 hours</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Daily Practice Wake-Up */}
        <div className="rounded-3xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 mb-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF4E6] dark:bg-orange-900/30 flex items-center justify-center shrink-0">
              <BsBell className="w-6 h-6 text-[#FF9800] dark:text-orange-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">Daily Practice Wake-Up</h3>
                <button
                  onClick={() => setSettings(s => ({
                    ...s,
                    dailyPractice: { ...s.dailyPractice, enabled: !s.dailyPractice.enabled }
                  }))}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                    settings.dailyPractice.enabled ? 'bg-[#16BF75]' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                  aria-label="Toggle Daily Practice"
                >
                  <div
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-300 ${
                      settings.dailyPractice.enabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Morning motivation with a quick vocabulary challenge
              </p>
              
              {settings.dailyPractice.enabled && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">
                    Wake-up time
                  </label>
                  <input
                    type="time"
                    value={settings.dailyPractice.time}
                    onChange={(e) => setSettings(s => ({
                      ...s,
                      dailyPractice: { ...s.dailyPractice, time: e.target.value }
                    }))}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#16BF75]/40"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quiz Notifications */}
        <div className="rounded-3xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 mb-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F3E5F5] dark:bg-purple-900/30 flex items-center justify-center shrink-0">
              <AiOutlineQuestionCircle className="w-6 h-6 text-[#9C27B0] dark:text-purple-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">Quiz Notifications</h3>
                <button
                  onClick={() => setSettings(s => ({
                    ...s,
                    quizNotifications: { ...s.quizNotifications, enabled: !s.quizNotifications.enabled }
                  }))}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                    settings.quizNotifications.enabled ? 'bg-[#16BF75]' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                  aria-label="Toggle Quiz Notifications"
                >
                  <div
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-300 ${
                      settings.quizNotifications.enabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Random vocabulary and grammar questions throughout the day
              </p>
              
              {settings.quizNotifications.enabled && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">
                    Frequency
                  </label>
                  <select
                    value={settings.quizNotifications.frequency}
                    onChange={(e) => setSettings(s => ({
                      ...s,
                      quizNotifications: { ...s.quizNotifications, frequency: e.target.value as 'daily' | 'twice-daily' | 'hourly' }
                    }))}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#16BF75]/40"
                  >
                    <option value="daily">Once per day</option>
                    <option value="twice-daily">Twice per day</option>
                    <option value="hourly">Every hour</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Notification Permission Info */}
        {(settings.wordOfTheHour.enabled || settings.dailyPractice.enabled || settings.quizNotifications.enabled) && (
          <div className="rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 mt-4">
            <p className="text-xs text-blue-800 dark:text-blue-300">
              💡 <strong>Note:</strong> You'll need to allow notifications for these alarms to work. 
              We'll ask for permission when you save your settings.
            </p>
          </div>
        )}
      </div>

      <div 
        className="px-6 pt-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900"
        style={{ paddingBottom: 'max(4rem, calc(1rem + env(safe-area-inset-bottom)))' }}
      >
        {hasChanges ? (
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="w-14 h-14 rounded-full bg-[#F3F5F7] dark:bg-gray-800 flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
              aria-label="Cancel"
            >
              ✕
            </button>

            <button
              className="flex-1 ml-4 bg-[#16BF75] text-white font-semibold py-4 rounded-full shadow hover:bg-[#14A968] transition-colors"
              disabled={saving}
              onClick={handleSave}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center">
            <button
              onClick={onBack}
              className="w-full bg-[#F3F5F7] dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold py-4 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
              aria-label="Back"
            >
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlarmSettingsScreen;
