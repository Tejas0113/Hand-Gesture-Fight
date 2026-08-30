import React from 'react';
import { motion } from 'motion/react';
import { Play, Dumbbell, BookOpen, Settings, Trophy, Shield, Crosshair, ChevronRight, ArrowLeft } from 'lucide-react';
import { MissionConfig } from '../types';
import { MISSIONS } from '../data/missions';
import { soundEngine } from '../services/soundEngine';

interface CommandCenterScreenProps {
  onSelectMission: (mission: MissionConfig) => void;
  onOpenTraining: () => void;
  onOpenHowToPlay: () => void;
  onOpenSettings: () => void;
  onBackToLanding: () => void;
  highScore: number;
}

export const CommandCenterScreen: React.FC<CommandCenterScreenProps> = ({
  onSelectMission,
  onOpenTraining,
  onOpenHowToPlay,
  onOpenSettings,
  onBackToLanding,
  highScore,
}) => {
  return (
    <div className="relative w-full h-full flex flex-col justify-between p-6 md:p-10 z-20 overflow-y-auto">
      {/* Top Bar */}
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between">
        <button
          onClick={() => {
            soundEngine.playUIClick();
            onBackToLanding();
          }}
          className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 font-tech text-xs tracking-wider uppercase transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>RETURN TO TITLE</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg flex items-center gap-2 font-tech text-xs">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">SECTOR HIGH SCORE:</span>
            <span className="font-orbitron font-bold text-amber-400">{highScore.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Main Grid Hub */}
      <div className="w-full max-w-6xl mx-auto my-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Mission Select List */}
        <div className="lg:col-span-2 space-y-3">
          <div className="font-tech text-xs text-cyan-400 tracking-widest uppercase flex items-center gap-2 mb-1">
            <Crosshair className="w-4 h-4 text-cyan-400" />
            <span>TACTICAL CAMPAIGN THEATERS</span>
          </div>

          <div className="space-y-3">
            {MISSIONS.map((mission, idx) => (
              <motion.div
                key={mission.id}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.08 }}
                onClick={() => {
                  soundEngine.playUIClick();
                  onSelectMission(mission);
                }}
                className="group relative bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 hover:border-cyan-500/60 p-5 rounded-xl cyber-panel transition-all duration-200 cursor-pointer flex items-center justify-between backdrop-blur-md hover:shadow-[0_0_25px_rgba(6,182,212,0.15)]"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-cyan-950/80 border border-cyan-700/40 rounded text-[10px] font-tech text-cyan-300">
                      SECTOR 0{mission.id}
                    </span>
                    <span className="font-tech text-xs text-slate-400 uppercase tracking-wider">
                      {mission.codename}
                    </span>
                  </div>

                  <h3 className="font-orbitron font-bold text-base md:text-lg text-slate-100 group-hover:text-cyan-300 transition-colors">
                    {mission.name}
                  </h3>

                  <p className="font-rajdhani text-xs md:text-sm text-slate-400 mt-1 max-w-md line-clamp-1">
                    {mission.description}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-cyan-500/10 group-hover:bg-cyan-500 text-cyan-400 group-hover:text-slate-950 flex items-center justify-center transition-all">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Col: Tactical Sub-Systems & Operations */}
        <div className="space-y-4">
          <div className="font-tech text-xs text-cyan-400 tracking-widest uppercase mb-1">
            FACILITIES & PROTOCOLS
          </div>

          {/* Training Range */}
          <button
            onClick={() => {
              soundEngine.playUIClick();
              onOpenTraining();
            }}
            className="w-full p-5 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 rounded-xl cyber-panel transition-all duration-200 text-left flex items-center justify-between cursor-pointer group"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-cyan-500/10 text-cyan-400 group-hover:scale-110 transition-transform">
                <Dumbbell className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-orbitron font-bold text-sm text-slate-100">TRAINING SIMULATOR</h4>
                <p className="font-rajdhani text-xs text-slate-400">Practice gestures in live target range</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
          </button>

          {/* How To Play */}
          <button
            onClick={() => {
              soundEngine.playUIClick();
              onOpenHowToPlay();
            }}
            className="w-full p-5 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-violet-500/50 rounded-xl cyber-panel transition-all duration-200 text-left flex items-center justify-between cursor-pointer group"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-violet-500/10 text-violet-400 group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-orbitron font-bold text-sm text-slate-100">GESTURE ENCYCLOPEDIA</h4>
                <p className="font-rajdhani text-xs text-slate-400">Visual manual & combat mechanics</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-violet-400 transition-colors" />
          </button>

          {/* Settings */}
          <button
            onClick={() => {
              soundEngine.playUIClick();
              onOpenSettings();
            }}
            className="w-full p-5 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-600 rounded-xl cyber-panel transition-all duration-200 text-left flex items-center justify-between cursor-pointer group"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-slate-800 text-slate-300 group-hover:scale-110 transition-transform">
                <Settings className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-orbitron font-bold text-sm text-slate-100">SETTINGS & OPTICS</h4>
                <p className="font-rajdhani text-xs text-slate-400">Camera, sound, graphics & fallbacks</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-slate-200 transition-colors" />
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="text-center font-tech text-xs text-slate-400">
        HAND//FORCE DEFENSE COMMAND // SECURE LOCAL QUANTUM LINK
      </div>
    </div>
  );
};
