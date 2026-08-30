import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Zap, Crosshair, Pause, Volume2, VolumeX, Eye, EyeOff, Sparkles, Target, AlertTriangle, Disc, Flame } from 'lucide-react';
import { GameSettings, GameStats, HandTrackingState, MissionConfig, PlayerState, TargetEntity, WeaponType } from '../types';
import { soundEngine } from '../services/soundEngine';

interface BattleHUDProps {
  mission: MissionConfig;
  playerState: PlayerState;
  gameStats: GameStats;
  handState: HandTrackingState | null;
  lockedTarget: TargetEntity | null;
  settings: GameSettings;
  activeMessage: { title: string; subtitle?: string; type?: string } | null;
  onPause: () => void;
  onToggleSound: () => void;
  onToggleCamera: () => void;
  onSelectWeapon: (weapon: WeaponType) => void;
}

const WEAPONS: { type: WeaponType; label: string; icon: string; key: string; cost: string }[] = [
  { type: 'REPULSOR', label: 'REPULSOR', icon: '⚡', key: '1', cost: '3%' },
  { type: 'PLASMA', label: 'PLASMA', icon: '💥', key: '2', cost: '30%' },
  { type: 'SHOCKWAVE', label: 'SHOCKWAVE', icon: '🌀', key: '3', cost: '25%' },
  { type: 'LIGHTNING', label: 'LIGHTNING', icon: '⚡', key: '4', cost: '35%' },
  { type: 'SHIELD', label: 'SHIELD', icon: '🛡️', key: '5', cost: 'HOLD' },
];

