import React from 'react';
import { WallpaperId } from '../lib/launcherTypes';

interface WallpaperCanvasProps {
  wallpaper: WallpaperId;
  customUrl: string | null;
  darkOverlay?: boolean;
  showDepthSubject?: boolean;
  parallaxX?: number;
  parallaxY?: number;
}

/**
 * High-resolution procedural glass & 3D-depth wallpapers matching all uploaded videos:
 * - alpine-peak: Video 3 (crisp blue sky + snow-capped alpine peak behind tall white clock)
 * - ocean-sail: Video 1 (deep cobalt ocean + sailboat slicing in front of tall glass clock)
 * - bronze-silk: First video home screen (flowing copper silk)
 * - sunset-lantern: First video onboarding (twilight lantern depth)
 * - obsidian-wave / aurora-mist / custom uploaded photo
 */
export const WallpaperCanvas: React.FC<WallpaperCanvasProps> = ({
  wallpaper,
  customUrl,
  darkOverlay = false,
  showDepthSubject = false,
  parallaxX = 0,
  parallaxY = 0,
}) => {
  const bgStyle: React.CSSProperties = {
    transform: `scale(1.06) translate(${parallaxX * -0.6}px, ${parallaxY * -0.6}px)`,
    transition: parallaxX === 0 && parallaxY === 0 ? 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
  };

  if (wallpaper === 'custom' && customUrl) {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        <img
          src={customUrl}
          alt="Fondo de pantalla personalizado"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
          style={bgStyle}
        />
        {darkOverlay && <div className="absolute inset-0 bg-black/28" />}
      </div>
    );
  }

  if (wallpaper === 'alpine-peak') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        <svg
          viewBox="0 0 390 844"
          className="w-full h-full"
          style={bgStyle}
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="alpineSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0e45a0" />
              <stop offset="38%" stopColor="#2563c9" />
              <stop offset="68%" stopColor="#6ea8e5" />
              <stop offset="100%" stopColor="#dbeafe" />
            </linearGradient>
            <radialGradient id="alpineSun" cx="68%" cy="32%" r="44%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
              <stop offset="45%" stopColor="#bfdbfe" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2563c9" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="390" height="844" fill="url(#alpineSky)" />
          <rect width="390" height="580" fill="url(#alpineSun)" />
          {/* Distant hazy mountain ridge behind the clock */}
          <path d="M-20 560 L72 470 L146 520 L254 438 L342 504 L415 446 L415 860 L-20 860 Z" fill="#3b6ca8" opacity="0.58" />
          <path d="M-20 618 L112 508 L210 562 L322 486 L415 548 L415 860 L-20 860 Z" fill="#1e3a6e" opacity="0.72" />
          {!showDepthSubject && <AlpinePeakGeometry />}
        </svg>
        {darkOverlay && <div className="absolute inset-0 bg-black/22" />}
      </div>
    );
  }

  if (wallpaper === 'ocean-sail') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        <svg
          viewBox="0 0 390 844"
          className="w-full h-full"
          style={bgStyle}
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="seaSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#07152e" />
              <stop offset="32%" stopColor="#0c3a6e" />
              <stop offset="56%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#082f49" />
            </linearGradient>
            <radialGradient id="seaGlow" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#0ea5e9" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#07152e" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="390" height="844" fill="url(#seaSky)" />
          <rect width="390" height="540" fill="url(#seaGlow)" />
          {/* Rippled ocean surface */}
          <path d="M-20 470 Q95 452 195 468 T410 462 L410 860 L-20 860 Z" fill="#062c4f" />
          <path d="M-20 518 Q85 496 195 524 T410 508 L410 860 L-20 860 Z" fill="#0369a1" opacity="0.46" />
          <path d="M-20 594 Q110 562 225 604 T410 578 L410 860 L-20 860 Z" fill="#021f3a" opacity="0.82" />
          <ellipse cx="195" cy="542" rx="145" ry="12" fill="#7dd3fc" opacity="0.28" />
          <ellipse cx="195" cy="612" rx="170" ry="10" fill="#38bdf8" opacity="0.18" />
          <path d="M40 668 Q130 644 215 672 T365 658" fill="none" stroke="#bae6fd" strokeWidth="1.5" opacity="0.45" />
          <path d="M22 722 Q125 696 240 726 T385 712" fill="none" stroke="#e0f2fe" strokeWidth="2" opacity="0.32" />
          {!showDepthSubject && <SailboatGeometry />}
        </svg>
        {darkOverlay && <div className="absolute inset-0 bg-black/22" />}
      </div>
    );
  }

  if (wallpaper === 'sunset-lantern') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        <svg viewBox="0 0 390 844" className="w-full h-full" style={bgStyle} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="skyLantern" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="34%" stopColor="#433880" />
              <stop offset="58%" stopColor="#b45309" />
              <stop offset="72%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#2e1065" />
            </linearGradient>
            <radialGradient id="lanternGlow" cx="56%" cy="34%" r="36%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
              <stop offset="28%" stopColor="#fb923c" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#4338ca" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="waterRef" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#4c1d95" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#17112e" stopOpacity="1" />
            </linearGradient>
          </defs>
          <rect width="390" height="844" fill="url(#skyLantern)" />
          <rect width="390" height="600" fill="url(#lanternGlow)" />
          <path d="M-20 420 Q80 385 180 412 T390 398 L390 480 L-20 480 Z" fill="#9a3412" opacity="0.35" />
          <path d="M-10 468 Q110 432 230 456 T410 442 L410 530 L-10 530 Z" fill="#f59e0b" opacity="0.28" />
          <rect y="510" width="390" height="334" fill="url(#waterRef)" />
          <ellipse cx="204" cy="548" rx="90" ry="12" fill="#fde047" opacity="0.45" />
          <ellipse cx="204" cy="586" rx="115" ry="10" fill="#fb923c" opacity="0.28" />
          <ellipse cx="204" cy="635" rx="132" ry="12" fill="#f59e0b" opacity="0.18" />
          <path d="M74 844 L152 612 L238 612 L316 844 Z" fill="#2c1d18" opacity="0.92" />
          <ellipse cx="212" cy="276" rx="36" ry="42" fill="#fff7ed" opacity="0.9" />
          <ellipse cx="212" cy="276" rx="28" ry="34" fill="#fde047" />
          <ellipse cx="212" cy="296" rx="16" ry="12" fill="#f97316" opacity="0.85" />
          {!showDepthSubject && (
            <g opacity="0.88">
              <ellipse cx="195" cy="404" rx="18" ry="20" fill="#1e293b" />
              <path d="M168 424 Q195 412 222 424 L242 620 L146 620 Z" fill="#1e3a8a" />
            </g>
          )}
        </svg>
        {darkOverlay && <div className="absolute inset-0 bg-black/26" />}
      </div>
    );
  }

  if (wallpaper === 'obsidian-wave') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        <svg viewBox="0 0 390 844" className="w-full h-full" style={bgStyle} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="obsBase" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#05070b" />
              <stop offset="48%" stopColor="#111827" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="obsFold1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#475569" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#0f172a" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#334155" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="obsFold2" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.28" />
              <stop offset="55%" stopColor="#1e293b" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <rect width="390" height="844" fill="url(#obsBase)" />
          <path d="M-40 160 C120 40, 260 320, 440 180 L440 520 C240 620, 110 380, -40 490 Z" fill="url(#obsFold1)" />
          <path d="M-60 440 C90 290, 260 540, 450 380 L450 860 L-60 860 Z" fill="url(#obsFold2)" />
          <path d="M-20 610 C120 520, 280 710, 420 590" fill="none" stroke="rgba(226,232,240,0.18)" strokeWidth="2.5" />
        </svg>
        {darkOverlay && <div className="absolute inset-0 bg-black/22" />}
      </div>
    );
  }

  if (wallpaper === 'aurora-mist') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
        <svg viewBox="0 0 390 844" className="w-full h-full" style={bgStyle} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="aurBase" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0c1c23" />
              <stop offset="46%" stopColor="#1e444f" />
              <stop offset="100%" stopColor="#4f7b82" />
            </linearGradient>
            <radialGradient id="aurGlow1" cx="76%" cy="28%" r="48%">
              <stop offset="0%" stopColor="#b7e2df" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#1e444f" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="aurFold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a7d7d4" stopOpacity="0.34" />
              <stop offset="50%" stopColor="#15323b" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#0a161c" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <rect width="390" height="844" fill="url(#aurBase)" />
          <rect width="390" height="844" fill="url(#aurGlow1)" />
          <path d="M-30 220 C120 120, 240 420, 430 260 L430 860 L-30 860 Z" fill="url(#aurFold)" />
          <path d="M-40 530 C130 410, 250 640, 430 480 L430 860 L-40 860 Z" fill="rgba(16,40,48,0.68)" />
        </svg>
        {darkOverlay && <div className="absolute inset-0 bg-black/22" />}
      </div>
    );
  }

  // Default home: Bronze Silk
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      <svg viewBox="0 0 390 844" className="w-full h-full" style={bgStyle} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="copperBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#20110b" />
            <stop offset="32%" stopColor="#5a2f1d" />
            <stop offset="68%" stopColor="#b0734f" />
            <stop offset="100%" stopColor="#3c1e12" />
          </linearGradient>
          <linearGradient id="silkBand1" x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor="#e3b18a" stopOpacity="0.92" />
            <stop offset="38%" stopColor="#a76440" stopOpacity="0.95" />
            <stop offset="78%" stopColor="#4f2717" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#1e0f0a" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="silkBand2" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ecc29f" stopOpacity="0.82" />
            <stop offset="44%" stopColor="#935132" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#2d150c" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="silkHighlight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff0e3" stopOpacity="0.58" />
            <stop offset="50%" stopColor="#d99a6c" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#3b1d11" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="390" height="844" fill="url(#copperBg)" />
        <path d="M-30 -20 L310 -20 C240 160, 120 260, -30 390 Z" fill="url(#silkBand1)" />
        <path d="M-40 310 C90 120, 260 220, 430 60 L430 560 C270 670, 90 520, -40 690 Z" fill="url(#silkBand2)" />
        <path d="M-20 355 C110 210, 260 320, 420 140 L420 210 C270 375, 110 270, -20 420 Z" fill="url(#silkHighlight)" />
        <path d="M-30 590 C120 450, 250 700, 420 530 L420 864 L-30 864 Z" fill="#26120a" opacity="0.72" />
        <path d="M30 864 C160 660, 290 610, 420 710 L420 864 Z" fill="#8c5337" opacity="0.45" />
      </svg>
      {darkOverlay && <div className="absolute inset-0 bg-black/26" />}
    </div>
  );
};

