/**
 * CallWithDoraemon - Doraemon AI Call Screen
 * 
 * Uses centralized character configuration and unified AICallScreen component.
 */

import React from 'react';
import AICallScreen from './AICallScreen';

interface CallWithDoraemonProps {
  onBack?: () => void;
}

const CallWithDoraemon: React.FC<CallWithDoraemonProps> = ({ onBack }) => {
  return <AICallScreen characterId="doraemon" onBack={onBack} />;
};

export default CallWithDoraemon;
