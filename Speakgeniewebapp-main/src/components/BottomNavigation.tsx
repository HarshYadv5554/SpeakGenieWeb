import React from 'react';
import { getAssetUrl } from '../utils/assetUrl';

interface BottomNavItem {
  id: string;
  label: string;
  iconDefault: string;
  iconActive: string;
  isActive?: boolean;
  onClick?: () => void;
}

interface BottomNavigationProps {
  activeTab: string;
  onTabChange?: (tabId: string) => void;
}

const bottomNavItems: BottomNavItem[] = [
  {
    id: 'home',
    label: 'Home',
    iconDefault: getAssetUrl('images/Bottomnavbar/Home Smile.svg'),
    iconActive: getAssetUrl('images/Bottomnavbar/Home green.svg')
  },
  {
    id: 'learn',
    label: 'Learn',
    iconDefault: getAssetUrl('images/Bottomnavbar/Learn.svg'),
    iconActive: getAssetUrl('images/Bottomnavbar/Learn Green.svg')
  },
  {
    id: 'call',
    label: 'Call',
    iconDefault: getAssetUrl('images/Bottomnavbar/call.svg'),
    iconActive: getAssetUrl('images/Bottomnavbar/call green.svg')
  },
  {
    id: 'profile',
    label: 'Profile',
    iconDefault: getAssetUrl('images/Bottomnavbar/profile new.png'),
    iconActive: getAssetUrl('images/Bottomnavbar/profile green.png')
  }
];

const BottomNavigation = React.memo(function BottomNavigation({
  activeTab,
  onTabChange
}: BottomNavigationProps) {
  return (
    <div
      className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 z-50 w-full transition-colors duration-300"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center justify-between px-2 sm:px-4 lg:px-8 py-3">
        {bottomNavItems.map((item) => (
          <button
            key={item.id}
            data-tutorial-id={`bottom-nav-${item.id}`}
            onClick={() => {
              onTabChange?.(item.id);
            }}
            className={`flex-1 flex flex-col items-center justify-center text-center min-h-[48px] sm:min-h-[56px] lg:min-h-[64px] touch-manipulation transition-transform duration-150 ${activeTab === item.id ? 'scale-100' : 'active:scale-95'
              }`}
            aria-label={item.label}
          >
            <div className="flex flex-col items-center">
              <div className="mb-1 flex items-center justify-center" style={{ width: '30.87px', height: '30px' }}>
                <img
                  src={activeTab === item.id ? item.iconActive : item.iconDefault}
                  alt=""
                  className="w-full h-full object-contain transition-opacity duration-200"
                  style={{ borderRadius: '5px', opacity: 1 }}
                />
              </div>
              <span
                className={`text-xs sm:text-sm font-semibold transition-colors duration-200 ${activeTab === item.id ? 'text-[#19C472] dark:text-green-400' : 'text-gray-400 dark:text-gray-500'
                  }`}
              >
                {item.label}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
});

export default BottomNavigation;