const AlpinePeakGeometry: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="snowSun" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="48%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#93c5fd" />
      </linearGradient>
      <linearGradient id="snowLeft" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e0f2fe" />
        <stop offset="60%" stopColor="#93c5fd" />
        <stop offset="100%" stopColor="#3b82f6" />
      </linearGradient>
      <linearGradient id="rockShade" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="45%" stopColor="#1e293b" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
    </defs>
    {/* Crisp main alpine peak slicing dramatically across lower third of the giant clock */}
    <path
      d="M-36 855 L58 510 L118 398 L195 218 L254 328 L294 374 L356 462 L428 576 L428 855 Z"
      fill="url(#rockShade)"
    />
    {/* Secondary sunlit right shoulder peak */}
    <path
      d="M254 328 L286 382 L272 414 L322 468 L308 510 L398 588 L428 632 L428 855 L234 855 Z"
      fill="#1e293b"
    />
    {/* Bright sunlit snow face (right half of summit) */}
    <path
      d="M195 218 L234 304 L212 342 L262 396 L244 452 L318 524 L428 612 L428 855 L192 855 L182 528 L206 392 L188 308 Z"
      fill="url(#snowSun)"
      opacity="0.98"
    />
    {/* Crisp icy blue shadow ridge on left face */}
    <path
      d="M195 218 L154 326 L176 346 L140 412 L118 398 L90 482 L136 446 L162 478 L184 378 Z"
      fill="url(#snowLeft)"
      opacity="0.92"
    />
    {/* Lower rocky crags */}
    <path
      d="M-36 855 L86 568 L178 626 L278 526 L428 666 L428 855 Z"
      fill="#0f172a"
      opacity="0.78"
    />
    <path
      d="M-36 855 L112 692 L212 742 L318 650 L428 762 L428 855 Z"
      fill="#020617"
      opacity="0.7"
    />
  </g>
);

