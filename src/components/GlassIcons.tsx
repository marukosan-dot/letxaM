import React from 'react';
import {
  Bluetooth,
  Calendar,
  Camera,
  Clock,
  Cloud,
  Compass,
  FileText,
  Flashlight,
  Folder,
  Gamepad2,
  Globe,
  Image as ImageIcon,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Music,
  Navigation,
  Phone,
  Play,
  RotateCw,
  Settings,
  Signal,
  SmartphoneNfc,
  Store,
  Sun,
  UserRound,
  BatteryCharging,
  BellOff,
  Plane,
  Wifi,
  Radio,
} from 'lucide-react';
import { ControlTileId, IconStyle, TileShape } from '../lib/launcherTypes';

export function getShapeRadiusClass(shape: TileShape): string {
  if (shape === 'circle') return 'rounded-full';
  if (shape === 'pill') return 'rounded-[22px]';
  return 'rounded-[18px]';
}

export function renderAppGlyph(iconKey: string, className = 'w-6 h-6'): React.ReactNode {
  switch (iconKey) {
    case 'clock':
      return <Clock className={className} strokeWidth={1.7} />;
    case 'calendar':
      return (
        <div className="flex flex-col items-center justify-center leading-none">
          <span className="text-[7px] font-semibold tracking-tight opacity-85">MIÉ</span>
          <span className="text-[17px] font-bold tabular-nums -mt-0.5">30</span>
        </div>
      );
    case 'settings':
      return <Settings className={className} strokeWidth={1.7} />;
    case 'contacts':
      return <UserRound className={className} strokeWidth={1.7} />;
    case 'store':
      return <Store className={className} strokeWidth={1.7} />;
    case 'globe':
      return <Globe className={className} strokeWidth={1.7} />;
    case 'camera':
      return <Camera className={className} strokeWidth={1.7} />;
    case 'image':
      return <ImageIcon className={className} strokeWidth={1.7} />;
    case 'music':
      return <Music className={className} strokeWidth={1.7} />;
    case 'map':
      return <MapPin className={className} strokeWidth={1.7} />;
    case 'play':
      return <Play className={className} strokeWidth={1.8} fill="currentColor" />;
    case 'gamepad':
      return <Gamepad2 className={className} strokeWidth={1.7} />;
    case 'mail':
      return <Mail className={className} strokeWidth={1.7} />;
    case 'cloud':
      return <Cloud className={className} strokeWidth={1.7} />;
    case 'compass':
      return <Compass className={className} strokeWidth={1.7} />;
    case 'notes':
      return <FileText className={className} strokeWidth={1.7} />;
    case 'phone':
      return <Phone className={className} strokeWidth={1.7} />;
    case 'message':
      return <MessageCircle className={className} strokeWidth={1.7} />;
    case 'layers':
      return <Layers className={className} strokeWidth={1.7} />;
    case 'folder':
      return <Folder className={className} strokeWidth={1.7} />;
    default:
      return <Calendar className={className} strokeWidth={1.7} />;
  }
}

export function renderControlIcon(tileId: ControlTileId, className = 'w-5 h-5'): React.ReactNode {
  switch (tileId) {
    case 'mobileData':
      return <Signal className={className} strokeWidth={2} />;
    case 'wifi':
      return <Wifi className={className} strokeWidth={2} />;
    case 'bluetooth':
      return <Bluetooth className={className} strokeWidth={2} />;
    case 'airplane':
      return <Plane className={className} strokeWidth={2} />;
    case 'hotspot':
      return <Radio className={className} strokeWidth={2} />;
    case 'location':
      return <Navigation className={className} strokeWidth={2} />;
    case 'nfc':
      return <SmartphoneNfc className={className} strokeWidth={2} />;
    case 'dnd':
      return <BellOff className={className} strokeWidth={2} />;
    case 'flashlight':
      return <Flashlight className={className} strokeWidth={2} />;
    case 'rotation':
      return <RotateCw className={className} strokeWidth={2} />;
    case 'batterySaver':
      return <BatteryCharging className={className} strokeWidth={2} />;
    case 'darkMode':
      return <Moon className={className} strokeWidth={2} />;
    default:
      return <Sun className={className} strokeWidth={2} />;
  }
}

interface GlassAppIconProps {
  iconKey: string;
  accent: string;
  iconStyle: IconStyle;
  shape: TileShape;
  blurPx: number;
  size?: 'sm' | 'md' | 'lg';
}

export const GlassAppIcon: React.FC<GlassAppIconProps> = ({
  iconKey,
  accent,
  iconStyle,
  shape,
  blurPx,
  size = 'md',
}) => {
  const sizeClass =
    size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-14 h-14' : 'w-[54px] h-[54px]';
  const glyphSize =
    size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-7 h-7' : 'w-[26px] h-[26px]';
  const radius = size === 'sm' ? 'rounded-[6px]' : getShapeRadiusClass(shape);

  if (iconStyle === 'color') {
    return (
      <div
        className={`${sizeClass} ${radius} flex items-center justify-center text-white shadow-md transition-transform duration-150`}
        style={{
          background: `linear-gradient(145deg, ${accent}, color-mix(in srgb, ${accent} 70%, #0f172a))`,
          boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.42), 0 8px 18px rgba(0,0,0,0.2)',
        }}
      >
        {renderAppGlyph(iconKey, glyphSize)}
      </div>
    );
  }

  if (iconStyle === 'dark-glass') {
    return (
      <div
        className={`${sizeClass} ${radius} flex items-center justify-center text-white/95 transition-transform duration-150`}
        style={{
          background:
            'linear-gradient(145deg, rgba(28,30,38,0.68), rgba(12,14,20,0.52))',
          backdropFilter: `blur(${blurPx}px) saturate(145%)`,
          WebkitBackdropFilter: `blur(${blurPx}px) saturate(145%)`,
          border: '1px solid rgba(255,255,255,0.22)',
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -1px 2px rgba(0,0,0,0.35), 0 8px 18px rgba(0,0,0,0.26)',
        }}
      >
        {renderAppGlyph(iconKey, glyphSize)}
      </div>
    );
  }

  // Translucent liquid-crystal monochrome style matching the video (0:17–0:19)
  return (
    <div
      className={`${sizeClass} ${radius} flex items-center justify-center text-white transition-transform duration-150`}
      style={{
        background:
          'linear-gradient(145deg, rgba(255,255,255,0.36), rgba(255,255,255,0.14))',
        backdropFilter: `blur(${blurPx}px) saturate(160%)`,
        WebkitBackdropFilter: `blur(${blurPx}px) saturate(160%)`,
        border: '1px solid rgba(255,255,255,0.42)',
        boxShadow:
          'inset 0 1px 1px rgba(255,255,255,0.65), inset 0 -2px 5px rgba(0,0,0,0.12), 0 8px 20px rgba(0,0,0,0.18)',
      }}
    >
      {renderAppGlyph(iconKey, glyphSize)}
    </div>
  );
};
