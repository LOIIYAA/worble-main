import React from 'react';
import type { WobyPose, WorldId } from '../../contracts/game';

/**
 * Cohesive storybook flat-illustration fallback graphics rendered ONLY when the
 * corresponding binary PNG in public/assets/ has not been installed yet.
 * As soon as real assets are placed into public/assets/, AssetImage renders the
 * real PNG files automatically with zero component changes.
 */

export function BrandLogoSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 86" className={className} role="img" aria-label="Worble">
      <defs>
        <filter id="worble-soft" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#304638" floodOpacity="0.16" />
        </filter>
      </defs>
      {/* Leaf accent sprout */}
      <g transform="translate(24, 18)">
        <path d="M18 30 C4 26, 2 10, 18 4 C28 12, 26 24, 18 30 Z" fill="#85C56C" stroke="#304638" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M18 30 C28 28, 34 18, 28 10 C18 14, 16 24, 18 30 Z" fill="#68AC4E" stroke="#304638" strokeWidth="2.5" strokeLinejoin="round" />
      </g>
      <g filter="url(#worble-soft)" transform="translate(64, 58)">
        <text
          x="0"
          y="0"
          fontFamily="Fredoka, ui-rounded, sans-serif"
          fontSize="54"
          fontWeight="700"
          stroke="#304638"
          strokeWidth="6"
          paintOrder="stroke fill"
          strokeLinejoin="round"
        >
          <tspan fill="#FFCE45">W</tspan>
          <tspan fill="#FF8B83">o</tspan>
          <tspan fill="#69C2EF">r</tspan>
          <tspan fill="#85C56C">b</tspan>
          <tspan fill="#B49BDF">l</tspan>
          <tspan fill="#FFCE45">e</tspan>
        </text>
      </g>
    </svg>
  );
}