const SailboatGeometry: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="sailLit" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="52%" stopColor="#bae6fd" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
    </defs>
    {/* Tall crisp sail slicing right in front of the giant glass clock */}
    <path d="M188 202 L188 498 L112 498 Q138 352 188 202 Z" fill="url(#sailLit)" opacity="0.96" />
    <path d="M198 258 L198 494 L264 494 Q244 374 198 258 Z" fill="#e0f2fe" opacity="0.82" />
    {/* Hull */}
    <path d="M104 508 L276 508 L248 542 L130 542 Z" fill="#0f172a" />
    <line x1="192" y1="194" x2="192" y2="514" stroke="#f8fafc" strokeWidth="2.8" opacity="0.9" />
    {/* Wake foam */}
    <path d="M84 556 Q192 536 306 560" fill="none" stroke="#e0f2fe" strokeWidth="2.5" opacity="0.58" />
  </g>
);

/**
 * Foreground 3D Depth Mask Layer that renders IN FRONT of the giant Lock Screen clock!
 * Responds to pointer parallax for a genuine 3D layered feel matching all 3 reference videos.
 */
export const DepthForegroundOverlay: React.FC<{
  wallpaper: WallpaperId;
  parallaxX?: number;
  parallaxY?: number;
}> = ({ wallpaper, parallaxX = 0, parallaxY = 0 }) => {
  const fgStyle: React.CSSProperties = {
    transform: `scale(1.04) translate(${parallaxX * 1.1}px, ${parallaxY * 1.0}px)`,
    transition: parallaxX === 0 && parallaxY === 0 ? 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
  };

  if (wallpaper === 'alpine-peak') {
    return (
      <svg
        viewBox="0 0 390 844"
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-10"
        style={fgStyle}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <AlpinePeakGeometry />
      </svg>
    );
  }

  if (wallpaper === 'ocean-sail') {
    return (
      <svg
        viewBox="0 0 390 844"
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-10"
        style={fgStyle}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <SailboatGeometry />
      </svg>
    );
  }

  if (wallpaper === 'sunset-lantern') {
    return (
      <svg
        viewBox="0 0 390 844"
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-10"
        style={fgStyle}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="dressShade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="55%" stopColor="#3b82f6" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#172554" />
          </linearGradient>
        </defs>
        <ellipse cx="212" cy="276" rx="28" ry="33" fill="#fde047" opacity="0.22" />
        <path d="M180 412 L202 310" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" opacity="0.88" />
        <path d="M214 412 L222 312" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" opacity="0.88" />
        <ellipse cx="195" cy="400" rx="19" ry="21" fill="#172033" />
        <path d="M168 424 Q195 410 224 424 L256 648 Q195 668 134 648 Z" fill="url(#dressShade)" />
      </svg>
    );
  }

  return null;
};
