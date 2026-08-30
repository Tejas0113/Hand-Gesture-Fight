import React from 'react';
import { motion } from 'motion/react';
import { Trophy, RotateCcw, ArrowRight, Compass, Target, Zap, Shield, Flame, Clock } from 'lucide-react';
import { GameStats, MissionConfig } from '../types';
import { soundEngine } from '../services/soundEngine';

interface MissionCompleteScreenProps {
  mission: MissionConfig;
  stats: GameStats;
  hasNextMission: boolean;
  onNextMission: () => void;
  onReplay: () => void;
  onReturnToCommand: () => void;
}

export const MissionCompleteScreen: React.FC<MissionCompleteScreenProps> = ({
  mission,
  stats,
  hasNextMission,
  onNextMission,
  onReplay,
  onReturnToCommand,
}) => {
  const accuracy = stats.totalShots > 0 
    ? Math.min(100, Math.round((stats.aliensDestroyed / stats.totalShots) * 100)) 
    : 100;

  const minutes = Math.floor(stats.survivalTime / 60);
  const seconds = Math.floor(stats.survivalTime % 60);
  const timeFormatted = `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  // Tactical Rank (S, A, B, C)
  let rank = 'B';
  if (stats.score > mission.targetScore * 1.3 && accuracy > 70) rank = 'S';
  else if (stats.score > mission.targetScore) rank = 'A';

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 z-20 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl bg-slate-900/95 border border-cyan-500/50 p-8 md:p-10 rounded-xl cyber-panel-lg shadow-[0_0_60px_rgba(6,182,212,0.25)] backdrop-blur-md"
      >
        {/* Header Badge */}
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-4 mb-6">
          <div>
            <div className="font-tech text-xs text-cyan-400 tracking-widest uppercase">
              SECTOR SECURED // VICTORY
            </div>
            <h1 className="font-orbitron font-black text-2xl md:text-3xl text-slate-100">
              MISSION COMPLETE
            </h1>
          </div>

          {/* Tactical Rank Stamp */}
          <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-cyan-500/20 to-pink-500/20 border border-cyan-400 flex items-center justify-center font-orbitron font-black text-3xl text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.4)]">
            {rank}
          </div>
        </div>

        {/* Scoreboard Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-tech mb-1">
              <Trophy className="w-3.5 h-3.5 text-cyan-400" />
              <span>FINAL SCORE</span>
            </div>
            <div className="font-orbitron font-bold text-lg text-slate-100">
              {stats.score.toLocaleString()}
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-tech mb-1">
              <Target className="w-3.5 h-3.5 text-red-400" />
              <span>HOSTILES PURGED</span>
            </div>
            <div className="font-orbitron font-bold text-lg text-slate-100">
              {stats.aliensDestroyed}
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-tech mb-1">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>ACCURACY</span>
            </div>
            <div className="font-orbitron font-bold text-lg text-slate-100">
              {accuracy}%
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-tech mb-1">
              <Flame className="w-3.5 h-3.5 text-pink-400" />
              <span>MAX COMBO</span>
            </div>
            <div className="font-orbitron font-bold text-lg text-slate-100">
              ×{stats.maxCombo}
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-tech mb-1">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              <span>SURVIVAL TIME</span>
            </div>
            <div className="font-orbitron font-bold text-lg text-slate-100">
              {timeFormatted}
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5 text-slate-400 text-xs font-tech mb-1">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>GESTURES USED</span>
            </div>
            <div className="font-orbitron font-bold text-lg text-slate-100">
              {stats.gesturesUsed}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          {hasNextMission && (
            <button
              onClick={() => {
                soundEngine.playUIClick();
                onNextMission();
              }}
              className="flex-1 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs tracking-wider uppercase cyber-panel transition-all shadow-[0_0_25px_rgba(6,182,212,0.4)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>NEXT MISSION</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => {
              soundEngine.playUIClick();
              onReplay();
            }}
            className="py-4 px-6 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-rajdhani font-bold text-xs tracking-wider uppercase cyber-panel transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            <span>REPLAY SECTOR</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playUIClick();
              onReturnToCommand();
            }}
            className="py-4 px-6 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-rajdhani font-bold text-xs tracking-wider uppercase cyber-panel transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-violet-400" />
            <span>COMMAND CENTER</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