export function WobySvg({ pose = 'default', className = '' }: { pose?: WobyPose; className?: string }) {
  const isHappy = pose === 'happy';
  const isCurious = pose === 'curious';
  const isPainter = pose === 'painter';
  const isResting = pose === 'resting';

  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={`Woby mascot (${pose})`}>
      {/* Soft shadow */}
      <ellipse cx="100" cy="176" rx="54" ry="12" fill="#304638" opacity="0.14" />

      {/* Beret for painter */}
      {isPainter && (
        <g transform="translate(64, 24) rotate(-14)">
          <ellipse cx="38" cy="22" rx="38" ry="14" fill="#FF8B83" stroke="#304638" strokeWidth="4" />
          <path d="M36 8 L39 0" stroke="#304638" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {/* Leafy ears / tufts */}
      <path d="M62 66 C42 40, 26 48, 38 78 Z" fill="#85C56C" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
      <path d="M138 66 C158 40, 174 48, 162 78 Z" fill="#85C56C" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
      <path d="M98 44 C90 22, 108 16, 114 38 C118 24, 134 28, 120 46 Z" fill="#FFCE45" stroke="#304638" strokeWidth="3.5" strokeLinejoin="round" />

      {/* Rounded feet */}
      <ellipse cx="76" cy="166" rx="18" ry="11" fill="#68AC4E" stroke="#304638" strokeWidth="4" />
      <ellipse cx="124" cy="166" rx="18" ry="11" fill="#68AC4E" stroke="#304638" strokeWidth="4" />

      {/* Main pear-shaped friendly body */}
      <path
        d="M100 44 C140 44, 162 78, 160 122 C158 156, 134 170, 100 170 C66 170, 42 156, 40 122 C38 78, 60 44, 100 44 Z"
        fill="#A4D88B"
        stroke="#304638"
        strokeWidth="4.5"
      />
      {/* Warm cream belly */}
      <ellipse cx="100" cy="134" rx="39" ry="30" fill="#FFF5D6" />

      {/* Cheeks */}
      <ellipse cx="68" cy="108" rx="10" ry="6" fill="#FF8B83" opacity="0.7" />
      <ellipse cx="132" cy="108" rx="10" ry="6" fill="#FF8B83" opacity="0.7" />

      {/* Eyes */}
      {isResting ? (
        <>
          <path d="M71 96 Q80 104 89 96" fill="none" stroke="#304638" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M111 96 Q120 104 129 96" fill="none" stroke="#304638" strokeWidth="4.5" strokeLinecap="round" />
        </>
      ) : isHappy ? (
        <>
          <path d="M71 98 Q80 86 89 98" fill="none" stroke="#304638" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M111 98 Q120 86 129 98" fill="none" stroke="#304638" strokeWidth="4.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="80" cy="95" r={isCurious ? 8 : 7} fill="#304638" />
          <circle cx="82.5" cy="92.5" r="2.5" fill="#FFFFFF" />
          <circle cx="120" cy="95" r={isCurious ? 8 : 7} fill="#304638" />
          <circle cx="122.5" cy="92.5" r="2.5" fill="#FFFFFF" />
          {isCurious && (
            <path d="M108 78 Q120 71 131 78" fill="none" stroke="#304638" strokeWidth="3.5" strokeLinecap="round" />
          )}
        </>
      )}

      {/* Mouth */}
      {isHappy ? (
        <path d="M84 111 Q100 130 116 111 Z" fill="#FF8B83" stroke="#304638" strokeWidth="3.5" strokeLinejoin="round" />
      ) : isCurious ? (
        <circle cx="102" cy="116" r="6" fill="#FF8B83" stroke="#304638" strokeWidth="3" />
      ) : isResting ? (
        <path d="M90 114 Q100 121 110 114" fill="none" stroke="#304638" strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <path d="M86 112 Q100 124 114 112" fill="none" stroke="#304638" strokeWidth="4" strokeLinecap="round" />
      )}

      {/* Arms / Props */}
      {isHappy ? (
        <>
          <path d="M46 110 C22 86, 28 62, 46 78" fill="#85C56C" stroke="#304638" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M154 110 C178 86, 172 62, 154 78" fill="#85C56C" stroke="#304638" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : isPainter ? (
        <>
          <path d="M46 118 C28 124, 24 140, 46 140" fill="#85C56C" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
          <path d="M152 118 C170 110, 176 94, 158 96" fill="#85C56C" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
          {/* Paint brush */}
          <g transform="translate(154, 62) rotate(22)">
            <rect x="6" y="20" width="7" height="44" rx="3" fill="#FFCE45" stroke="#304638" strokeWidth="3" />
            <path d="M2 20 C2 6, 17 6, 17 20 Z" fill="#69C2EF" stroke="#304638" strokeWidth="3" />
          </g>
          {/* Mini palette */}
          <ellipse cx="42" cy="140" rx="22" ry="13" fill="#F2CFA0" stroke="#304638" strokeWidth="3" />
          <circle cx="32" cy="137" r="4" fill="#FF8B83" />
          <circle cx="43" cy="133" r="4" fill="#FFCE45" />
          <circle cx="52" cy="139" r="4" fill="#69C2EF" />
        </>
      ) : (
        <>
          <path d="M46 114 C28 118, 26 138, 46 138" fill="#85C56C" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
          <path d="M154 114 C172 118, 174 138, 154 138" fill="#85C56C" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
        </>
      )}

      {/* Resting Zzz */}
      {isResting && (
        <g fill="#583F88" fontFamily="Fredoka, sans-serif" fontWeight="700">
          <text x="148" y="64" fontSize="18">z</text>
          <text x="162" y="48" fontSize="24">Z</text>
        </g>
      )}

      {/* Curious question mark */}
      {isCurious && (
        <text x="152" y="62" fill="#155B7E" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="34">?</text>
      )}
    </svg>
  );
}

/**
 * Illustrated storybook backdrops for Garden, Playroom, and Kitchen used when
 * binary background layer PNGs are not installed in public/assets/.
 * Note: Kitchen omits the fridge here because the fridge is an interactive catalog sprite.
 */
export function WorldBackdropSvg({ worldId, className = '' }: { worldId: WorldId; className?: string }) {
  if (worldId === 'garden') {
    return (
      <svg viewBox="0 0 1440 900" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8E5F8" />
            <stop offset="100%" stopColor="#E4F6FD" />
          </linearGradient>
          <linearGradient id="g-lawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A6DC83" />
            <stop offset="100%" stopColor="#77BC62" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#g-sky)" />
        {/* Sun */}
        <circle cx="1185" cy="155" r="78" fill="#FFD95E" opacity="0.45" />
        <circle cx="1185" cy="155" r="56" fill="#FFCE45" stroke="#E0A517" strokeWidth="4" />
        {/* Clouds */}
        <g fill="#FFFFFF" opacity="0.92">
          <path d="M180 185 Q180 145 225 145 Q245 105 300 112 Q350 98 380 140 Q425 142 425 185 Z" />
          <path d="M740 205 Q740 175 775 175 Q795 145 835 152 Q875 142 895 172 Q928 175 928 205 Z" />
        </g>
        {/* Soft rolling hills */}
        <path d="M0 490 Q240 365 540 440 Q880 330 1200 420 Q1350 385 1440 430 L1440 600 L0 600 Z" fill="#9ED17F" />
        <path d="M0 540 Q320 465 720 515 Q1110 455 1440 520 L1440 660 L0 660 Z" fill="#8CC96F" />
        {/* Main meadow */}
        <rect x="0" y="540" width="1440" height="360" fill="url(#g-lawn)" />
        {/* Winding cream garden path */}
        <path d="M0 645 Q280 610 560 665 Q820 715 1100 665 L1440 650 L1440 730 Q1120 740 820 785 Q520 730 0 725 Z" fill="#F2E2B6" opacity="0.72" />
        {/* Consistent garden pond across all devices */}
        <g transform="translate(960, 715)">
          <ellipse cx="0" cy="0" rx="228" ry="86" fill="#C9E7D4" />
          <ellipse cx="0" cy="4" rx="212" ry="74" fill="#69C2EF" stroke="#469ECA" strokeWidth="5" />
          <path d="M-110 -14 Q-55 -28 -5 -12" stroke="#D9F4FF" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M40 22 Q95 8 135 20" stroke="#D9F4FF" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Lily pads */}
          <path d="M-135 18 A28 14 0 1 1 -112 29 L-135 18 Z" fill="#77B95D" stroke="#3D7733" strokeWidth="2.5" />
          <path d="M118 -20 A22 11 0 1 1 138 -12 L118 -20 Z" fill="#77B95D" stroke="#3D7733" strokeWidth="2.5" />
        </g>
        {/* Subtle grass tufts */}
        <g stroke="#559B43" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.65">
          <path d="M140 815 L132 795 M146 815 L148 790 M154 815 L164 798" />
          <path d="M620 835 L612 815 M628 835 L630 810 M636 835 L645 818" />
          <path d="M1280 820 L1272 800 M1288 820 L1292 794 M1296 820 L1306 802" />
        </g>
      </svg>
    );
  }

  if (worldId === 'playroom') {
    return (
      <svg viewBox="0 0 1440 900" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {/* Warm buttercream wall */}
        <rect width="1440" height="585" fill="#FDF1D2" />
        {/* Soft wainscoting */}
        <rect y="470" width="1440" height="115" fill="#F2E2BD" />
        <line x1="0" y1="470" x2="1440" y2="470" stroke="#DFCA9C" strokeWidth="6" />
        {/* Wooden floor */}
        <rect y="585" width="1440" height="315" fill="#D9A875" />
        <g stroke="#C4915C" strokeWidth="3">
          <line x1="0" y1="640" x2="1440" y2="640" />
          <line x1="0" y1="705" x2="1440" y2="705" />
          <line x1="0" y1="775" x2="1440" y2="775" />
          <line x1="0" y1="845" x2="1440" y2="845" />
        </g>
        {/* Sunny window */}
        <g transform="translate(540, 130)">
          <rect width="360" height="255" rx="18" fill="#BFE7FA" stroke="#8C6239" strokeWidth="14" />
          <circle cx="280" cy="68" r="30" fill="#FFCE45" />
          <path d="M0 190 Q95 145 190 185 Q275 155 360 195 L360 255 L0 255 Z" fill="#9DD47B" />
          <line x1="180" y1="0" x2="180" y2="255" stroke="#8C6239" strokeWidth="10" />
          <line x1="0" y1="128" x2="360" y2="128" stroke="#8C6239" strokeWidth="10" />
          <rect x="-18" y="250" width="396" height="20" rx="8" fill="#B88856" stroke="#8C6239" strokeWidth="4" />
        </g>
        {/* Bunting flags */}
        <path d="M60 40 Q440 120 720 65 Q1020 120 1380 40" stroke="#7A5B44" strokeWidth="3.5" fill="none" />
        {[
          { x: 130, y: 60, c: '#FF8B83' },
          { x: 230, y: 78, c: '#FFCE45' },
          { x: 330, y: 88, c: '#69C2EF' },
          { x: 430, y: 86, c: '#85C56C' },
          { x: 960, y: 86, c: '#B49BDF' },
          { x: 1060, y: 88, c: '#FF8B83' },
          { x: 1160, y: 78, c: '#FFCE45' },
          { x: 1260, y: 60, c: '#69C2EF' },
        ].map((f) => (
          <polygon
            key={f.x}
            points={`${f.x - 28},${f.y - 6} ${f.x + 28},${f.y - 6} ${f.x},${f.y + 46}`}
            fill={f.c}
            stroke="#304638"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        ))}
        {/* Wall shelf */}
        <g transform="translate(1035, 315)">
          <rect width="290" height="22" rx="8" fill="#C48F5A" stroke="#7B522D" strokeWidth="4" />
          <rect x="35" y="22" width="16" height="32" rx="4" fill="#A07043" />
          <rect x="235" y="22" width="16" height="32" rx="4" fill="#A07043" />
        </g>
        {/* Toy cabinet */}
        <g transform="translate(1045, 495)">
          <rect width="280" height="165" rx="14" fill="#E8C391" stroke="#7B522D" strokeWidth="5" />
          <rect x="18" y="22" width="114" height="122" rx="10" fill="#F6DFC0" stroke="#A67648" strokeWidth="3" />
          <rect x="148" y="22" width="114" height="122" rx="10" fill="#F6DFC0" stroke="#A67648" strokeWidth="3" />
          <circle cx="114" cy="84" r="7" fill="#7B522D" />
          <circle cx="166" cy="84" r="7" fill="#7B522D" />
        </g>
        {/* Framed picture */}
        <g transform="translate(120, 175)">
          <rect width="165" height="145" rx="12" fill="#FFFDF7" stroke="#A67648" strokeWidth="10" />
          <circle cx="52" cy="50" r="18" fill="#FFCE45" />
          <path d="M12 125 L62 72 L100 108 L122 86 L154 125 Z" fill="#85C56C" />
        </g>
        {/* Soft round carpet */}
        <ellipse cx="720" cy="740" rx="460" ry="118" fill="#EBF6FA" stroke="#69C2EF" strokeWidth="8" />
        <ellipse cx="720" cy="740" rx="390" ry="90" fill="none" stroke="#B49BDF" strokeWidth="4" strokeDasharray="16 12" />
      </svg>
    );
  }

  // Kitchen (NO fixed fridge so the interactive fridge sprite is never duplicated!)
  return (
    <svg viewBox="0 0 1440 900" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {/* Soft sage-cream wall */}
      <rect width="1440" height="580" fill="#FBF4E4" />
      {/* Backsplash tiles */}
      <rect y="385" width="1440" height="130" fill="#EBF5F2" />
      <g stroke="#CEE2DD" strokeWidth="2">
        {[428, 471].map((y) => (
          <line key={y} x1="0" y1={y} x2="1440" y2={y} />
        ))}
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={i} x1={i * 85} y1="385" x2={i * 85} y2="515" />
        ))}
      </g>
      {/* Checkered warm floor */}
      <rect y="580" width="1440" height="320" fill="#F3DFC1" />
      <g fill="#E5CBA4" opacity="0.55">
        {Array.from({ length: 12 }).map((_, c) =>
          Array.from({ length: 4 }).map((__, r) =>
            (c + r) % 2 === 0 ? (
              <rect key={`${c}-${r}`} x={c * 120} y={580 + r * 80} width="120" height="80" />
            ) : null,
          ),
        )}
      </g>
      {/* Kitchen window */}
      <g transform="translate(555, 130)">
        <rect width="320" height="215" rx="16" fill="#CBEBFA" stroke="#8F6E51" strokeWidth="12" />
        <line x1="160" y1="0" x2="160" y2="215" stroke="#8F6E51" strokeWidth="8" />
        <line x1="0" y1="108" x2="320" y2="108" stroke="#8F6E51" strokeWidth="8" />
        <rect x="-14" y="210" width="348" height="18" rx="6" fill="#C49A71" />
      </g>
      {/* Wall clock */}
      <g transform="translate(430, 175)">
        <circle r="48" fill="#FFFDF7" stroke="#FF8B83" strokeWidth="9" />
        <line x1="0" y1="0" x2="0" y2="-26" stroke="#304638" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="0" y1="0" x2="20" y2="10" stroke="#304638" strokeWidth="4.5" strokeLinecap="round" />
        <circle r="5" fill="#304638" />
      </g>
      {/* Kitchen wall shelf */}
      <rect x="940" y="265" width="205" height="20" rx="8" fill="#C49A71" stroke="#8A6542" strokeWidth="3.5" />
      {/* Hood */}
      <path d="M235 330 L270 250 L390 250 L425 330 Z" fill="#DDE6E3" stroke="#6E827C" strokeWidth="4" strokeLinejoin="round" />
      {/* Stove & Counter */}
      <g transform="translate(185, 480)">
        <rect width="290" height="190" rx="10" fill="#F2F0EA" stroke="#7A8682" strokeWidth="4" />
        <rect x="-10" y="-16" width="310" height="22" rx="6" fill="#D4C2A8" stroke="#8F7657" strokeWidth="3.5" />
        <rect x="34" y="55" width="222" height="106" rx="10" fill="#52685A" stroke="#304638" strokeWidth="4" />
        <circle cx="80" cy="28" r="10" fill="#FF8B83" />
        <circle cx="120" cy="28" r="10" fill="#FFCE45" />
        <circle cx="160" cy="28" r="10" fill="#85C56C" />
        <circle cx="200" cy="28" r="10" fill="#69C2EF" />
      </g>
      {/* Sink & Cabinet */}
      <g transform="translate(500, 480)">
        <rect width="600" height="190" rx="10" fill="#AED8C4" stroke="#5A8C74" strokeWidth="4" />
        <rect x="-6" y="-16" width="612" height="22" rx="6" fill="#D4C2A8" stroke="#8F7657" strokeWidth="3.5" />
        {/* Doors */}
        {[24, 174, 324, 474].map((dx) => (
          <rect key={dx} x={dx} y="28" width="110" height="134" rx="8" fill="#CDE8DA" stroke="#6D9C85" strokeWidth="3" />
        ))}
        {/* Faucet */}
        <path d="M210 -16 L210 -68 C210 -95 256 -95 256 -64" stroke="#9AA8A3" strokeWidth="10" strokeLinecap="round" fill="none" />
      </g>
      {/* Rug */}
      <rect x="440" y="750" width="560" height="92" rx="46" fill="#FFE4E1" stroke="#FF8B83" strokeWidth="5" />
      {/* Foreground Kitchen Table */}
      <g transform="translate(390, 610)">
        <rect x="35" y="100" width="26" height="145" rx="6" fill="#A47449" stroke="#6E4B2C" strokeWidth="3" />
        <rect x="599" y="100" width="26" height="145" rx="6" fill="#A47449" stroke="#6E4B2C" strokeWidth="3" />
        <ellipse cx="330" cy="70" rx="345" ry="74" fill="#E3B381" stroke="#8A5F37" strokeWidth="5" />
        <ellipse cx="330" cy="64" rx="320" ry="56" fill="#ECC59B" />
      </g>
    </svg>
  );
}

