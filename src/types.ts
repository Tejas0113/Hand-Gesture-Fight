export type GameScreen = 
  | 'LANDING'
  | 'INITIALIZATION'
  | 'CALIBRATION'
  | 'TRAINING'
  | 'BRIEFING'
  | 'BATTLE'
  | 'MISSION_COMPLETE'
  | 'GAME_OVER'
  | 'COMMAND_CENTER'
  | 'HOW_TO_PLAY'
  | 'MISSIONS_LIST';

export type GestureType = 
  | 'NONE'
  | 'POINT'
  | 'PINCH'
  | 'OPEN_PALM'
  | 'FIST'
  | 'PALM_PUSH'
  | 'SWIPE_LEFT'
  | 'SWIPE_RIGHT'
  | 'TWO_HANDS_GATHER'
  | 'TWO_HANDS_SPREAD'
  | 'LIGHTNING_SWIPE';

export type WeaponType = 
  | 'REPULSOR'
  | 'PLASMA'
  | 'SHOCKWAVE'
  | 'LIGHTNING'
  | 'SHIELD';

export type EnemyType = 
  | 'SCOUT'
  | 'STRIKER'
  | 'TANK'
  | 'SWARM'
  | 'SHIELDED'
  | 'MOTHERSHIP';

export interface HandPoint {
  x: number; // 0..1 (screen normalized)
  y: number; // 0..1 (screen normalized)
  z: number; // depth
}

export interface DetectedHand {
  landmarks: HandPoint[];
  handedness: 'Left' | 'Right';
  isPinching: boolean;
  isOpenPalm: boolean;
  isFist: boolean;
  isPointing: boolean;
  palmPosition: HandPoint;
  indexTip: HandPoint;
  thumbTip: HandPoint;
  gesture: GestureType;
  confidence: number;
}

export interface HandTrackingState {
  hands: DetectedHand[];
  isTracking: boolean;
  primaryHand: DetectedHand | null;
  secondaryHand: DetectedHand | null;
  twoHandDistance: number;
  twoHandsGathered: boolean;
  twoHandsSpread: boolean;
  activeGesture: GestureType;
  aimPosition: { x: number; y: number }; // -1 to 1 normalized space
}

export interface TargetEntity {
  id: string;
  type: EnemyType;
  position: { x: number; y: number; z: number };
  screenPos: { x: number; y: number };
  health: number;
  maxHealth: number;
  shield: number;
  maxShield: number;
  distance: number;
  isLocked: boolean;
  hasWeakPoint: boolean;
  weakPointExposed: boolean;
}

export interface GameStats {
  score: number;
  combo: number;
  maxCombo: number;
  aliensDestroyed: number;
  precisionHits: number;
  totalShots: number;
  damageTaken: number;
  gesturesUsed: number;
  survivalTime: number; // in seconds
}

export interface PlayerState {
  health: number;
  maxHealth: number;
  shield: number;
  maxShield: number;
  energy: number;
  maxEnergy: number;
  currentWeapon: WeaponType;
  chargingWeapon: WeaponType | null;
  chargeProgress: number; // 0 to 1
  isUltimateReady: boolean;
  isUltimateActive: boolean;
  shieldActive: boolean;
  shieldPosition: { x: number; y: number };
}

export interface MissionConfig {
  id: number;
  name: string;
  codename: string;
  description: string;
  briefing: string[];
  enemyWaves: {
    scouts: number;
    strikers: number;
    tanks: number;
    swarms: number;
    shielded: number;
    hasBoss: boolean;
  }[];
  targetScore: number;
}

export interface GameSettings {
  cameraEnabled: boolean;
  mirrorCamera: boolean;
  soundEnabled: boolean;
  musicEnabled: boolean;
  graphicsQuality: 'LOW' | 'MEDIUM' | 'HIGH';
  handTrailEnabled: boolean;
  screenShake: boolean;
  reducedMotion: boolean;
  mouseDemoMode: boolean;
}
