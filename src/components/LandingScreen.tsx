import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Crosshair, Shield, Zap, Sparkles, BookOpen, Compass } from 'lucide-react';
import { soundEngine } from '../services/soundEngine';

interface LandingScreenProps {
  onEnterBattle: () => void;
  onOpenHowToPlay: () => void;
  onOpenCommandCenter: () => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({
  onEnterBattle,
  onOpenHowToPlay,
  onOpenCommandCenter,
}) => {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    setMouseOffset({
      x: (clientX / innerWidth - 0.5) * 20,
      y: (clientY / innerHeight - 0.5) * 20,
    });
  };

  const handleStart = () => {
    soundEngine.init();
    soundEngine.playUIClick();
    onEnterBattle();
  };

  return (
    <div 
      onMouseMove={handleMouseMove}
      className="relative w-full h-full flex flex-col items-center justify-between p-6 md:p-12 z-20 overflow-hidden"
    >
      {/* Top Header Badge */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-6xl flex justify-between items-center"
      >
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_12px_#22d3ee]" />
          <span className="font-tech text-xs tracking-widest text-cyan-400/80 uppercase">
            DEFENSE MATRIX // ONLINE
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-tech text-slate-400">
          <span className="hidden sm:inline-block">TACTICAL WEBCAM INTERACTION</span>
          <span className="text-cyan-500 font-bold">VER 2.4.0</span>
        </div>
      </motion.div>

      {/* Central Interactive Energy Core & Hero Typography */}
      <div className="relative flex flex-col items-center justify-center text-center my-auto">
        {/* Animated Background Energy Core */}
        <motion.div 
          animate={{ 
            rotate: 360,
            scale: [1, 1.05, 1],
          }}
          transition={{ 
            rotate: { duration: 25, repeat: Infinity, ease: 'linear' },
            scale: { duration: 4, repeat: Infinity, ease: 'easeInOut' }
          }}
          style={{
            transform: `translate(${mouseOffset.x}px, ${mouseOffset.y}px)`
          }}
          className="absolute -z-10 w-72 h-72 md:w-96 md:h-96 rounded-full border border-cyan-500/20 bg-gradient-to-tr from-cyan-500/5 via-violet-600/10 to-transparent flex items-center justify-center pointer-events-none"
        >
          <div className="w-48 h-48 rounded-full border border-violet-500/30 border-dashed animate-spin [animation-duration:15s]" />
          <div className="absolute w-24 h-24 rounded-full bg-cyan-500/10 blur-xl" />
        </motion.div>

        {/* Subtitle */}
        <motion.div
          initial={{ opacity: 0, letterSpacing: '0.5em' }}
          animate={{ opacity: 1, letterSpacing: '0.25em' }}
          transition={{ duration: 1, delay: 0.2 }}
          className="font-tech text-xs md:text-sm text-cyan-400 tracking-[0.25em] uppercase mb-2 text-glow-cyan"
        >
          GESTURE-CONTROLLED ALIEN DEFENSE
        </motion.div>

        {/* Main Title */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="font-orbitron font-black text-5xl md:text-8xl tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-cyan-400 drop-shadow-[0_0_35px_rgba(6,182,212,0.4)]"
        >
          HAND<span className="text-cyan-400">//</span>FORCE
        </motion.h1>

        {/* Main Statement */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="font-rajdhani font-bold text-xl md:text-3xl text-slate-200 tracking-widest uppercase mt-4 mb-3"
        >
          YOUR HANDS ARE THE WEAPON.
        </motion.div>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="max-w-xl text-slate-400 text-sm md:text-base font-rajdhani font-medium leading-relaxed px-4"
        >
          Enter a real-time alien defense simulation controlled entirely by your hand movements.
          Lock hostiles with a pinch, deploy energy shields with an open palm, and annihilate alien flotillas.
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="flex flex-col sm:flex-row items-center gap-4 mt-8"
        >
          {/* ENTER BATTLE */}
          <button
            id="btn-enter-battle"
            onClick={handleStart}
            className="group relative px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-sm tracking-widest uppercase cyber-panel transition-all duration-300 shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:shadow-[0_0_45px_rgba(6,182,212,0.8)] hover:scale-105 active:scale-95 flex items-center gap-3 cursor-pointer"
          >
            <Crosshair className="w-5 h-5 transition-transform group-hover:rotate-90 duration-300" />
            <span>ENTER BATTLE</span>
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
          </button>

          {/* COMMAND CENTER */}
          <button
            id="btn-command-center"
            onClick={() => {
              soundEngine.init();
              soundEngine.playUIClick();
              onOpenCommandCenter();
            }}
            className="px-6 py-4 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-slate-200 font-rajdhani font-bold text-sm tracking-wider uppercase cyber-panel transition-all duration-200 flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>COMMAND CENTER</span>
          </button>

          {/* HOW IT WORKS */}
          <button
            id="btn-how-it-works"
            onClick={() => {
              soundEngine.init();
              soundEngine.playUIClick();
              onOpenHowToPlay();
            }}
            className="px-6 py-4 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 hover:border-violet-500/50 text-slate-200 font-rajdhani font-bold text-sm tracking-wider uppercase cyber-panel transition-all duration-200 flex items-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-violet-400" />
            <span>HOW IT WORKS</span>
          </button>
        </motion.div>
      </div>

      {/* Feature Highlights Footer Bar */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1.1 }}
        className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-800/60"
      >
        <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-900/30 border border-slate-800/40">
          <div className="p-2 rounded bg-cyan-500/10 text-cyan-400">
            <Crosshair className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-orbitron font-semibold text-slate-200">POINT & PINCH AIM</div>
            <div className="text-xs text-slate-400 font-rajdhani">Zero-latency targeting lock</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-900/30 border border-slate-800/40">
          <div className="p-2 rounded bg-violet-500/10 text-violet-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-orbitron font-semibold text-slate-200">OPEN PALM SHIELD</div>
            <div className="text-xs text-slate-400 font-rajdhani">Kinetic plasma deflection</div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-900/30 border border-slate-800/40">
          <div className="p-2 rounded bg-pink-500/10 text-pink-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-orbitron font-semibold text-slate-200">TWO-HAND ULTIMATE</div>
            <div className="text-xs text-slate-400 font-rajdhani">Cosmic Breaker blast</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
