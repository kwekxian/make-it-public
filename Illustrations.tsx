import React from 'react';
import { ExerciseType, FoodCategory } from '../types/momo';

export const FoodIllustration: React.FC<{ category: FoodCategory; size?: number }> = ({
  category,
  size = 56,
}) => {
  const bg = '#EFF6FF';
  const border = '#93C5FD';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" fill={bg} stroke={border} strokeWidth="2" />
      {category === 'breakfast' && (
        <g>
          <ellipse cx="32" cy="37" rx="18" ry="12" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2" />
          <circle cx="32" cy="36" r="7" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <path d="M22 22 Q24 17 22 14 M32 20 Q34 15 32 12 M42 22 Q44 17 42 14" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {category === 'lunch' && (
        <g>
          <circle cx="32" cy="34" r="17" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2" />
          <circle cx="32" cy="34" r="11" fill="#DBEAFE" />
          <circle cx="28" cy="32" r="4" fill="#86EFAC" />
          <circle cx="37" cy="35" r="4" fill="#FCA5A5" />
          <rect x="29" y="38" width="7" height="3" fill="#DDD6FE" />
        </g>
      )}
      {category === 'dinner' && (
        <g>
          <path d="M14 34 H50 C50 45, 42 50, 32 50 C22 50, 14 45, 14 34 Z" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="20" y="27" width="24" height="7" fill="#C4B5FD" stroke="#1E3A8A" strokeWidth="1.5" />
          <circle cx="32" cy="23" r="4" fill="#FDE68A" />
        </g>
      )}
      {category === 'snacks' && (
        <g>
          <circle cx="32" cy="34" r="15" fill="#FDE68A" stroke="#1E3A8A" strokeWidth="2" />
          <circle cx="27" cy="30" r="2.2" fill="#78350F" />
          <circle cx="37" cy="31" r="2.2" fill="#78350F" />
          <circle cx="32" cy="39" r="2.2" fill="#78350F" />
          <circle cx="38" cy="38" r="1.8" fill="#78350F" />
        </g>
      )}
      {category === 'drinks' && (
        <g>
          <rect x="22" y="21" width="20" height="29" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="24" y="31" width="16" height="17" fill="#93C5FD" />
          <path d="M35 21 L40 12 H45" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {category === 'others' && (
        <g>
          <rect x="18" y="22" width="28" height="24" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="18" y="22" width="28" height="8" fill="#C4B5FD" stroke="#1E3A8A" strokeWidth="2" />
          <circle cx="32" cy="38" r="4" fill="#93C5FD" />
        </g>
      )}
    </svg>
  );
};

export const ExerciseIllustration: React.FC<{ type: ExerciseType; size?: number }> = ({
  type,
  size = 48,
}) => {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="2" />
      {(type === 'walking' || type === 'running' || type === 'hiking') && (
        <g>
          <path d="M16 42 H48 L44 33 H28 L22 25 L16 33 Z" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="16" y="42" width="32" height="5" fill="#C4B5FD" stroke="#1E3A8A" strokeWidth="1.5" />
          <line x1="31" y1="29" x2="36" y2="29" stroke="#3B82F6" strokeWidth="2" />
        </g>
      )}
      {type === 'cycling' && (
        <g>
          <circle cx="20" cy="40" r="9" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2" />
          <circle cx="44" cy="40" r="9" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2" />
          <path d="M20 40 L31 27 L44 40 M31 27 L27 21 H22 M31 27 H39 L44 40" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {type === 'swimming' && (
        <g>
          <path d="M12 36 Q20 30 28 36 T44 36 T52 36" stroke="#3B82F6" strokeWidth="3" fill="none" />
          <path d="M12 45 Q20 39 28 45 T44 45 T52 45" stroke="#93C5FD" strokeWidth="3" fill="none" />
          <circle cx="38" cy="24" r="6" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2" />
        </g>
      )}
      {(type === 'yoga' || type === 'dancing') && (
        <g>
          <rect x="14" y="44" width="36" height="6" fill="#C4B5FD" stroke="#1E3A8A" strokeWidth="1.8" />
          <circle cx="32" cy="21" r="5.5" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2" />
          <path d="M22 33 Q32 26 42 33 M32 27 V41" stroke="#1E3A8A" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {(type === 'strength' || type === 'hiit' || type === 'other') && (
        <g>
          <rect x="14" y="24" width="7" height="16" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="43" y="24" width="7" height="16" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="21" y="29" width="22" height="6" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};

export const ScaleHealthIllustration: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <rect x="10" y="10" width="44" height="44" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="2" />
    <rect x="18" y="16" width="28" height="13" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2" />
    <path d="M32 27 L37 19" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" />
    <rect x="17" y="34" width="12" height="14" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1.5" />
    <rect x="35" y="34" width="12" height="14" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1.5" />
  </svg>
);
