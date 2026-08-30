import React from 'react';
import { motion } from 'motion/react';
import { Radio, AlertOctagon, Target, Crosshair, ArrowRight } from 'lucide-react';
import { MissionConfig } from '../types';
import { soundEngine } from '../services/soundEngine';

interface MissionBriefingScreenProps {
  mission: MissionConfig;
  onDeploy: () => void;
}

export const MissionBriefingScreen: React.FC<MissionBriefingScreenProps> = ({
  mission,
  onDeploy,
}) => {
  const handleDeploy = () => {
    soundEngine.playUIClick();
    soundEngine.playTargetLock();
    onDeploy();
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 z-20 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl bg-slate-900/90 border border-red-500/30 p-8 md:p-10 rounded-xl cyber-panel-lg shadow-[0_0_50px_rgba(239,68,68,0.15)] backdrop-blur-md"
      >
        {/* Transmission Header */}
        <div className="flex items-center justify-between border-b border-red-500/20 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-red-500/10 text-red-400">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="font-tech text-xs text-red-400 tracking-widest uppercase">
                PRIORITY TRANSMISSION // HIGH THREAT
              </div>
              <h2 className="font-orbitron font-bold text-lg text-slate-100">
                {mission.codename}
              </h2>
            </div>
          </div>

          <div className="px-3 py-1 bg-red-500/20 border border-red-500/40 rounded font-tech text-xs text-red-300">
            SECTOR 0{mission.id}
          </div>
        </div>

        {/* Mission Name & Description */}
        <div className="mb-6">
          <h1 className="font-orbitron font-black text-2xl md:text-3xl text-slate-100 mb-2">
            {mission.name}
          </h1>
          <p className="font-rajdhani text-sm md:text-base text-slate-300 font-medium">
            {mission.description}
          </p>
        </div>

        {/* Tactical Objectives / Briefing Bullet Points */}
        <div className="space-y-3 mb-8 bg-slate-950/70 p-5 rounded-lg border border-slate-800">
          <div className="font-tech text-xs text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Target className="w-4 h-4 text-cyan-400" />
            <span>TACTICAL DIRECTIVES:</span>
          </div>

          {mission.briefing.map((item, index) => (
            <div key={index} className="flex items-start gap-3 font-rajdhani text-sm md:text-base text-slate-200">
              <span className="text-cyan-400 font-tech font-bold">0{index + 1}.</span>
              <span>{item}</span>
            </div>
          ))}
        </div>

        {/* Call to Action Statement */}
        <div className="text-center mb-8">
          <div className="font-tech text-xs text-red-400 tracking-widest uppercase mb-1">
            MANUAL GESTURE INTERFACE ACTIVE
          </div>
          <div className="font-orbitron font-bold text-xl md:text-2xl text-slate-100">
            YOU ARE THE DEFENSE SYSTEM.
          </div>
        </div>

        {/* Deploy Button */}
        <button
          id="btn-deploy-mission"
          onClick={handleDeploy}
          className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-orbitron font-bold text-sm tracking-widest uppercase cyber-panel transition-all duration-300 shadow-[0_0_30px_rgba(239,68,68,0.5)] flex items-center justify-center gap-3 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
        >
          <Crosshair className="w-5 h-5" />
          <span>DEPLOY INTO BATTLE</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    </div>
  );
};
