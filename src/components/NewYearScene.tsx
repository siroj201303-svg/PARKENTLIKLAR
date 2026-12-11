import React, {useId} from 'react';

interface NewYearSceneProps {
  variant?: 'hero' | 'compact';
  className?: string;
}

export const NewYearScene: React.FC<NewYearSceneProps> = ({
  variant = 'hero',
  className = '',
}) => {
  const isCompact = variant === 'compact';
  const uid = useId().replace(/:/g, '');
  const skyId = `nySky-${uid}`;
  const moonId = `nyMoon-${uid}`;
  const treeId = `nyTree-${uid}`;
  const hillId = `nyHill-${uid}`;
  const snowmanId = `nySnowman-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden select-none pointer-events-none ${className}`}
    >
      <svg
        viewBox="0 0 440 168"
        className={`w-full block ${isCompact ? 'h-28 sm:h-32' : 'h-36 sm:h-40'}`}
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#041b16" />
            <stop offset="55%" stopColor="#062c24" />
            <stop offset="100%" stopColor="#0a3b31" />
          </linearGradient>
          <radialGradient id={moonId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#fde68a" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={treeId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
          <linearGradient id={hillId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <radialGradient id={snowmanId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dbeafe" />
          </radialGradient>
        </defs>

        {/* Night Winter Sky */}
        <rect width="440" height="168" fill={`url(#${skyId})`} />

        {/* Soft Crescent Moon & Aura */}
        <circle cx="372" cy="36" r="34" fill={`url(#${moonId})`} />
        <circle cx="372" cy="36" r="13" fill="#fef3c7" />
        <circle cx="377" cy="33" r="11" fill="#062c24" />

        {/* Twinkling Winter Stars */}
        <g className="ny-twinkle">
          <circle cx="44" cy="24" r="1.5" fill="#fef08a" />
          <circle cx="96" cy="40" r="1.2" fill="#e0f2fe" />
          <circle cx="150" cy="20" r="1.8" fill="#fde047" />
          <circle cx="215" cy="28" r="1.3" fill="#ffffff" />
          <circle cx="275" cy="18" r="1.6" fill="#fef08a" />
          <circle cx="322" cy="44" r="1.2" fill="#bae6fd" />
          <circle cx="410" cy="56" r="1.5" fill="#fef9c3" />
        </g>

        {/* Distant Snowy Pine Silhouette Layer */}
        <path
          d="M0 132 L18 98 L36 132 L54 92 L74 132 L92 104 L112 132 L440 132 L440 168 L0 168 Z"
          fill="#06372d"
          opacity="0.7"
        />
        <path
          d="M280 134 L298 100 L316 134 L334 94 L354 134 L374 105 L394 134 L416 96 L438 134"
          fill="#06372d"
          opacity="0.75"
        />

        {/* Rolling Snow Hills */}
        <path
          d="M0 136 Q110 116 230 134 T440 128 L440 168 L0 168 Z"
          fill="#e2e8f0"
        />
        <path
          d="M0 142 Q130 126 260 144 T440 138 L440 168 L0 168 Z"
          fill={`url(#${hillId})`}
        />

        {/* Cozy Distant Cabin with Warm Window */}
        <g transform="translate(36, 108)">
          <rect x="4" y="12" width="32" height="22" rx="1.5" fill="#451a03" />
          <path d="M0 14 L20 0 L40 14 Z" fill="#78350f" />
          <path d="M-2 14 L20 -2 L42 14 L38 16 L20 2 L2 16 Z" fill="#f8fafc" />
          <rect x="10" y="18" width="8" height="8" rx="1" fill="#fde047" />
          <rect x="23" y="20" width="7" height="14" rx="1" fill="#92400e" />
          <rect x="28" y="2" width="5" height="9" fill="#78350f" />
        </g>

        {/* Hero New Year Decorated Tree (Archa) */}
        <g transform="translate(154, 24)">
          <rect x="33" y="106" width="14" height="18" rx="2" fill="#78350f" />

          <path d="M40 44 L2 110 L78 110 Z" fill="#065f46" />
          <path d="M40 28 L8 82 L72 82 Z" fill={`url(#${treeId})`} />
          <path d="M40 12 L16 54 L64 54 Z" fill="#10b981" />

          <path
            d="M40 12 L30 29 Q35 26 40 29 Q45 26 50 29 Z"
            fill="#f8fafc"
            opacity="0.92"
          />
          <path
            d="M25 53 Q33 49 40 53 Q47 49 55 53 L51 56 Q44 53 40 56 Q36 53 29 56 Z"
            fill="#f8fafc"
            opacity="0.78"
          />

          <path
            d="M25 42 Q40 50 56 41"
            fill="none"
            stroke="#fde047"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M17 70 Q40 82 64 68"
            fill="none"
            stroke="#fde047"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M10 98 Q40 112 71 96"
            fill="none"
            stroke="#fde047"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />

          <polygon
            points="40,1 43,8 50,8 44,12 46,19 40,15 34,19 36,12 30,8 37,8"
            fill="#facc15"
          />

          <g className="ny-twinkle-fast">
            <circle cx="34" cy="36" r="3" fill="#ef4444" />
            <circle cx="48" cy="43" r="2.8" fill="#38bdf8" />
            <circle cx="28" cy="64" r="3.2" fill="#facc15" />
            <circle cx="44" cy="68" r="3" fill="#f43f5e" />
            <circle cx="55" cy="75" r="2.8" fill="#38bdf8" />
            <circle cx="21" cy="94" r="3.4" fill="#fb7185" />
            <circle cx="39" cy="96" r="3.4" fill="#facc15" />
            <circle cx="58" cy="93" r="3.2" fill="#22d3ee" />
          </g>
        </g>

        {/* Wrapped Gift Boxes Under the Tree */}
        <g transform="translate(124, 128)">
          <rect x="0" y="6" width="20" height="16" rx="2" fill="#dc2626" />
          <rect x="8.5" y="6" width="3" height="16" fill="#fde047" />
          <rect x="0" y="12.5" width="20" height="3" fill="#fde047" />

          <rect x="24" y="10" width="16" height="12" rx="2" fill="#0284c7" />
          <rect x="30.5" y="10" width="3" height="12" fill="#f8fafc" />
        </g>
        <g transform="translate(226, 132)">
          <rect x="0" y="4" width="18" height="14" rx="2" fill="#d97706" />
          <rect x="7.5" y="4" width="3" height="14" fill="#fef3c7" />
          <rect x="0" y="9.5" width="18" height="3" fill="#fef3c7" />
        </g>

        {/* Cheerful Snowman (Qorbola) */}
        <g className="ny-bob" transform="translate(274, 62)">
          <path
            d="M14 48 L-4 36 M-4 36 L-9 30 M-4 36 L-10 40"
            stroke="#78350f"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M44 48 L62 35 M62 35 L67 29 M62 35 L68 39"
            stroke="#78350f"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          <circle cx="29" cy="70" r="22" fill={`url(#${snowmanId})`} stroke="#cbd5e1" strokeWidth="0.8" />
          <circle cx="29" cy="44" r="16" fill={`url(#${snowmanId})`} stroke="#cbd5e1" strokeWidth="0.8" />
          <circle cx="29" cy="41" r="2" fill="#1c1917" />
          <circle cx="29" cy="49" r="2" fill="#1c1917" />
          <circle cx="29" cy="63" r="2.1" fill="#1c1917" />

          <path d="M16 31 Q29 37 42 31 L44 37 Q29 43 14 37 Z" fill="#dc2626" />
          <path d="M34 35 L42 52 L34 54 L28 36 Z" fill="#ef4444" />
          <line x1="33" y1="45" x2="39" y2="44" stroke="#fde047" strokeWidth="1.5" />

          <circle cx="29" cy="21" r="12.5" fill={`url(#${snowmanId})`} stroke="#cbd5e1" strokeWidth="0.8" />
          <circle cx="21.5" cy="23" r="2.2" fill="#fda4af" opacity="0.7" />
          <circle cx="36.5" cy="23" r="2.2" fill="#fda4af" opacity="0.7" />
          <circle cx="24.5" cy="18.5" r="1.6" fill="#0f172a" />
          <circle cx="33.5" cy="18.5" r="1.6" fill="#0f172a" />
          <polygon points="29,20 29,23.5 39,22" fill="#f97316" />
          <path
            d="M24.5 26 Q29 29.5 33.5 26"
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.3"
            strokeLinecap="round"
          />

          <rect x="14" y="8" width="30" height="3.5" rx="1.7" fill="#1e293b" />
          <rect x="19" y="-4" width="20" height="13" rx="2" fill="#0f172a" />
          <rect x="19" y="5" width="20" height="3" fill="#dc2626" />
        </g>

        {/* Secondary Pine Tree on Right */}
        <g transform="translate(368, 86)">
          <path d="M22 0 L4 34 L40 34 Z" fill="#047857" />
          <path d="M22 14 L0 50 L44 50 Z" fill="#065f46" />
          <path d="M22 0 L15 13 Q22 10 29 13 Z" fill="#f8fafc" opacity="0.85" />
          <rect x="19" y="50" width="6" height="8" fill="#78350f" />
        </g>
      </svg>
    </div>
  );
};
