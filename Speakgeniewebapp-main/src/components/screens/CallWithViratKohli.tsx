/**
 * CallWithViratKohli - Virat Kohli AI Call Screen
 * 
 * Uses centralized character configuration and unified AICallScreen component.
 */

import React from 'react';
import AICallScreen from './AICallScreen';

interface CallWithViratKohliProps {
  onBack?: () => void;
}

const CallWithViratKohli: React.FC<CallWithViratKohliProps> = ({ onBack }) => {
  return <AICallScreen characterId="virat_kohli" onBack={onBack} />;
};

export default CallWithViratKohli;
