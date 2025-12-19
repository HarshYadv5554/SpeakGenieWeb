import React from 'react';
import { X } from 'lucide-react';
import { getAssetUrl } from '../utils/assetUrl';

interface AvatarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (avatarUrl: string) => void;
  currentAvatar: string;
}

// All available avatars from the avatars folder
const avatarList = [
  '10750675-c5e5-41df-8155-f09a7b7459cd.webp',
  '0f6b33d7-5bf4-47bb-a876-26421142b4c1.webp',
  '19a20bd3-077e-43c8-823b-58cd93f6a2f2.webp',
  '4300_4_03.webp',
  '4900_10_07.webp',
  '612aea54-87b2-4325-8971-5e3708bf7766.webp',
  '7febc190-081f-49df-9d4d-6d309936e27f.webp',
  '9304574.webp',
  '9488646.webp',
  '9857332.webp',
  'bcab_gquw_230712.webp',
  'boy_2.png',
  'boy_default.png',
  'Cheerful_cute_girl_character_hand_drawn_cartoon_art_illustration.webp',
  'Cheerful_happy_cute_girl_waving_raised_hand_to_say_hello_logo_hand_drawn_cartoon_art_illustration.webp',
  'cute_cheerful_student_girl_jumping_cartoon_character_kid_children_school_education_hand_draw_art_illustration.webp',
  'cute_girl_smiling_welcoming_posture_character_cartoon_logo_hand_drawn_art_illustration.webp',
  'cute_girl_standing_and_smiling_character_cartoon_logo_hand_drawn_art_illustration.webp',
  'd1677e55-58ff-43b0-a527-836c8030e1be.webp',
  'e62fb49b-21b3-43e4-a61a-a6bdd9a53d59.webp',
  'ecb5b60d-91cc-4932-a56b-b8d94e8b5b8f.webp',
  'girl_2.png',
  'Mask Group.webp',
  'kdscsdjl.webp',
  'wojrfknk.webp',
'5rjg_q2ds_230531.webp',
  'smiling_woman_character_hand_drawn_cartoon_vector_art_illustration.webp',
].map(filename => ({
  id: filename.replace(/\.(webp|png|jpg)$/, ''),
  url: getAssetUrl(`images/Profile/avatars/${filename}`),
  label: filename.replace(/\.(webp|png|jpg)$/, '').replace(/[_-]/g, ' '),
}));

const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({ isOpen, onClose, onSelect, currentAvatar }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Choose Your Avatar</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
        </div>

        {/* Avatar Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-4">
            {avatarList.map((avatar) => {
              const isSelected = currentAvatar === avatar.url;
              return (
                <button
                  key={avatar.id}
                  onClick={() => {
                    onSelect(avatar.url);
                    onClose();
                  }}
                  className={`relative aspect-square rounded-2xl overflow-hidden border-2 transition-all hover:scale-105 ${
                    isSelected 
                      ? 'border-[#16BF75] ring-4 ring-[#16BF75]/30 scale-105' 
                      : 'border-gray-200 dark:border-gray-700 hover:border-[#16BF75]'
                  }`}
                  aria-label={avatar.label}
                  title={avatar.label}
                >
                  <img
                    src={avatar.url}
                    alt={avatar.label}
                    className="w-full h-full object-cover"
                  />
                  {isSelected && (
                    <div className="absolute inset-0 bg-[#16BF75]/20 flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-[#16BF75] flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default AvatarPickerModal;
