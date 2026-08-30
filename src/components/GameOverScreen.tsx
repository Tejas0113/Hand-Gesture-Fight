import React from 'react';
import { motion } from 'motion/react';
import { AlertOctagon, RotateCcw, Compass, Skull, Trophy, Flame, Clock } from 'lucide-react';
import { GameStats, MissionConfig } from '../types';
import { soundEngine } from '../services/soundEngine';

interface GameOverScreenProps {
  mission: MissionConfig;
  stats: GameStats;
  onRetry: () => void;
  onReturnToCommand: () => void;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({
  mission,
  stats,
  onRetry,
  onReturnToCommand,
}) => {
  const minutes = Math.floor(stats.survivalTime / 60);
  const seconds = Math.floor(stats.survivalTime % 60);
  const timeFormatted = `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 z-20 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-xl bg-slate-900/95 border border-red-500/60 p-8 md:p-10 rounded-xl cyber-panel-lg shadow-[0_0_60px_rgba(239,68,68,0.3)] backdrop-blur-md text-center"
      >
        {/* Header Icon */}
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/40 flex items-center justify-center mx-auto mb-4 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)]">
          <AlertOctagon className="w-8 h-8 animate-pulse" />
        </div>

        <div className="font-tech text-xs text-red-400 tracking-widest uppercase mb-1">
          HULL INTEGRITY COMPROMISED
        </div>

        <h1 className="font-orbitron font-black text-3xl md:text-4xl text-slate-100 mb-2">
          SYSTEM FAILURE
        </h1>

        <p className="font-rajdhani text-slate-400 text-sm md:text-base mb-6">
          Defense perimeter breached in <strong className="text-slate-200">{mission.name}</strong>. Sector overrun by hostile alien forces.
        </p>

        {/* Stats Matrix */}
        <div className="grid grid-cols-2 gap-3 mb-8 text-left">
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-tech mb-0.5">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>FINAL SCORE</span>
            </div>
            <div className="font-orbitron font-bold text-lg text-slate-100">
              {stats.score.toLocaleString()}
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-tech mb-0.5">
              <Skull className="w-3.5 h-3.5 text-red-400" />
              <span>HOSTILES PURGED</span>
            </div>
            <div className="font-orbitron font-bold text-lg text-slate-100">
              {stats.aliensDestroyed}
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-tech mb-0.5">
              <Flame className="w-3.5 h-3.5 text-pink-400" />
              <span>BEST COMBO</span>
            </div>
            <div className="font-orbitron font-bold text-lg text-slate-100">
              ×{stats.maxCombo}
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-tech mb-0.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>SURVIVAL TIME</span>
            </div>
            <div className="font-orbitron font-bold text-lg text-slate-100">
              {timeFormatted}
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => {
              soundEngine.playUIClick();
              onRetry();
            }}
            className="flex-1 py-4 bg-red-600 hover:bg-red-500 text-white font-orbitron font-bold text-xs tracking-wider uppercase cyber-panel transition-all shadow-[0_0_25px_rgba(239,68,68,0.5)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>RETRY DEFENSE MISSION</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playUIClick();
              onReturnToCommand();
            }}
            className="py-4 px-6 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-rajdhani font-bold text-xs tracking-wider uppercase cyber-panel transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-slate-400" />
            <span>COMMAND CENTER</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
