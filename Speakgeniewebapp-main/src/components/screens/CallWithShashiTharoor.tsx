/**
 * CallWithShashiTharoor - Shashi Tharoor AI Call Screen
 * 
 * Uses centralized character configuration and unified AICallScreen component.
 */

import React from 'react';
import AICallScreen from './AICallScreen';

interface CallWithShashiTharoorProps {
  onBack?: () => void;
}

const CallWithShashiTharoor: React.FC<CallWithShashiTharoorProps> = ({ onBack }) => {
  return <AICallScreen characterId="shashi_tharoor" onBack={onBack} />;
};

export default CallWithShashiTharoor;