export const BattleHUD: React.FC<BattleHUDProps> = ({
  mission,
  playerState,
  gameStats,
  handState,
  lockedTarget,
  settings,
  activeMessage,
  onPause,
  onToggleSound,
  onToggleCamera,
  onSelectWeapon,
}) => {
  const isHandDetected = handState && handState.isTracking && handState.hands.length > 0;
  const primaryHand = handState?.primaryHand;

  // Calculate screen position for hand floating HUD label
  const handScreenX = primaryHand 
    ? (settings.mirrorCamera ? (1 - primaryHand.indexTip.x) : primaryHand.indexTip.x) * 100 
    : 50;
  const handScreenY = primaryHand ? primaryHand.indexTip.y * 100 : 50;

  // Determine hand status label
  let handActionLabel = 'SEARCHING';
  if (isHandDetected) {
    switch (handState?.activeGesture) {
      case 'PINCH':
        handActionLabel = 'PINCH // FIRING';
        break;
      case 'OPEN_PALM':
        handActionLabel = 'OPEN PALM // SHIELD';
        break;
      case 'FIST':
        handActionLabel = 'FIST // CHARGING';
        break;
      case 'PALM_PUSH':
        handActionLabel = 'PALM PUSH // SHOCKWAVE';
        break;
      case 'TWO_HANDS_GATHER':
        handActionLabel = `PLASMA CHARGE ${Math.round(playerState.chargeProgress * 100)}%`;
        break;
      case 'TWO_HANDS_SPREAD':
        handActionLabel = 'COSMIC BREAKER READY';
        break;
      case 'POINT':
        handActionLabel = 'POINTING // AIMING';
        break;
      default:
        handActionLabel = 'TRACKING STABLE';
    }
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-30 flex flex-col justify-between p-4 md:p-6 overflow-hidden">
      {/* 1. TOP STATUS BAR */}
      <div className="flex items-start justify-between w-full">
        {/* Mission Details Top Left */}
        <div className="flex flex-col bg-slate-950/80 border border-cyan-500/30 p-3 rounded-lg cyber-panel backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="font-tech text-xs text-cyan-400 font-bold tracking-widest">
              {mission.codename}
            </span>
            <span className="px-1.5 py-0.5 bg-cyan-950/80 text-[10px] text-cyan-300 font-tech rounded border border-cyan-700/50">
              SECTOR 0{mission.id}
            </span>
          </div>
          <div className="font-orbitron font-bold text-sm text-slate-100 mt-0.5">
            {mission.name}
          </div>
        </div>

        {/* Hand Status Indicator Top Center */}
        <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 px-3 py-1.5 rounded-full backdrop-blur-md">
          <div className={`w-2.5 h-2.5 rounded-full ${
            isHandDetected 
              ? 'bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse' 
              : 'bg-amber-400 animate-ping'
          }`} />
          <span className="font-tech text-xs tracking-wider text-slate-300 uppercase">
            {isHandDetected ? 'HAND TRACKING ● ONLINE' : 'SEARCHING FOR HAND...'}
          </span>
        </div>

        {/* Tactical Score, Combo & Quick Controls Top Right */}
        <div className="flex items-center gap-3">
          {/* Combo Multiplier */}
          {gameStats.combo > 1 && (
            <motion.div 
              key={gameStats.combo}
              initial={{ scale: 1.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500/20 to-pink-500/20 border border-amber-500/50 px-3 py-1 rounded cyber-panel font-orbitron font-black text-amber-400 text-sm shadow-[0_0_15px_rgba(245,158,11,0.3)]"
            >
              <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>COMBO ×{gameStats.combo < 10 ? `0${gameStats.combo}` : gameStats.combo}</span>
            </motion.div>
          )}

          {/* Score Counter */}
          <div className="bg-slate-950/80 border border-cyan-500/30 px-3 py-2 rounded-lg cyber-panel backdrop-blur-md text-right">
            <div className="font-tech text-[10px] text-cyan-400 tracking-widest uppercase">
              SCORE MATRIX
            </div>
            <div className="font-orbitron font-black text-base text-slate-100 tracking-wider">
              {gameStats.score.toLocaleString()}
            </div>
          </div>

          {/* Quick Header Controls (Pointer Events Enabled) */}
          <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-800 p-1 rounded-lg pointer-events-auto">
            <button
              onClick={onToggleSound}
              title="Toggle Audio"
              className="p-2 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 rounded transition-colors cursor-pointer"
            >
              {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-red-400" />}
            </button>
            <button
              onClick={onToggleCamera}
              title="Toggle Camera Mirror/Feed"
              className="p-2 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 rounded transition-colors cursor-pointer"
            >
              {settings.cameraEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-amber-400" />}
            </button>
            <button
              onClick={onPause}
              title="Pause Game (ESC)"
              className="p-2 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 rounded transition-colors cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC NOTIFICATION BANNERS */}
      <AnimatePresence>
        {activeMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="self-center my-auto pointer-events-none text-center"
          >
            <div className={`inline-block px-6 py-2 rounded-lg cyber-panel backdrop-blur-md border ${
              activeMessage.type === 'critical'
                ? 'bg-red-950/80 border-red-500 text-red-200 box-glow-red'
                : activeMessage.type === 'warning'
                ? 'bg-amber-950/80 border-amber-500 text-amber-200'
                : activeMessage.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
                : 'bg-cyan-950/80 border-cyan-500 text-cyan-200 box-glow-cyan'
            }`}>
              <div className="font-orbitron font-black text-lg md:text-2xl tracking-wider uppercase">
                {activeMessage.title}
              </div>
              {activeMessage.subtitle && (
                <div className="font-tech text-xs tracking-widest opacity-80 mt-0.5">
                  {activeMessage.subtitle}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. CONTEXTUAL HAND TRACKING HUD LABEL */}
      {isHandDetected && primaryHand && (
        <div
          style={{
            left: `${Math.min(88, Math.max(12, handScreenX))}%`,
            top: `${Math.min(88, Math.max(12, handScreenY))}%`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-75 flex flex-col items-center"
        >
          {/* Aim Reticle Crosshair */}
          <div className="relative w-12 h-12 flex items-center justify-center">
            <div className="absolute inset-0 border border-cyan-400/60 rounded-full animate-spin [animation-duration:8s]" />
            <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full shadow-[0_0_8px_#22d3ee]" />
          </div>

          {/* Contextual Gesture Pill */}
          <div className="mt-1 px-2.5 py-0.5 bg-slate-950/90 border border-cyan-500/60 rounded text-[11px] font-tech text-cyan-300 tracking-wider uppercase whitespace-nowrap shadow-[0_0_12px_rgba(6,182,212,0.4)]">
            {handActionLabel}
          </div>
        </div>
      )}

      {/* 4. TARGET LOCK HUD (When locked onto alien) */}
      {lockedTarget && (
        <div
          style={{
            left: `${(lockedTarget.screenPos.x + 1) * 50}%`,
            top: `${(-lockedTarget.screenPos.y + 1) * 50}%`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        >
          <div className="relative w-24 h-24 border-2 border-red-500/80 rounded-lg flex items-center justify-center box-glow-red animate-pulse">
            {/* Target Label Box */}
            <div className="absolute -top-7 left-0 bg-red-950/90 border border-red-500 px-2 py-0.5 rounded text-[10px] font-tech text-red-200 tracking-wider">
              HOSTILE // {lockedTarget.type}
            </div>

            {/* Target Distance & HP Bar */}
            <div className="absolute -bottom-6 left-0 right-0 bg-slate-950/90 border border-red-500/50 p-1 rounded">
              <div className="flex justify-between text-[9px] font-tech text-slate-300 mb-0.5">
                <span>HP</span>
                <span>{lockedTarget.distance}M</span>
              </div>
              <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                <div
                  style={{ width: `${(lockedTarget.health / lockedTarget.maxHealth) * 100}%` }}
                  className="h-full bg-red-500 transition-all duration-100"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. BOTTOM COMBAT DASHBOARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 items-end gap-4 w-full">
        {/* Bottom Left: ENERGY & ULTIMATE GAUGE */}
        <div className="bg-slate-950/85 border border-cyan-500/40 p-4 rounded-xl cyber-panel backdrop-blur-md max-w-xs">
          <div className="flex items-center justify-between font-tech text-xs mb-1.5">
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
              <Zap className="w-4 h-4" />
              <span>PLASMA ENERGY</span>
            </div>
            <span className="font-orbitron text-slate-100 font-bold">
              {Math.round(playerState.energy)}%
            </span>
          </div>

          {/* Energy Bar */}
          <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700 p-0.5">
            <div
              style={{ width: `${playerState.energy}%` }}
              className={`h-full rounded-full transition-all duration-150 ${
                playerState.energy >= 100
                  ? 'bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-500 shadow-[0_0_12px_#ec4899] animate-pulse'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-500'
              }`}
            />
          </div>

          {/* Ultimate Ready Indicator */}
          {playerState.energy >= 100 && (
            <div className="mt-2 text-center text-[10px] font-tech text-pink-400 font-bold tracking-widest animate-pulse flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>COSMIC BREAKER READY (SPREAD TWO HANDS)</span>
            </div>
          )}
        </div>

        {/* Bottom Center: WEAPONS WHEEL (Pointer Events Enabled) */}
        <div className="flex justify-center">
          <div className="flex items-center gap-1.5 bg-slate-950/90 border border-slate-700/80 p-1.5 rounded-xl cyber-panel backdrop-blur-md pointer-events-auto">
            {WEAPONS.map(w => {
              const isActive = playerState.currentWeapon === w.type;
              return (
                <button
                  key={w.type}
                  onClick={() => onSelectWeapon(w.type)}
                  className={`flex flex-col items-center px-3 py-2 rounded-lg transition-all cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/20 border border-cyan-400 text-cyan-300 box-glow-cyan scale-105'
                      : 'hover:bg-slate-800/80 text-slate-400 border border-transparent'
                  }`}
                >
                  <span className="text-base">{w.icon}</span>
                  <span className="font-orbitron text-[10px] font-bold mt-0.5 tracking-wider">
                    {w.label}
                  </span>
                  <span className="font-tech text-[9px] opacity-70">
                    [{w.key}] {w.cost}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Right: HULL & SHIELD OVERCHARGE */}
        <div className="bg-slate-950/85 border border-cyan-500/40 p-4 rounded-xl cyber-panel backdrop-blur-md max-w-xs ml-auto w-full">
          {/* Shield Status */}
          <div className="mb-2.5">
            <div className="flex items-center justify-between font-tech text-xs mb-1">
              <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
                <Shield className="w-3.5 h-3.5" />
                <span>KINETIC SHIELD</span>
              </div>
              <span className="font-orbitron text-slate-100 font-bold text-xs">
                {Math.round(playerState.shield)}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
              <div
                style={{ width: `${playerState.shield}%` }}
                className="h-full bg-cyan-400 transition-all duration-150"
              />
            </div>
          </div>

          {/* Hull Integrity */}
          <div>
            <div className="flex items-center justify-between font-tech text-xs mb-1">
              <div className="flex items-center gap-1.5 text-red-400 font-bold">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>HULL INTEGRITY</span>
              </div>
              <span className="font-orbitron text-slate-100 font-bold text-xs">
                {Math.round(playerState.health)}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
              <div
                style={{ width: `${playerState.health}%` }}
                className={`h-full transition-all duration-150 ${
                  playerState.health > 40 ? 'bg-emerald-400' : 'bg-red-500 animate-pulse'
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
