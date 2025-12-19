/**
 * CallWithShinchan - Shinchan AI Call Screen
 * 
 * Uses centralized character configuration and unified AICallScreen component.
 */

import React from 'react';
import AICallScreen from './AICallScreen';

interface CallWithShinchanProps {
  onBack?: () => void;
}

const CallWithShinchan: React.FC<CallWithShinchanProps> = ({ onBack }) => {
  return <AICallScreen characterId="shinchan" onBack={onBack} />;
};

export default CallWithShinchan;
