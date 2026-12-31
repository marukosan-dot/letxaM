export type PhoneScreen = 'lock' | 'home' | 'library';
export type ShadePanel = 'none' | 'notifications' | 'control';
export type StudioTab = 'control' | 'appearance' | 'layers';
export type IconStyle = 'glass' | 'dark-glass' | 'color';
export type TileShape = 'circle' | 'squircle' | 'pill';
export type ControlCenterLayout = 'folders' | 'wide';
export type MusicDockMode = 'expanded' | 'bar' | 'hidden';
export type WallpaperId =
  | 'bronze-silk'
  | 'alpine-peak'
  | 'ocean-sail'
  | 'sunset-lantern'
  | 'obsidian-wave'
  | 'aurora-mist'
  | 'custom';

export type LockClockStyle = 'tall-solid' | 'tall-glass' | 'tall-outline' | 'bold';
export type FaceIdIcon = 'lock' | 'smile' | 'cool' | 'cat' | 'heart' | 'wave';
export type CapsuleContent = 'music' | 'battery' | 'weather' | 'notifications';

export interface LockScreenConfig {
  wallpaper: WallpaperId | 'match-home';
  clockStyle: LockClockStyle;
  clockColor: string;
  clockScale: number; // 0.8 to 1.25
  clockOpacity: number; // 0.35 to 1
  parallax3D: boolean;
  faceIdIcon: FaceIdIcon;
  capsuleContent: CapsuleContent;
  showWeatherWidget: boolean;
  showBatteryWidget: boolean;
  showStepsWidget: boolean;
  showFingerprintRing: boolean;
  aodPreview: boolean;
}

export type ControlTileId =
  | 'mobileData'
  | 'wifi'
  | 'bluetooth'
  | 'airplane'
  | 'hotspot'
  | 'location'
  | 'nfc'
  | 'dnd'
  | 'flashlight'
  | 'rotation'
  | 'batterySaver'
  | 'darkMode';

export interface ControlTileConfig {
  id: ControlTileId;
  label: string;
  activeLabel: string;
  inactiveLabel: string;
  shizukuCommandOn: string;
  shizukuCommandOff: string;
  requiresPrivilege: boolean;
  size: '1x1' | '2x1';
  visible: boolean;
  order: number;
}

export interface ShizukuLogEntry {
  id: string;
  timestamp: string;
  tileId: ControlTileId;
  label: string;
  command: string;
  mode: 'shizuku' | 'settings-fallback';
  result: string;
}

export interface AppItem {
  id: string;
  name: string;
  category: 'Sugerencias' | 'Juegos' | 'Audio' | 'Video' | 'Fotos' | 'Sociales' | 'Sistema';
  iconKey: string;
  accent: string;
  inDock?: boolean;
  badgeCount?: number;
}

export interface FolderItem {
  id: string;
  name: string;
  appIds: string[];
}

export interface NotificationItem {
  id: string;
  app: string;
  title: string;
  body: string;
  time: string;
  category: 'mensajes' | 'sistema' | 'musica';
  read: boolean;
  canReply?: boolean;
  replies?: string[];
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  coverFrom: string;
  coverTo: string;
  chordHz: number[];
}

export interface HomeBannerConfig {
  id: string;
  type: 'weather' | 'clock' | 'calendar' | 'battery' | 'memories' | 'custom-svg';
  title: string;
  enabled: boolean;
  span: '1x1' | '2x1';
}

export interface GlassAppearance {
  theme: 'light' | 'dark';
  wallpaper: WallpaperId;
  customWallpaperUrl: string | null;
  iconStyle: IconStyle;
  tileShape: TileShape;
  glassBlur: number; // 4 to 28 px
  glassOpacity: number; // 12 to 68 %
  accentColor: string;
  depthEffect: boolean;
  showSearchBar: boolean;
  showBannerStrip: boolean;
  showClockSeconds: boolean;
  shizukuEnabled: boolean;
  shizukuPermissionGranted: boolean;
  dockMusicAtBottomBar: boolean;
  controlLayout: ControlCenterLayout;
}

export interface SvgLayerItem {
  id: string;
  name: string;
  visible: boolean;
  kind: 'background' | 'orb' | 'ribbon' | 'badge' | 'text';
  fill: string;
  opacity: number;
  text?: string;
  subtitle?: string;
  yOffset?: number;
}

export interface SvgTemplate {
  id: string;
  name: string;
  viewBox: string;
  layers: SvgLayerItem[];
}

export interface LauncherState {
  onboardingDone: boolean;
  isDefaultLauncher: boolean;
  screen: PhoneScreen;
  activePanel: ShadePanel;
  controlEditMode: boolean;
  brightness: number; // 25 to 100
  volume: number; // 0 to 100
  toggles: Record<ControlTileId, boolean>;
  tiles: ControlTileConfig[];
  shizukuLogs: ShizukuLogEntry[];
  settingsRedirectNotice: {
    tileLabel: string;
    reason: string;
  } | null;
  notifications: NotificationItem[];
  notificationFilter: 'todas' | 'mensajes' | 'sistema';
  banners: HomeBannerConfig[];
  searchQuery: string;
  openFolderId: string | null;
  activeAppNotice: string | null;
  music: {
    trackIndex: number;
    playing: boolean;
    progressSec: number;
    dockMode: MusicDockMode;
  };
  appearance: GlassAppearance;
  lockConfig: LockScreenConfig;
  svgLayers: SvgLayerItem[];
  svgTemplateId: string;
  svgBannerApplied: boolean;
}
