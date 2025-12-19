import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase/config';
import { useAuth } from '../../contexts/AuthContext';
import type { AvatarConfig } from '../LiveAvatar';
import AvataaarsImage, { type AvataaarsConfig } from '../AvataaarsImage';

interface VoiceSettingsProps {
  onBack: () => void;
}

type VoiceOption = 'us-english' | 'indian-english' | 'british-english' | 'australian-english';
type SpeedOption = 'normal' | 'slow';
type GenderOption = 'female' | 'male';
type FontSizeOption = 'small' | 'medium' | 'large';
type FontWeightOption = 'normal' | 'semibold' | 'bold';
type PipelineType = 'geminiLive' | 'sttLlmTts';
type AccentCode = 'en-US' | 'en-GB' | 'en-IN' | 'en-AU';

const VoiceSettings: React.FC<VoiceSettingsProps> = ({ onBack }) => {
  const { userProfile, refreshUserProfile } = useAuth();
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>('us-english');
  const [selectedSpeed, setSelectedSpeed] = useState<SpeedOption>('normal');
  const [selectedGender, setSelectedGender] = useState<GenderOption>('female');
  const [selectedFontSize, setSelectedFontSize] = useState<FontSizeOption>('medium');
  const [selectedFontWeight, setSelectedFontWeight] = useState<FontWeightOption>('normal');
  const [selectedPipeline, setSelectedPipeline] = useState<PipelineType>('geminiLive');
  const [selectedAccent, setSelectedAccent] = useState<AccentCode>('en-US');
  const [testingVoice, setTestingVoice] = useState(false);
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>({
    hairColor: '#333',
    skinColorLight: '#FFE7D6',
    skinColorDark: '#F6C8A9',
    eyeType: 'Happy',
    mouthType: 'Smile',
  });

  useEffect(() => {
    const stored = localStorage.getItem('sg_avatar');
    if (stored) {
      try { setAvatarConfig(JSON.parse(stored)); } catch { }
    }
    const voice = localStorage.getItem('sg_voice');
    if (voice) setSelectedVoice(voice as VoiceOption);
    const speed = localStorage.getItem('sg_speed');
    if (speed) setSelectedSpeed(speed as SpeedOption);
    const gender = localStorage.getItem('sg_voice_gender');
    if (gender) setSelectedGender(gender as GenderOption);
    const fontSize = localStorage.getItem('sg_font_size');
    if (fontSize) setSelectedFontSize(fontSize as FontSizeOption);
    const fontWeight = localStorage.getItem('sg_font_weight');
    if (fontWeight) setSelectedFontWeight(fontWeight as FontWeightOption);

    // Load AI voice preferences from user profile
    if (userProfile?.aiVoicePreferences) {
      setSelectedPipeline(userProfile.aiVoicePreferences.pipeline || 'geminiLive');
      setSelectedAccent((userProfile.aiVoicePreferences.accentCode as AccentCode) || 'en-US');
    }
  }, [userProfile]);

  const [avatarConfigAvataaars, setAvatarConfigAvataaars] = useState<AvataaarsConfig>(() => {
    const stored = localStorage.getItem('sg_avatar_avataaars');
    return stored ? JSON.parse(stored) : {
      avatarStyle: 'Circle',
      topType: 'LongHairMiaWallace',
      accessoriesType: 'Prescription02',
      hairColor: 'BrownDark',
      facialHairType: 'Blank',
      clotheType: 'Hoodie',
      clotheColor: 'PastelBlue',
      eyeType: 'Happy',
      eyebrowType: 'Default',
      mouthType: 'Smile',
      skinColor: 'Light',
    };
  });

  const voiceOptions = [
    { id: 'us-english', label: 'US English' },
    { id: 'indian-english', label: 'Indian English' },
    { id: 'british-english', label: 'British English' },
    { id: 'australian-english', label: 'Australian English' }
  ] as const;

  const speedOptions = [
    { id: 'normal', label: 'Normal' },
    { id: 'slow', label: 'Slow' }
  ] as const;

  const fontSizeOptions = [
    { id: 'small', label: 'Small' },
    { id: 'medium', label: 'Medium' },
    { id: 'large', label: 'Large' }
  ] as const;

  const fontWeightOptions = [
    { id: 'normal', label: 'Normal' },
    { id: 'semibold', label: 'Semi Bold' },
    { id: 'bold', label: 'Bold' }
  ] as const;

  const pipelineOptions = [
    { id: 'geminiLive', label: 'Gemini Live', description: 'End-to-end audio with Gemini' },
    { id: 'sttLlmTts', label: 'Accent-based', description: 'Choose your preferred English accent' }
  ] as const;

  const accentOptions = [
    { id: 'en-US', label: 'US English' },
    { id: 'en-GB', label: 'UK English' },
    { id: 'en-IN', label: 'Indian English' },
    { id: 'en-AU', label: 'Australian English' }
  ] as const;

  const handleTestVoice = async () => {
    if (selectedPipeline !== 'sttLlmTts') return;

    setTestingVoice(true);
    try {
      const testText = 
      'हेलो! एआई कॉल के दौरान मेरी आवाज़ कुछ ऐसी होगी।';
      const backendUrl = 'https://speakgenie-backend-241028309955.us-central1.run.app';

      const response = await fetch(`${backendUrl}/tts?format=binary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: testText,
          accentCode: selectedAccent,
        }),
      });

      if (!response.ok) throw new Error('TTS request failed');

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        setTestingVoice(false);
      };

      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl);
        setTestingVoice(false);
      };

      await audio.play();
    } catch (error) {
      console.error('Error testing voice:', error);
      setTestingVoice(false);
      alert('Failed to test voice. Please try again.');
    }
  };

  const handleUpdate = async () => {
    localStorage.setItem('sg_avatar', JSON.stringify(avatarConfig));
    localStorage.setItem('sg_avatar_avataaars', JSON.stringify(avatarConfigAvataaars));
    localStorage.setItem('sg_voice', selectedVoice);
    localStorage.setItem('sg_speed', selectedSpeed);
    localStorage.setItem('sg_voice_gender', selectedGender);
    localStorage.setItem('sg_font_size', selectedFontSize);
    localStorage.setItem('sg_font_weight', selectedFontWeight);

    // Save AI voice preferences to Firestore and refresh immediately
    if (auth.currentUser) {
      try {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userRef, {
          aiVoicePreferences: {
            pipeline: selectedPipeline,
            accentCode: selectedAccent,
          },
        });
        // Force refresh to update profile immediately
        await refreshUserProfile();

        // Trigger a storage event so other components can react
        window.dispatchEvent(new Event('storage'));
      } catch (error) {
        console.error('Error saving AI voice preferences:', error);
      }
    }

    onBack();
  };

  const handleCancel = () => {
    onBack();
  };

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-900 w-full overflow-hidden transition-colors duration-300">
      {/* Header */}
      <div
        className="flex-shrink-0 flex items-center px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
          aria-label="Back"
        >
          <IoChevronBackOutline size={20} />
        </button>

        <h1 className="flex-1 text-center text-lg font-semibold text-[#2D1F3B] dark:text-white">AI Voice Setting</h1>

        <div className="w-10" />
      </div>

      {/* Content */}
      <div
        className="flex-1 overflow-y-auto px-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ paddingBottom: 'max(7rem, calc(7rem + env(safe-area-inset-bottom)))' }}
      >
        {/* AI Call Pipeline Section */}
        <div className="mb-10">
          <h2 className="text-base font-semibold text-[#2D1F3B] dark:text-white mb-5">AI Call Pipeline</h2>
          <div className="space-y-4">
            {pipelineOptions.map((option) => (
              <label
                key={option.id}
                className={`flex flex-col rounded-3xl border px-5 py-4 cursor-pointer transition-all ${selectedPipeline === option.id
                  ? 'border-[#16BF75] bg-[#F3FBF6] dark:bg-green-900/20 shadow-sm'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-base font-medium text-[#2D1F3B] dark:text-gray-200">{option.label}</span>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{option.description}</p>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center border ${selectedPipeline === option.id
                      ? 'bg-[#16BF75] border-[#16BF75]'
                      : 'border-gray-300'
                      }`}
                  >
                    {selectedPipeline === option.id && <Check size={16} className="text-white" strokeWidth={3} />}
                  </div>
                </div>
                <input
                  type="radio"
                  name="pipeline"
                  value={option.id}
                  checked={selectedPipeline === option.id}
                  onChange={(e) => setSelectedPipeline(e.target.value as PipelineType)}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        </div>

        {/* AI Voice Accent Section - Only show when STT-LLM-TTS selected */}
        {selectedPipeline === 'sttLlmTts' && (
          <div className="mb-10">
            <h2 className="text-base font-semibold text-[#2D1F3B] dark:text-white mb-5">AI Voice Accent</h2>
            <div className="space-y-4">
              {accentOptions.map((option) => (
                <label
                  key={option.id}
                  className={`flex items-center justify-between rounded-3xl border px-5 py-4 cursor-pointer transition-all ${selectedAccent === option.id
                    ? 'border-[#16BF75] bg-[#F3FBF6] dark:bg-green-900/20 shadow-sm'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                    }`}
                >
                  <span className="text-base text-[#2D1F3B] dark:text-gray-200">{option.label}</span>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center border ${selectedAccent === option.id
                      ? 'bg-[#16BF75] border-[#16BF75]'
                      : 'border-gray-300'
                      }`}
                  >
                    {selectedAccent === option.id && <Check size={16} className="text-white" strokeWidth={3} />}
                  </div>
                  <input
                    type="radio"
                    name="accent"
                    value={option.id}
                    checked={selectedAccent === option.id}
                    onChange={(e) => setSelectedAccent(e.target.value as AccentCode)}
                    className="sr-only"
                  />
                </label>
              ))}
            </div>

            {/* Test Voice Button */}
            <button
              onClick={handleTestVoice}
              disabled={testingVoice}
              className="mt-4 w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-semibold py-3 rounded-full shadow transition-colors"
            >
              {testingVoice ? 'Playing...' : '🔊 Test Voice'}
            </button>
          </div>
        )}

        {/* Voice Section */}
        <div className="mb-10">
          <h2 className="text-base font-semibold text-[#2D1F3B] dark:text-white mb-5">Voice</h2>
          <div className="space-y-4">
            {voiceOptions.map((option) => (
              <label
                key={option.id}
                className={`flex items-center justify-between rounded-3xl border px-5 py-4 cursor-pointer transition-all ${selectedVoice === option.id
                  ? 'border-[#16BF75] bg-[#F3FBF6] dark:bg-green-900/20 shadow-sm'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
              >
                <div className="flex items-center">
                  <span className="text-base text-[#2D1F3B] dark:text-gray-200">{option.label}</span>
                </div>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border ${selectedVoice === option.id
                    ? 'bg-[#16BF75] border-[#16BF75]'
                    : 'border-gray-300'
                    }`}
                >
                  {selectedVoice === option.id && <Check size={16} className="text-white" strokeWidth={3} />}
                </div>
                <input
                  type="radio"
                  name="voice"
                  value={option.id}
                  checked={selectedVoice === option.id}
                  onChange={(e) => {
                    const v = e.target.value as VoiceOption;
                    setSelectedVoice(v);
                    // Persist immediately so STT/TTS picks it up without reload
                    try { localStorage.setItem('sg_voice', v); } catch { }
                  }}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Speed Section */}
        <div className="mb-10">
          <h2 className="text-base font-semibold text-[#2D1F3B] dark:text-white mb-5">Speed</h2>
          <div className="space-y-4">
            {speedOptions.map((option) => (
              <label
                key={option.id}
                className={`flex items-center justify-between rounded-3xl border px-5 py-4 cursor-pointer transition-all ${selectedSpeed === option.id
                  ? 'border-[#16BF75] bg-[#F3FBF6] dark:bg-green-900/20 shadow-sm'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
              >
                <span className="text-base text-[#2D1F3B] dark:text-gray-200">{option.label}</span>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border ${selectedSpeed === option.id
                    ? 'bg-[#16BF75] border-[#16BF75]'
                    : 'border-gray-300'
                    }`}
                >
                  {selectedSpeed === option.id && <Check size={16} className="text-white" strokeWidth={3} />}
                </div>
                <input
                  type="radio"
                  name="speed"
                  value={option.id}
                  checked={selectedSpeed === option.id}
                  onChange={(e) => {
                    const s = e.target.value as SpeedOption;
                    setSelectedSpeed(s);
                    try { localStorage.setItem('sg_speed', s); } catch { }
                  }}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Gender Section */}
        <div className="mb-10">
          <h2 className="text-base font-semibold text-[#2D1F3B] dark:text-white mb-5">Voice Gender</h2>
          <div className="space-y-4">
            {(['female', 'male'] as const).map((option) => (
              <label
                key={option}
                className={`flex items-center justify-between rounded-3xl border px-5 py-4 cursor-pointer transition-all ${selectedGender === option
                  ? 'border-[#16BF75] bg-[#F3FBF6] dark:bg-green-900/20 shadow-sm'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
              >
                <span className="text-base text-[#2D1F3B] dark:text-gray-200 capitalize">{option}</span>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border ${selectedGender === option ? 'bg-[#16BF75] border-[#16BF75]' : 'border-gray-300'
                    }`}
                >
                  {selectedGender === option && <Check size={16} className="text-white" strokeWidth={3} />}
                </div>
                <input
                  type="radio"
                  name="gender"
                  value={option}
                  checked={selectedGender === option}
                  onChange={(e) => { const g = e.target.value as 'female' | 'male'; setSelectedGender(g); try { localStorage.setItem('sg_voice_gender', g); } catch { } }}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Font Size Section */}
        <div className="mb-10">
          <h2 className="text-base font-semibold text-[#2D1F3B] dark:text-white mb-5">Font Size</h2>
          <div className="space-y-4">
            {fontSizeOptions.map((option) => (
              <label
                key={option.id}
                className={`flex items-center justify-between rounded-3xl border px-5 py-4 cursor-pointer transition-all ${selectedFontSize === option.id
                  ? 'border-[#16BF75] bg-[#F3FBF6] dark:bg-green-900/20 shadow-sm'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
                onClick={(e) => {
                  e.preventDefault();
                  const fs = option.id;
                  setSelectedFontSize(fs);
                  try { localStorage.setItem('sg_font_size', fs); } catch { }
                }}
              >
                <span className="text-base text-[#2D1F3B] dark:text-gray-200">{option.label}</span>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border ${selectedFontSize === option.id
                    ? 'bg-[#16BF75] border-[#16BF75]'
                    : 'border-gray-300'
                    }`}
                >
                  {selectedFontSize === option.id && <Check size={16} className="text-white" strokeWidth={3} />}
                </div>
                <input
                  type="radio"
                  name="fontSize"
                  value={option.id}
                  checked={selectedFontSize === option.id}
                  onChange={() => { }}
                  tabIndex={-1}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Font Weight Section */}
        <div className="mb-10">
          <h2 className="text-base font-semibold text-[#2D1F3B] dark:text-white mb-5">Font Weight</h2>
          <div className="space-y-4">
            {fontWeightOptions.map((option) => (
              <label
                key={option.id}
                className={`flex items-center justify-between rounded-3xl border px-5 py-4 cursor-pointer transition-all ${selectedFontWeight === option.id
                  ? 'border-[#16BF75] bg-[#F3FBF6] dark:bg-green-900/20 shadow-sm'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                  }`}
                onClick={(e) => {
                  e.preventDefault();
                  const fw = option.id;
                  setSelectedFontWeight(fw);
                  try { localStorage.setItem('sg_font_weight', fw); } catch { }
                }}
              >
                <span className="text-base text-[#2D1F3B] dark:text-gray-200">{option.label}</span>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border ${selectedFontWeight === option.id
                    ? 'bg-[#16BF75] border-[#16BF75]'
                    : 'border-gray-300'
                    }`}
                >
                  {selectedFontWeight === option.id && <Check size={16} className="text-white" strokeWidth={3} />}
                </div>
                <input
                  type="radio"
                  name="fontWeight"
                  value={option.id}
                  checked={selectedFontWeight === option.id}
                  onChange={() => { }}
                  tabIndex={-1}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Avataaars Customization */}
        <div className="mb-10">
          <h2 className="text-base font-semibold text-[#2D1F3B] dark:text-white mb-5">Human Avatar (Avataaars)</h2>
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-24 h-24 rounded-full bg-[#F3FBF6] dark:bg-gray-800 p-2 overflow-hidden">
              <AvataaarsImage style={{ width: '100%', height: '100%', borderRadius: '9999px' }} config={avatarConfigAvataaars} />
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Preview</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm text-gray-700 dark:text-gray-300">Top
              <select className="block w-full h-10 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white mt-1" value={avatarConfigAvataaars.topType}
                onChange={(e) => setAvatarConfigAvataaars({ ...avatarConfigAvataaars, topType: e.target.value })}>
                <option>LongHairMiaWallace</option>
                <option>ShortHairShortFlat</option>
                <option>LongHairStraight</option>
                <option>Hijab</option>
              </select>
            </label>
            <label className="text-sm text-gray-700 dark:text-gray-300">Accessories
              <select className="block w-full h-10 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white mt-1" value={avatarConfigAvataaars.accessoriesType}
                onChange={(e) => setAvatarConfigAvataaars({ ...avatarConfigAvataaars, accessoriesType: e.target.value })}>
                <option>Blank</option>
                <option>Prescription02</option>
                <option>Round</option>
              </select>
            </label>
            <label className="text-sm text-gray-700 dark:text-gray-300">Hair Color
              <select className="block w-full h-10 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white mt-1" value={avatarConfigAvataaars.hairColor}
                onChange={(e) => setAvatarConfigAvataaars({ ...avatarConfigAvataaars, hairColor: e.target.value })}>
                <option>BrownDark</option>
                <option>Black</option>
                <option>Blonde</option>
              </select>
            </label>
            <label className="text-sm text-gray-700 dark:text-gray-300">Clothe
              <select className="block w-full h-10 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white mt-1" value={avatarConfigAvataaars.clotheType}
                onChange={(e) => setAvatarConfigAvataaars({ ...avatarConfigAvataaars, clotheType: e.target.value })}>
                <option>Hoodie</option>
                <option>ShirtCrewNeck</option>
                <option>BlazerShirt</option>
              </select>
            </label>
            <label className="text-sm text-gray-700 dark:text-gray-300">Clothe Color
              <select className="block w-full h-10 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white mt-1" value={avatarConfigAvataaars.clotheColor}
                onChange={(e) => setAvatarConfigAvataaars({ ...avatarConfigAvataaars, clotheColor: e.target.value })}>
                <option>PastelBlue</option>
                <option>PastelGreen</option>
                <option>Gray01</option>
              </select>
            </label>
            <label className="text-sm text-gray-700 dark:text-gray-300">Eyes
              <select className="block w-full h-10 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white mt-1" value={avatarConfigAvataaars.eyeType}
                onChange={(e) => setAvatarConfigAvataaars({ ...avatarConfigAvataaars, eyeType: e.target.value })}>
                <option>Happy</option>
                <option>Default</option>
                <option>Wink</option>
              </select>
            </label>
            <label className="text-sm text-gray-700 dark:text-gray-300">Eyebrow
              <select className="block w-full h-10 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white mt-1" value={avatarConfigAvataaars.eyebrowType}
                onChange={(e) => setAvatarConfigAvataaars({ ...avatarConfigAvataaars, eyebrowType: e.target.value })}>
                <option>Default</option>
                <option>RaisedExcited</option>
                <option>SadConcerned</option>
              </select>
            </label>
            <label className="text-sm text-gray-700 dark:text-gray-300">Mouth
              <select className="block w-full h-10 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white mt-1" value={avatarConfigAvataaars.mouthType}
                onChange={(e) => setAvatarConfigAvataaars({ ...avatarConfigAvataaars, mouthType: e.target.value })}>
                <option>Smile</option>
                <option>Default</option>
                <option>Twinkle</option>
              </select>
            </label>
            <label className="text-sm text-gray-700 dark:text-gray-300">Skin
              <select className="block w-full h-10 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white mt-1" value={avatarConfigAvataaars.skinColor}
                onChange={(e) => setAvatarConfigAvataaars({ ...avatarConfigAvataaars, skinColor: e.target.value })}>
                <option>Light</option>
                <option>Brown</option>
                <option>Tanned</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Bottom Buttons */}
      <div
        className="flex-shrink-0 px-6 pt-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]"
        style={{
          paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))',
        }}
      >
        <div className="flex items-center justify-between" style={{ paddingBottom: 'max(4rem, calc(1rem + env(safe-area-inset-bottom)))' }}>
          <button
            onClick={handleCancel}
            className="w-14 h-14 bg-[#F3F5F7] dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-300 shadow-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
            aria-label="Cancel"
          >
            <X size={22} />
          </button>

          <button
            onClick={handleUpdate}
            className="flex-1 ml-4 bg-[#16BF75] text-white font-semibold py-4 rounded-full shadow hover:bg-[#14A968] transition-colors"
          >
            Update
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceSettings;