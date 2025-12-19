/**
 * CallWithSpiderman - Spider-Man AI Call Screen
 * 
 * Uses centralized character configuration and unified AICallScreen component.
 */

import React from 'react';
import AICallScreen from './AICallScreen';

interface CallWithSpidermanProps {
  onBack?: () => void;
}

const CallWithSpiderman: React.FC<CallWithSpidermanProps> = ({ onBack }) => {
  return <AICallScreen characterId="spiderman" onBack={onBack} />;
};

export default CallWithSpiderman;
