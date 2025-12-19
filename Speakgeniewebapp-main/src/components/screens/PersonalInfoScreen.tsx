import React, { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase/config';
import { useAuth, getDefaultAvatar } from '../../contexts/AuthContext';
import { ChevronLeft } from 'lucide-react';
import { Crown } from 'lucide-react';
import AvatarPickerModal from '../AvatarPickerModal';

interface PersonalInfoScreenProps {
  onBack?: () => void;
  onNavigateToMembership?: () => void;
}

const PersonalInfoScreen: React.FC<PersonalInfoScreenProps> = ({ onBack, onNavigateToMembership }) => {
  const { refreshUserProfile } = useAuth();
  const [selectedAvatar, setSelectedAvatar] = useState<string>('');
  const [userData, setUserData] = useState<any>(null);
  const [initialData, setInitialData] = useState<any>(null);
  const [form, setForm] = useState({
    firstName: '',
    birthYear: '',
    schoolName: '',
    grade: '',
    schoolBoard: '',
    email: '',
    parentName: ''
  });
  const [saving, setSaving] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  const grades = [
    'Pre-KG','LKG','UKG','1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'
  ];

  const schoolBoards = ['CBSE','ICSE','State Board','IB','IGCSE','Other'];

  // Check if any changes have been made
  const hasChanges = () => {
    if (!initialData) return false;
    
    const avatarChanged = selectedAvatar !== (initialData.avatar || getDefaultAvatar(initialData.gender));
    const formChanged = 
      form.firstName !== (initialData.firstName || '') ||
      form.birthYear !== (initialData.birthYear || '') ||
      form.schoolName !== (initialData.schoolName || '') ||
      form.grade !== (initialData.grade || '') ||
      form.schoolBoard !== (initialData.schoolBoard || '') ||
      form.email !== (initialData.email || '') ||
      form.parentName !== (initialData.parentName || '');
    
    return avatarChanged || formChanged;
  };

  useEffect(() => {
    const fetchUserData = async () => {
      if (!auth.currentUser) return;
      const userRef = doc(db, 'users', auth.currentUser.uid);
      try {
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUserData(data);
          setInitialData(data); // Store initial data for comparison
          setForm({
            firstName: data.firstName || '',
            birthYear: data.birthYear || '',
            schoolName: data.schoolName || '',
            grade: data.grade || '',
            schoolBoard: data.schoolBoard || '',
            email: data.email || '',
            parentName: data.parentName || ''
          });
          
          // Set avatar from user data or default based on gender
          if (data.avatar) {
            setSelectedAvatar(data.avatar);
          } else {
            const defaultAvatar = getDefaultAvatar(data.gender);
            setSelectedAvatar(defaultAvatar);
          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };
    fetchUserData();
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

        <h1 className="text-base font-semibold text-gray-900 dark:text-white">Personal Information</h1>

        <div className="w-9" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-24">
        <div className="flex flex-col items-center text-center">
          <div className="relative w-28 h-28 mb-4">
            <div className="absolute inset-0 rounded-full bg-[#FDECF2] dark:bg-pink-900/30" />
            <div className="absolute inset-1 rounded-full bg-white dark:bg-gray-800 shadow-md overflow-hidden">
              <img
                src={selectedAvatar || getDefaultAvatar(userData?.gender)}
                alt="Selected avatar"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <button
            onClick={() => setShowAvatarModal(true)}
            className="mb-6 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#16BF75] to-[#14A968] text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95"
          >
            Change Avatar
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">Mobile Number</label>
            <input
              value={userData?.phoneNumber || ''}
              disabled
              className="w-full rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">Name</label>
            <input
              value={form.firstName}
              onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
              className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#16BF75]/40"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">Age</label>
            <input
              type="number"
              value={form.birthYear ? new Date().getFullYear() - parseInt(form.birthYear) : ''}
              onChange={e => {
                const age = parseInt(e.target.value);
                if (!isNaN(age) && age > 0) {
                  const birthYear = new Date().getFullYear() - age;
                  setForm(f => ({ ...f, birthYear: birthYear.toString() }));
                } else {
                  setForm(f => ({ ...f, birthYear: '' }));
                }
              }}
              className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#16BF75]/40"
              placeholder="Enter Age"
              min="1"
              max="100"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">School</label>
            <input
              value={form.schoolName}
              onChange={e => setForm(f => ({ ...f, schoolName: e.target.value }))}
              className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#16BF75]/40"
              placeholder="Enter School Name"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">Child's Class</label>
            <select 
              value={form.grade}
              onChange={e => setForm(f => ({ ...f, grade: e.target.value }))}
              className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 px-4 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#16BF75]/40"
            >
              <option value="">Select Class</option>
              {grades.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">Child's Board</label>
            <select
              value={form.schoolBoard}
              onChange={e => setForm(f => ({ ...f, schoolBoard: e.target.value }))}
              className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 px-4 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#16BF75]/40"
            >
              <option value="">Select Board</option>
              {schoolBoards.map((board) => (
                <option key={board} value={board}>{board}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">Email</label>
            <input
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#16BF75]/40"
              type="email"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-2">Parent's Name</label>
            <input
              value={form.parentName}
              onChange={e => setForm(f => ({ ...f, parentName: e.target.value }))}
              className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#16BF75]/40"
            />
          </div>

          {/* Membership Button */}
          <button
            onClick={onNavigateToMembership}
            className="w-full flex items-center justify-between px-5 py-4 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-2xl border-2 border-orange-200 dark:border-orange-800 mt-6"
          >
            <div className="flex items-center gap-4">
              <span className="w-12 h-12 rounded-2xl bg-[#FFEAD3] dark:bg-orange-900/30 flex items-center justify-center">
                <Crown className="w-6 h-6 text-[#FF8A3D] dark:text-orange-400" />
              </span>
              <div className="text-left">
                <div className="text-sm font-semibold text-gray-900 dark:text-white">Manage Membership</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Upgrade to Premium</div>
              </div>
            </div>
          </button>
        </div>
      </div>

      <div 
        className="px-6 pt-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900"
        style={{ paddingBottom: 'max(4rem, calc(1rem + env(safe-area-inset-bottom)))' }}
      >
        {hasChanges() ? (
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
                    firstName: form.firstName,
                    birthYear: form.birthYear,
                    schoolName: form.schoolName,
                    grade: form.grade,
                    schoolBoard: form.schoolBoard,
                    email: form.email,
                    parentName: form.parentName,
                    avatar: selectedAvatar
                  });
                  setUserData((prev: any) => ({ ...prev, ...form, avatar: selectedAvatar }));
                  setInitialData({ ...initialData, ...form, avatar: selectedAvatar }); // Update initial data after save
                  
                  // Refresh the user profile in AuthContext to update other screens
                  await refreshUserProfile();
                  
                  alert('Changes saved!');
                } catch {
                  alert('Failed to save changes');
                }
                setSaving(false);
              }}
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

      {/* Avatar Picker Modal */}
      <AvatarPickerModal
        isOpen={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        onSelect={(avatarUrl) => setSelectedAvatar(avatarUrl)}
        currentAvatar={selectedAvatar}
      />
    </div>
  );
};

export default PersonalInfoScreen;

