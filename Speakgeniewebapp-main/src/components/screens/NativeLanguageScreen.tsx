import React, { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase/config';
import { useAuth } from '../../contexts/AuthContext';
import { ChevronLeft } from 'lucide-react';

interface NativeLanguageScreenProps {
  onBack?: () => void;
}

const languages = [
  { id: 'hindi', label: 'Hindi / हिन्दी' },
  { id: 'marathi', label: 'Marathi / मराठी' },
  { id: 'kannada', label: 'Kannada / ಕನ್ನಡ' },
  { id: 'tamil', label: 'Tamil / தமிழ்' },
  { id: 'bengali', label: 'Bengali / বাংলা' },
  { id: 'telugu', label: 'Telugu / తెలుగు' },
  { id: 'gujarati', label: 'Gujarati / ગુજરાતી' },
  { id: 'punjabi', label: 'Punjabi / ਪੰਜਾਬੀ' }
];

const NativeLanguageScreen: React.FC<NativeLanguageScreenProps> = ({ onBack }) => {
  const { refreshUserProfile } = useAuth();
  const [selectedLanguage, setSelectedLanguage] = useState<string>('hindi');
  const [initialLanguage, setInitialLanguage] = useState<string>('hindi');
  const [saving, setSaving] = useState(false);

  // Check if any changes have been made
  const hasChanges = selectedLanguage !== initialLanguage;

  useEffect(() => {
    const fetchNativeLanguage = async () => {
      if (!auth.currentUser) return;
      const userRef = doc(db, 'users', auth.currentUser.uid);
      try {
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          const language = data.nativeLanguage || 'hindi';
          setSelectedLanguage(language);
          setInitialLanguage(language);
        }
      } catch (error) {
        console.error('Error fetching native language:', error);
      }
    };
    fetchNativeLanguage();
  }, []);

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

        <h1 className="text-base font-semibold text-gray-900 dark:text-white">Native Language</h1>

        <div className="w-9" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-24">
        <div className="space-y-4">
          {languages.map((language) => (
            <button
              key={language.id}
              onClick={() => setSelectedLanguage(language.id)}
              className={`w-full rounded-3xl border px-5 py-4 text-left text-base font-semibold transition-all ${
                selectedLanguage === language.id
                  ? 'border-[#16BF75] bg-[#F3FBF6] dark:bg-green-900/20 shadow-sm text-[#16BF75] dark:text-green-400'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              {language.label}
            </button>
          ))}
        </div>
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
              onClick={async () => {
                if (!auth.currentUser) return;
                setSaving(true);
                try {
                  const userRef = doc(db, 'users', auth.currentUser.uid);
                  await updateDoc(userRef, {
                    nativeLanguage: selectedLanguage
                  });
                  setInitialLanguage(selectedLanguage);
                  
                  // Refresh the user profile in AuthContext to update other screens
                  await refreshUserProfile();
                  
                  alert('Native language updated!');
                } catch (error) {
                  console.error('Error updating native language:', error);
                  alert('Failed to update native language');
                }
                setSaving(false);
              }}
            >
              {saving ? 'Updating...' : 'Update'}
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

export default NativeLanguageScreen;


