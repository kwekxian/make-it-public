import React from 'react';

export type BunnyExpression =
  | 'happy'
  | 'celebrating'
  | 'encouraging'
  | 'waving'
  | 'resting'
  | 'thinking';

interface MomoBunnyProps {
  expression?: BunnyExpression;
  size?: number;
  className?: string;
  animate?: boolean;
  label?: string;
}

export const MomoBunny: React.FC<MomoBunnyProps> = ({
  expression = 'happy',
  size = 84,
  className = '',
  animate = false,
  label = 'Momo Bunny Mascot',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={label}
      className={`${animate ? 'animate-bunny-hop' : ''} ${className}`}
    >
      {/* Subtle Pastel Blue Halo Tile behind bunny */}
      <rect x="8" y="8" width="104" height="104" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="2.5" />

      {/* Celebrating stars */}
      {expression === 'celebrating' && (
        <g fill="#A78BFA">
          <polygon points="22,22 24,27 29,29 24,31 22,36 20,31 15,29 20,27" />
          <polygon points="98,20 100,25 105,27 100,29 98,34 96,29 91,27 96,25" />
        </g>
      )}

      {/* Left Ear */}
      <g transform={expression === 'thinking' ? 'rotate(-16 44 36)' : 'rotate(-8 44 36)'}>
        <ellipse cx="44" cy="34" rx="9.5" ry="23" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2.5" />
        <ellipse cx="44" cy="36" rx="4.5" ry="14" fill="#BFDBFE" />
      </g>

      {/* Right Ear */}
      <g transform={expression === 'celebrating' ? 'rotate(12 76 36)' : 'rotate(8 76 36)'}>
        <ellipse cx="76" cy="34" rx="9.5" ry="23" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2.5" />
        <ellipse cx="76" cy="36" rx="4.5" ry="14" fill="#BFDBFE" />
      </g>

      {/* Body (Cream) */}
      <path
        d="M35 104 C35 84, 85 84, 85 104 Z"
        fill="#FFFDF5"
        stroke="#1E3A8A"
        strokeWidth="2.5"
      />

      {/* Waving Paw */}
      {expression === 'waving' && (
        <g>
          <ellipse cx="93" cy="84" rx="7" ry="10" transform="rotate(24 93 84)" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2.5" />
          <circle cx="93" cy="82" r="2.2" fill="#BFDBFE" />
        </g>
      )}

      {/* Head (Cream) */}
      <ellipse cx="60" cy="68" rx="31" ry="27" fill="#FFFDF5" stroke="#1E3A8A" strokeWidth="2.5" />

      {/* Pastel Blue Scarf & Pastel Purple Knot */}
      <rect x="38" y="90" width="44" height="9" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2" />
      <rect x="54" y="88" width="12" height="12" fill="#C4B5FD" stroke="#1E3A8A" strokeWidth="2" />

      {/* Rosy Cheeks */}
      <ellipse cx="40" cy="73" rx="5" ry="3" fill="#FBCFE8" />
      <ellipse cx="80" cy="73" rx="5" ry="3" fill="#FBCFE8" />

      {/* Eyes by expression */}
      {expression === 'celebrating' || expression === 'happy' ? (
        <>
          <circle cx="47" cy="64" r="3.6" fill="#1E293B" />
          <circle cx="45.8" cy="62.8" r="1.2" fill="#FFFFFF" />
          <circle cx="73" cy="64" r="3.6" fill="#1E293B" />
          <circle cx="71.8" cy="62.8" r="1.2" fill="#FFFFFF" />
        </>
      ) : expression === 'resting' ? (
        <>
          <path d="M43 65 Q47 68 51 65" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M69 65 Q73 68 77 65" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : expression === 'encouraging' ? (
        <>
          <path d="M43 66 Q47 61 51 66" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="73" cy="64" r="3.5" fill="#1E293B" />
          <circle cx="71.8" cy="62.8" r="1.2" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <circle cx="47" cy="64" r="3.5" fill="#1E293B" />
          <circle cx="45.8" cy="62.8" r="1.1" fill="#FFFFFF" />
          <circle cx="73" cy="64" r="3.5" fill="#1E293B" />
          <circle cx="71.8" cy="62.8" r="1.1" fill="#FFFFFF" />
        </>
      )}

      {/* Nose */}
      <polygon points="57.5,70 62.5,70 60,73.5" fill="#A78BFA" />

      {/* Mouth */}
      {expression === 'celebrating' ? (
        <path
          d="M54 75 Q60 82 66 75 Z"
          fill="#F9A8D4"
          stroke="#1E293B"
          strokeWidth="2"
        />
      ) : expression === 'thinking' ? (
        <line x1="56" y1="77" x2="64" y2="76" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path
          d="M54 75 Q57 79 60 75 Q63 79 66 75"
          fill="none"
          stroke="#1E293B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};
