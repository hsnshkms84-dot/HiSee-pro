
import React from 'react';

interface MultiColorRadioIconProps {
  size?: number;
}

const MultiColorRadioIcon: React.FC<MultiColorRadioIconProps> = ({ size = 28 }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Central "Live" dot - Solid White */}
      <circle cx="12" cy="12" r="2.5" fill="var(--hisee-white)" /> 
      
      {/* Inner waves - Solid Yellow */}
      <path d="M8 12a4 4 0 0 1 4-4" stroke="var(--hisee-yellow)" strokeWidth="1.5" /> 
      <path d="M12 16a4 4 0 0 1-4-4" stroke="var(--hisee-yellow)" strokeWidth="1.5" />
      
      {/* Outer signal - Solid Red/Emerald */}
      <path d="M12 2a10 10 0 0 0-10 10" stroke="var(--hisee-red)" strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M22 12A10 10 0 0 0 12 2" stroke="var(--hisee-emerald)" strokeWidth="1.5" strokeDasharray="3 3" />
    </svg>
  );
};

export default MultiColorRadioIcon;
