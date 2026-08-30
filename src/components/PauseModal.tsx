import React from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, Compass, BookOpen, Settings } from 'lucide-react';
import { soundEngine } from '../services/soundEngine';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenHowToPlay: () => void;
  onOpenSettings: () => void;
  onExitToMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onOpenHowToPlay,
  onOpenSettings,
  onExitToMenu,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-sm bg-slate-900/95 border border-cyan-500/40 p-8 rounded-xl cyber-panel-lg shadow-[0_0_50px_rgba(6,182,212,0.2)] text-center"
      >
        <div className="font-tech text-xs text-cyan-400 tracking-widest uppercase mb-1">
          TACTICAL INTERMISSION
        </div>

        <h2 className="font-orbitron font-bold text-2xl text-slate-100 mb-6">
          MISSION PAUSED
        </h2>

        <div className="space-y-3">
          <button
            onClick={() => {
              soundEngine.playUIClick();
              onResume();
            }}
            className="w-full py-3.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs tracking-wider uppercase cyber-panel transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span>RESUME COMBAT</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playUIClick();
              onOpenHowToPlay();
            }}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-rajdhani font-bold text-xs tracking-wider uppercase cyber-panel transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>GESTURE GUIDE</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playUIClick();
              onOpenSettings();
            }}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-rajdhani font-bold text-xs tracking-wider uppercase cyber-panel transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Settings className="w-4 h-4 text-slate-400" />
            <span>SETTINGS</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playUIClick();
              onRestart();
            }}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-rajdhani font-bold text-xs tracking-wider uppercase cyber-panel transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-amber-400" />
            <span>RESTART SECTOR</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playUIClick();
              onExitToMenu();
            }}
            className="w-full py-3 bg-red-950/40 hover:bg-red-900/50 border border-red-800/60 text-red-300 font-rajdhani font-bold text-xs tracking-wider uppercase cyber-panel transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
          >
            <Compass className="w-4 h-4 text-red-400" />
            <span>EXIT TO COMMAND</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
