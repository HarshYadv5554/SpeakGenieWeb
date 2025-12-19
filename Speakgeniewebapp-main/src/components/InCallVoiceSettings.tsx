/**
 * In-Call Voice Settings Modal
 * Compact voice settings overlay for adjusting AI pipeline and accent during calls
 */

import React, { useState, useEffect } from 'react';
import { X, Volume2 } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';

type PipelineType = 'geminiLive' | 'sttLlmTts';
type LanguageCode = 'en-US' | 'en-GB' | 'en-IN' | 'en-AU' | 'hi-IN';

interface InCallVoiceSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  currentPipeline: PipelineType;
  onPipelineChange?: (pipeline: PipelineType) => void;
  isCallActive?: boolean;
}

const InCallVoiceSettings: React.FC<InCallVoiceSettingsProps> = ({
  isOpen,
  onClose,
  currentPipeline,
  onPipelineChange,
}) => {
  const { userProfile, refreshUserProfile } = useAuth();
  const [selectedPipeline, setSelectedPipeline] = useState<PipelineType>(currentPipeline);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('en-US');
  const [testingVoice, setTestingVoice] = useState(false);

  useEffect(() => {
    if (userProfile?.aiVoicePreferences) {
      setSelectedPipeline(userProfile.aiVoicePreferences.pipeline || 'geminiLive');
      // Use languageCode if available, fall back to accentCode for backward compatibility
      const code = (userProfile.aiVoicePreferences.languageCode || userProfile.aiVoicePreferences.accentCode) as LanguageCode;
      setSelectedLanguage(code || 'en-US');
    }
  }, [userProfile]);

  useEffect(() => {
    setSelectedPipeline(currentPipeline);
  }, [currentPipeline]);

  const pipelineOptions = [
    {
      id: 'geminiLive' as const,
      label: 'Gemini Live',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
      ),
      description: 'Default AI with natural conversation'
    },
    {
      id: 'sttLlmTts' as const,
      label: 'Accent-based',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
          <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
        </svg>
      ),
      description: 'Custom accent voices'
    }
  ];

  const languageOptions = [
    { id: 'en-US' as const, label: '🇺🇸 US English', flag: '🇺🇸', name: 'US English' },
    { id: 'en-GB' as const, label: '🇬🇧 UK English', flag: '🇬🇧', name: 'UK English' },
    { id: 'en-IN' as const, label: '🇮🇳 Indian English', flag: '🇮🇳', name: 'Indian English' },
    { id: 'en-AU' as const, label: '🇦🇺 Australian English', flag: '🇦🇺', name: 'Australian English' },
    { id: 'hi-IN' as const, label: '🇮🇳 हिन्दी', flag: '🇮🇳', name: 'हिन्दी' }
  ];

  const handleTestVoice = async () => {
    if (selectedPipeline !== 'sttLlmTts') return;

    setTestingVoice(true);
    try {
      const testText = 'Hello! This is how I will sound during our conversation.';
      const backendUrl = 'https://speakgenie-backend-241028309955.us-central1.run.app';

      console.log('[Voice Test] Requesting TTS from:', `${backendUrl}/tts?format=binary`);
      console.log('[Voice Test] Language:', selectedLanguage);

      const response = await fetch(`${backendUrl}/tts?format=binary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: selectedLanguage === 'hi-IN' ? 'नमस्ते! हमारी बातचीत के दौरान मैं ऐसे ही बोलूंगी।' : testText,
          accentCode: selectedLanguage,
        }),
      });

      console.log('[Voice Test] Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[Voice Test] Error response:', errorText);
        throw new Error(`TTS request failed: ${response.status} ${errorText}`);
      }

      const audioBlob = await response.blob();
      console.log('[Voice Test] Received audio blob, size:', audioBlob.size);

      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        setTestingVoice(false);
        console.log('[Voice Test] Playback completed');
      };

      audio.onerror = (e) => {
        console.error('[Voice Test] Audio playback error:', e);
        URL.revokeObjectURL(audioUrl);
        setTestingVoice(false);
        alert('Failed to play audio. The audio format may not be supported.');
      };

      await audio.play();
      console.log('[Voice Test] Playing audio...');
    } catch (error) {
      console.error('[Voice Test] Error:', error);
      setTestingVoice(false);
      alert(`Failed to test voice: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleSave = async () => {
    if (auth.currentUser) {
      try {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, {
          aiVoicePreferences: {
            pipeline: selectedPipeline,
            languageCode: selectedLanguage,
          },
        });
        await refreshUserProfile();

        // Apply changes to current call only if handler provided and pipeline changed
        if (onPipelineChange && selectedPipeline !== currentPipeline) {
          onPipelineChange(selectedPipeline);
        }

        onClose();
      } catch (error) {
        console.error('Error saving AI voice preferences:', error);
        alert('Failed to save settings. Please try again.');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-800 rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-md max-h-[85vh] sm:max-h-[90vh] overflow-hidden flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Volume2 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            Voice Settings
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Pipeline Selection */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">AI Pipeline</h3>
            <div className="space-y-3">
              {pipelineOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setSelectedPipeline(option.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${selectedPipeline === option.id
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                >
                  <div className={`flex-shrink-0 ${selectedPipeline === option.id
                    ? 'text-purple-600 dark:text-purple-400'
                    : 'text-gray-400 dark:text-gray-500'
                    }`}>
                    {option.icon}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-gray-900 dark:text-white">{option.label}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{option.description}</div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedPipeline === option.id
                    ? 'border-purple-500 bg-purple-500'
                    : 'border-gray-300 dark:border-gray-600'
                    }`}>
                    {selectedPipeline === option.id && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400 flex items-start gap-1">
              <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>Pipeline can only be changed before starting a call</span>
            </p>
          </div>

          {/* Language & Accent Selection (only for STT-LLM-TTS) */}
          {selectedPipeline === 'sttLlmTts' && (
            <>
              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Language & Accent</h3>
                <div className="grid grid-cols-2 gap-3">
                  {languageOptions.map((lang) => (
                    <button
                      key={lang.id}
                      onClick={() => setSelectedLanguage(lang.id)}
                      className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${selectedLanguage === lang.id
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300'
                        }`}
                    >
                      <span className="text-2xl">{lang.flag}</span>
                      <span className="text-sm font-medium">{lang.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Test Voice Button */}
              <button
                onClick={handleTestVoice}
                disabled={testingVoice}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Volume2 className="w-5 h-5" />
                {testingVoice ? 'Playing...' : 'Test Voice'}
              </button>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold shadow-md hover:shadow-lg transition-all"
          >
            Save & Apply
          </button>
        </div>
      </div>
    </div>
  );
};

export default InCallVoiceSettings;