/**
 * Handcrafted flat-storybook SVG illustrations for all 36 catalog objects
 * used automatically when real 512x512 transparent PNGs are not installed yet.
 */
export function ObjectPlaceholderSvg({
  assetId,
  label,
  className = '',
}: {
  assetId: string;
  label: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={label}>
      {renderObjectGlyph(assetId)}
    </svg>
  );
}

function renderObjectGlyph(id: string): React.ReactNode {
  switch (id) {
    // --- GARDEN ---
    case 'bench':
      return (
        <g>
          <rect x="32" y="114" width="16" height="52" rx="5" fill="#7D5636" stroke="#304638" strokeWidth="4" />
          <rect x="152" y="114" width="16" height="52" rx="5" fill="#7D5636" stroke="#304638" strokeWidth="4" />
          <rect x="24" y="64" width="152" height="22" rx="8" fill="#D59A63" stroke="#304638" strokeWidth="4" />
          <rect x="24" y="92" width="152" height="22" rx="8" fill="#E2AC76" stroke="#304638" strokeWidth="4" />
          <rect x="18" y="116" width="164" height="22" rx="8" fill="#C48750" stroke="#304638" strokeWidth="4" />
        </g>
      );
    case 'bird':
      return (
        <g>
          <path d="M52 126 C52 76, 118 64, 144 94 C156 108, 152 138, 118 148 C82 158, 52 146, 52 126 Z" fill="#69C2EF" stroke="#304638" strokeWidth="4.5" />
          <path d="M32 104 L62 114 L52 134 Z" fill="#4BA8D8" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
          <path d="M84 108 C100 94, 126 102, 124 124 C106 132, 86 126, 84 108 Z" fill="#3B93C2" stroke="#304638" strokeWidth="4" />
          <path d="M144 94 L172 102 L148 116 Z" fill="#FFCE45" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="132" cy="96" r="5.5" fill="#304638" />
          <circle cx="134" cy="94" r="2" fill="#FFF" />
          <line x1="94" y1="150" x2="90" y2="170" stroke="#304638" strokeWidth="4" strokeLinecap="round" />
          <line x1="114" y1="148" x2="118" y2="170" stroke="#304638" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'bush':
      return (
        <g>
          <circle cx="64" cy="126" r="38" fill="#68AC4E" stroke="#304638" strokeWidth="4.5" />
          <circle cx="136" cy="126" r="38" fill="#68AC4E" stroke="#304638" strokeWidth="4.5" />
          <circle cx="100" cy="96" r="46" fill="#85C56C" stroke="#304638" strokeWidth="4.5" />
          <path d="M40 156 L160 156 C168 156 172 142 162 138 L38 138 C28 142 32 156 40 156 Z" fill="#68AC4E" />
          <circle cx="80" cy="112" r="8" fill="#FF8B83" stroke="#304638" strokeWidth="2.5" />
          <circle cx="122" cy="100" r="8" fill="#FFCE45" stroke="#304638" strokeWidth="2.5" />
          <circle cx="136" cy="134" r="7" fill="#FF8B83" stroke="#304638" strokeWidth="2.5" />
        </g>
      );
    case 'butterfly':
      return (
        <g>
          <ellipse cx="64" cy="82" rx="38" ry="30" transform="rotate(-24 64 82)" fill="#B49BDF" stroke="#304638" strokeWidth="4.5" />
          <ellipse cx="136" cy="82" rx="38" ry="30" transform="rotate(24 136 82)" fill="#B49BDF" stroke="#304638" strokeWidth="4.5" />
          <ellipse cx="70" cy="128" rx="28" ry="22" transform="rotate(18 70 128)" fill="#FFCE45" stroke="#304638" strokeWidth="4.5" />
          <ellipse cx="130" cy="128" rx="28" ry="22" transform="rotate(-18 130 128)" fill="#FFCE45" stroke="#304638" strokeWidth="4.5" />
          <circle cx="58" cy="78" r="10" fill="#FF8B83" />
          <circle cx="142" cy="78" r="10" fill="#FF8B83" />
          <path d="M90 66 Q78 44 68 42 M110 66 Q122 44 132 42" stroke="#304638" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <rect x="92" y="64" width="16" height="82" rx="8" fill="#304638" />
        </g>
      );
    case 'duck':
      return (
        <g>
          <path d="M40 122 C44 102, 76 106, 128 106 C158 106, 166 130, 148 150 C130 166, 62 168, 44 148 Z" fill="#FFCE45" stroke="#304638" strokeWidth="4.5" />
          <circle cx="122" cy="76" r="30" fill="#FFCE45" stroke="#304638" strokeWidth="4.5" />
          <path d="M148 76 L178 82 L148 92 Z" fill="#FF8B83" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="130" cy="68" r="5" fill="#304638" />
          <circle cx="132" cy="66" r="2" fill="#FFF" />
          <path d="M72 122 C96 112, 118 124, 114 142 C90 148, 68 140, 72 122 Z" fill="#F2B924" stroke="#304638" strokeWidth="3.5" />
        </g>
      );
    case 'fence':
      return (
        <g>
          <rect x="18" y="88" width="164" height="16" rx="5" fill="#D5A674" stroke="#304638" strokeWidth="4" />
          <rect x="18" y="132" width="164" height="16" rx="5" fill="#D5A674" stroke="#304638" strokeWidth="4" />
          {[32, 76, 120, 164].map((x) => (
            <path key={x} d={`M${x - 14} 166 L${x - 14} 68 L${x} 46 L${x + 14} 68 L${x + 14} 166 Z`} fill="#FFF5DF" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
          ))}
        </g>
      );
    case 'flower':
      return (
        <g>
          <path d="M100 100 L100 174" stroke="#4F9B43" strokeWidth="10" strokeLinecap="round" />
          <path d="M100 144 C72 126, 56 140, 68 156 C82 162, 94 154, 100 144 Z" fill="#85C56C" stroke="#304638" strokeWidth="4" />
          <path d="M100 132 C128 114, 144 128, 132 144 C118 150, 106 142, 100 132 Z" fill="#85C56C" stroke="#304638" strokeWidth="4" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle key={deg} cx={100 + Math.cos((deg * Math.PI) / 180) * 32} cy={78 + Math.sin((deg * Math.PI) / 180) * 32} r="22" fill="#FF8B83" stroke="#304638" strokeWidth="4" />
          ))}
          <circle cx="100" cy="78" r="24" fill="#FFCE45" stroke="#304638" strokeWidth="4.5" />
          <circle cx="92" cy="75" r="3" fill="#304638" />
          <circle cx="108" cy="75" r="3" fill="#304638" />
        </g>
      );
    case 'mushroom':
      return (
        <g>
          <path d="M78 106 L122 106 L130 166 C116 174, 84 174, 70 166 Z" fill="#FFF3D4" stroke="#304638" strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M32 114 C36 46, 164 46, 168 114 Z" fill="#FF8B83" stroke="#304638" strokeWidth="4.5" strokeLinejoin="round" />
          <circle cx="72" cy="84" r="11" fill="#FFFBF0" />
          <circle cx="108" cy="68" r="9" fill="#FFFBF0" />
          <circle cx="134" cy="92" r="12" fill="#FFFBF0" />
        </g>
      );
    case 'rock':
      return (
        <g>
          <path d="M32 152 C28 116, 62 72, 108 76 C150 80, 174 114, 168 152 C156 164, 46 166, 32 152 Z" fill="#A9B7B2" stroke="#304638" strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M62 112 Q94 94 128 102" stroke="#CFDAD6" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M52 146 C62 138, 126 142, 146 148" stroke="#7E8F89" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'tree':
      return (
        <g>
          <path d="M84 108 L116 108 L124 178 L76 178 Z" fill="#A67248" stroke="#304638" strokeWidth="4.5" strokeLinejoin="round" />
          <circle cx="62" cy="94" r="36" fill="#68AC4E" stroke="#304638" strokeWidth="4.5" />
          <circle cx="138" cy="94" r="36" fill="#68AC4E" stroke="#304638" strokeWidth="4.5" />
          <circle cx="100" cy="62" r="46" fill="#85C56C" stroke="#304638" strokeWidth="4.5" />
          <circle cx="80" cy="98" r="8" fill="#FF8B83" stroke="#304638" strokeWidth="2.5" />
          <circle cx="122" cy="66" r="8" fill="#FF8B83" stroke="#304638" strokeWidth="2.5" />
          <circle cx="130" cy="108" r="8" fill="#FF8B83" stroke="#304638" strokeWidth="2.5" />
        </g>
      );

    // --- PLAYROOM ---
    case 'alphabet-blocks':
      return (
        <g>
          <rect x="44" y="102" width="54" height="54" rx="10" fill="#69C2EF" stroke="#304638" strokeWidth="4" />
          <text x="71" y="139" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="30" fill="#FFF">A</text>
          <rect x="102" y="102" width="54" height="54" rx="10" fill="#FF8B83" stroke="#304638" strokeWidth="4" />
          <text x="129" y="139" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="30" fill="#FFF">B</text>
          <rect x="73" y="46" width="54" height="54" rx="10" fill="#FFCE45" stroke="#304638" strokeWidth="4" />
          <text x="100" y="83" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="30" fill="#304638">C</text>
        </g>
      );
    case 'blocks':
      return (
        <g>
          <rect x="38" y="114" width="60" height="44" rx="8" fill="#85C56C" stroke="#304638" strokeWidth="4" />
          <rect x="102" y="114" width="60" height="44" rx="8" fill="#B49BDF" stroke="#304638" strokeWidth="4" />
          <polygon points="100,46 144,114 56,114" fill="#FFCE45" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
        </g>
      );
    case 'ball':
      return (
        <g>
          <circle cx="100" cy="100" r="62" fill="#FF8B83" stroke="#304638" strokeWidth="4.5" />
          <path d="M48 68 Q100 106 152 68" stroke="#FFF" strokeWidth="14" fill="none" />
          <path d="M100 38 Q74 100 100 162" stroke="#FFCE45" strokeWidth="14" fill="none" />
          <circle cx="100" cy="100" r="14" fill="#69C2EF" stroke="#304638" strokeWidth="4" />
        </g>
      );
    case 'blackboard':
      return (
        <g>
          <line x1="60" y1="128" x2="48" y2="174" stroke="#A67248" strokeWidth="10" strokeLinecap="round" />
          <line x1="140" y1="128" x2="152" y2="174" stroke="#A67248" strokeWidth="10" strokeLinecap="round" />
          <rect x="32" y="42" width="136" height="96" rx="10" fill="#375447" stroke="#C48F5A" strokeWidth="10" />
          <text x="100" y="96" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontSize="28" fill="#FFFDF7" opacity="0.9">abc</text>
          <line x1="56" y1="112" x2="144" y2="112" stroke="#FFCE45" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </g>
      );
    case 'books':
      return (
        <g>
          <rect x="44" y="54" width="32" height="114" rx="6" fill="#FF8B83" stroke="#304638" strokeWidth="4" />
          <rect x="78" y="42" width="34" height="126" rx="6" fill="#69C2EF" stroke="#304638" strokeWidth="4" />
          <rect x="114" y="64" width="32" height="104" rx="6" fill="#FFCE45" stroke="#304638" strokeWidth="4" transform="rotate(8 130 116)" />
          <line x1="52" y1="74" x2="68" y2="74" stroke="#FFF" strokeWidth="4" />
          <line x1="86" y1="68" x2="104" y2="68" stroke="#FFF" strokeWidth="4" />
        </g>
      );
    case 'clock':
      return (
        <g>
          <circle cx="100" cy="100" r="62" fill="#FFFDF7" stroke="#69C2EF" strokeWidth="12" />
          <circle cx="100" cy="100" r="62" fill="none" stroke="#304638" strokeWidth="4" />
          <line x1="100" y1="100" x2="100" y2="62" stroke="#304638" strokeWidth="6" strokeLinecap="round" />
          <line x1="100" y1="100" x2="128" y2="114" stroke="#FF8B83" strokeWidth="6" strokeLinecap="round" />
          <circle cx="100" cy="100" r="7" fill="#304638" />
        </g>
      );
    case 'dinosaur':
      return (
        <g>
          <path d="M40 132 C58 132, 76 112, 86 92 C94 64, 114 48, 138 56 C158 62, 162 82, 146 92 C134 98, 128 96, 124 114 C132 142, 112 162, 86 158 C62 154, 42 148, 40 132 Z" fill="#85C56C" stroke="#304638" strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="76" y="148" width="16" height="22" rx="6" fill="#68AC4E" stroke="#304638" strokeWidth="3.5" />
          <rect x="108" y="148" width="16" height="22" rx="6" fill="#68AC4E" stroke="#304638" strokeWidth="3.5" />
          <circle cx="136" cy="70" r="4.5" fill="#304638" />
          <circle cx="98" cy="122" r="7" fill="#FFCE45" />
          <circle cx="80" cy="132" r="5" fill="#FFCE45" />
        </g>
      );
    case 'doll':
      return (
        <g>
          <circle cx="72" cy="72" r="18" fill="#8A5E3B" stroke="#304638" strokeWidth="3.5" />
          <circle cx="128" cy="72" r="18" fill="#8A5E3B" stroke="#304638" strokeWidth="3.5" />
          <path d="M62 152 L100 94 L138 152 Z" fill="#B49BDF" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="100" cy="72" r="28" fill="#FAD7BE" stroke="#304638" strokeWidth="4" />
          <circle cx="90" cy="72" r="3.5" fill="#304638" />
          <circle cx="110" cy="72" r="3.5" fill="#304638" />
          <path d="M92 84 Q100 90 108 84" stroke="#304638" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'table':
      return (
        <g>
          <rect x="44" y="102" width="16" height="62" rx="5" fill="#B88350" stroke="#304638" strokeWidth="4" />
          <rect x="140" y="102" width="16" height="62" rx="5" fill="#B88350" stroke="#304638" strokeWidth="4" />
          <rect x="26" y="76" width="148" height="32" rx="10" fill="#E3B381" stroke="#304638" strokeWidth="4.5" />
        </g>
      );
    case 'teddy-bear-1':
    case 'teddy-bear-2': {
      const fur = id === 'teddy-bear-1' ? '#C98F5D' : '#E3BA91';
      const belly = id === 'teddy-bear-1' ? '#F3D7B7' : '#FFF3E2';
      return (
        <g>
          <circle cx="68" cy="54" r="18" fill={fur} stroke="#304638" strokeWidth="4" />
          <circle cx="132" cy="54" r="18" fill={fur} stroke="#304638" strokeWidth="4" />
          <ellipse cx="100" cy="134" rx="42" ry="38" fill={fur} stroke="#304638" strokeWidth="4.5" />
          <ellipse cx="100" cy="136" rx="24" ry="22" fill={belly} />
          <circle cx="100" cy="80" r="34" fill={fur} stroke="#304638" strokeWidth="4.5" />
          <ellipse cx="100" cy="88" rx="14" ry="11" fill={belly} />
          <circle cx="88" cy="74" r="4.5" fill="#304638" />
          <circle cx="112" cy="74" r="4.5" fill="#304638" />
          <ellipse cx="100" cy="84" rx="5" ry="4" fill="#304638" />
          <path d="M84 114 Q100 124 116 114" stroke={id === 'teddy-bear-1' ? '#FF8B83' : '#69C2EF'} strokeWidth="8" strokeLinecap="round" fill="none" />
        </g>
      );
    }
    case 'toy-car':
      return (
        <g>
          <path d="M44 120 L62 76 C66 68 128 68 134 76 L154 118 Z" fill="#69C2EF" stroke="#304638" strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="28" y="106" width="144" height="38" rx="16" fill="#FF8B83" stroke="#304638" strokeWidth="4.5" />
          <circle cx="66" cy="146" r="18" fill="#304638" />
          <circle cx="66" cy="146" r="7" fill="#FFCE45" />
          <circle cx="136" cy="146" r="18" fill="#304638" />
          <circle cx="136" cy="146" r="7" fill="#FFCE45" />
        </g>
      );
    case 'train':
      return (
        <g>
          <rect x="38" y="66" width="22" height="36" rx="4" fill="#304638" />
          <rect x="26" y="96" width="84" height="48" rx="10" fill="#FF8B83" stroke="#304638" strokeWidth="4" />
          <rect x="104" y="64" width="64" height="80" rx="10" fill="#69C2EF" stroke="#304638" strokeWidth="4" />
          <rect x="116" y="78" width="40" height="32" rx="6" fill="#FFFDF7" stroke="#304638" strokeWidth="3" />
          <circle cx="52" cy="148" r="16" fill="#FFCE45" stroke="#304638" strokeWidth="4" />
          <circle cx="96" cy="148" r="16" fill="#FFCE45" stroke="#304638" strokeWidth="4" />
          <circle cx="144" cy="148" r="18" fill="#FFCE45" stroke="#304638" strokeWidth="4" />
        </g>
      );
    case 'truck':
      return (
        <g>
          <rect x="26" y="72" width="90" height="68" rx="10" fill="#FFCE45" stroke="#304638" strokeWidth="4.5" />
          <path d="M116 86 L152 86 L172 114 L172 140 L116 140 Z" fill="#85C56C" stroke="#304638" strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="128" y="96" width="28" height="22" rx="4" fill="#FFFDF7" stroke="#304638" strokeWidth="3" />
          <circle cx="62" cy="146" r="20" fill="#304638" />
          <circle cx="62" cy="146" r="8" fill="#FFF" />
          <circle cx="142" cy="146" r="20" fill="#304638" />
          <circle cx="142" cy="146" r="8" fill="#FFF" />
        </g>
      );

    // --- KITCHEN ---
    case 'apple':
      return (
        <g>
          <path d="M100 66 Q98 42 112 36" stroke="#7A5230" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M108 48 C126 30, 146 38, 134 58 C120 62, 112 58, 108 48 Z" fill="#85C56C" stroke="#304638" strokeWidth="3.5" />
          <path d="M100 66 C66 48, 38 78, 44 120 C50 158, 82 170, 100 160 C118 170, 150 158, 156 120 C162 78, 134 48, 100 66 Z" fill="#FF6F66" stroke="#304638" strokeWidth="4.5" />
          <ellipse cx="74" cy="98" rx="8" ry="18" transform="rotate(18 74 98)" fill="#FFF" opacity="0.45" />
        </g>
      );
    case 'banana':
      return (
        <g>
          <path d="M52 146 C96 158, 148 118, 146 48 C162 56, 174 102, 148 138 C122 172, 66 172, 42 152 Z" fill="#FFCE45" stroke="#304638" strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M144 48 L152 38" stroke="#7A5230" strokeWidth="7" strokeLinecap="round" />
        </g>
      );
    case 'bowl':
      return (
        <g>
          <path d="M30 88 L170 88 C164 148, 132 162, 100 162 C68 162, 36 148, 30 88 Z" fill="#69C2EF" stroke="#304638" strokeWidth="4.5" strokeLinejoin="round" />
          <ellipse cx="100" cy="88" rx="70" ry="14" fill="#FFFDF7" stroke="#304638" strokeWidth="4" />
        </g>
      );
    case 'cake':
      return (
        <g>
          <rect x="40" y="96" width="120" height="62" rx="12" fill="#F9DFBA" stroke="#304638" strokeWidth="4.5" />
          <path d="M40 108 Q60 124 80 108 Q100 124 120 108 Q140 124 160 108 L160 94 Q100 84 40 94 Z" fill="#FF8B83" stroke="#304638" strokeWidth="4" />
          <rect x="94" y="54" width="12" height="38" rx="4" fill="#69C2EF" stroke="#304638" strokeWidth="3" />
          <path d="M100 32 C108 42, 108 52, 100 54 C92 52, 92 42, 100 32 Z" fill="#FFCE45" stroke="#304638" strokeWidth="3" />
        </g>
      );
    case 'cup':
      return (
        <g>
          <path d="M138 82 C166 82, 166 130, 136 130" stroke="#304638" strokeWidth="10" fill="none" strokeLinecap="round" />
          <path d="M138 82 C162 82, 162 130, 136 130" stroke="#FFCE45" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M52 68 L142 68 L134 156 C130 166, 64 166, 60 156 Z" fill="#FFCE45" stroke="#304638" strokeWidth="4.5" strokeLinejoin="round" />
          <ellipse cx="97" cy="68" rx="45" ry="10" fill="#FFFDF7" stroke="#304638" strokeWidth="4" />
        </g>
      );
    case 'fridge':
      return (
        <g>
          <rect x="48" y="20" width="104" height="162" rx="16" fill="#E3F4F2" stroke="#304638" strokeWidth="4.5" />
          <line x1="48" y1="78" x2="152" y2="78" stroke="#304638" strokeWidth="4" />
          <rect x="64" y="42" width="10" height="24" rx="5" fill="#69C2EF" stroke="#304638" strokeWidth="3" />
          <rect x="64" y="96" width="10" height="36" rx="5" fill="#69C2EF" stroke="#304638" strokeWidth="3" />
          <rect x="116" y="48" width="14" height="12" rx="3" fill="#FF8B83" />
          <circle cx="122" cy="112" r="7" fill="#FFCE45" />
        </g>
      );
    case 'fruits':
      return (
        <g>
          <circle cx="76" cy="96" r="28" fill="#FF8B83" stroke="#304638" strokeWidth="4" />
          <circle cx="124" cy="92" r="26" fill="#FFCE45" stroke="#304638" strokeWidth="4" />
          <circle cx="100" cy="78" r="20" fill="#B49BDF" stroke="#304638" strokeWidth="4" />
          <path d="M34 114 L166 114 C158 158, 130 166, 100 166 C70 166, 42 158, 34 114 Z" fill="#E2B07E" stroke="#304638" strokeWidth="4.5" />
        </g>
      );
    case 'milk':
      return (
        <g>
          <polygon points="62,64 100,34 138,64" fill="#69C2EF" stroke="#304638" strokeWidth="4.5" strokeLinejoin="round" />
          <rect x="62" y="64" width="76" height="104" rx="8" fill="#FFFDF7" stroke="#304638" strokeWidth="4.5" />
          <rect x="62" y="102" width="76" height="32" fill="#69C2EF" />
          <circle cx="100" cy="118" r="10" fill="#FFFDF7" />
        </g>
      );
    case 'pancake':
      return (
        <g>
          <ellipse cx="100" cy="138" rx="64" ry="20" fill="#E5AE66" stroke="#304638" strokeWidth="4" />
          <ellipse cx="100" cy="116" rx="62" ry="20" fill="#ECC07B" stroke="#304638" strokeWidth="4" />
          <ellipse cx="100" cy="94" rx="60" ry="20" fill="#F2CE90" stroke="#304638" strokeWidth="4" />
          <rect x="86" y="72" width="28" height="16" rx="5" fill="#FFCE45" stroke="#304638" strokeWidth="3.5" />
        </g>
      );
    case 'plate':
      return (
        <g>
          <ellipse cx="100" cy="112" rx="74" ry="42" fill="#FFFDF7" stroke="#304638" strokeWidth="4.5" />
          <ellipse cx="100" cy="110" rx="50" ry="26" fill="none" stroke="#69C2EF" strokeWidth="4" />
        </g>
      );
    case 'pot':
      return (
        <g>
          <rect x="26" y="88" width="148" height="14" rx="7" fill="#7D8F89" stroke="#304638" strokeWidth="3.5" />
          <rect x="44" y="84" width="112" height="74" rx="16" fill="#FF8B83" stroke="#304638" strokeWidth="4.5" />
          <path d="M40 84 C44 58, 156 58, 160 84 Z" fill="#F57A72" stroke="#304638" strokeWidth="4.5" />
          <circle cx="100" cy="56" r="10" fill="#FFCE45" stroke="#304638" strokeWidth="3.5" />
        </g>
      );
    case 'vegetables':
      return (
        <g>
          <polygon points="56,154 78,66 100,66" fill="#FF984F" stroke="#304638" strokeWidth="4" strokeLinejoin="round" />
          <path d="M72 66 C66 44, 82 40, 82 62 C88 42, 102 46, 90 66 Z" fill="#85C56C" stroke="#304638" strokeWidth="3" />
          <circle cx="128" cy="108" r="24" fill="#68AC4E" stroke="#304638" strokeWidth="4" />
          <circle cx="144" cy="116" r="16" fill="#85C56C" stroke="#304638" strokeWidth="4" />
          <rect x="120" y="128" width="16" height="32" rx="6" fill="#A4D88B" stroke="#304638" strokeWidth="3.5" />
        </g>
      );
    default:
      return (
        <g>
          <rect x="36" y="36" width="128" height="128" rx="28" fill="#FFF2C2" stroke="#304638" strokeWidth="4" />
          <circle cx="100" cy="100" r="30" fill="#FFCE45" stroke="#304638" strokeWidth="4" />
        </g>
      );
  }
}
