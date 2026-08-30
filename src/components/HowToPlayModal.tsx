import React from 'react';
import { motion } from 'motion/react';
import { X, Crosshair, Shield, Zap, Sparkles, MoveRight, MousePointer, Hand } from 'lucide-react';
import { soundEngine } from '../services/soundEngine';

interface HowToPlayModalProps {
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900/95 border border-cyan-500/40 p-6 md:p-8 rounded-xl cyber-panel-lg shadow-[0_0_60px_rgba(6,182,212,0.2)] flex flex-col justify-between overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-cyan-500/10 text-cyan-400">
              <Hand className="w-6 h-6" />
            </div>
            <div>
              <div className="font-tech text-xs text-cyan-400 tracking-widest uppercase">
                TACTICAL COMBAT MANUAL
              </div>
              <h2 className="font-orbitron font-bold text-xl text-slate-100">
                GESTURE CONTROLS & WEAPON MATRIX
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              soundEngine.playUIClick();
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gestures Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg flex items-start gap-4">
            <span className="text-3xl select-none">👆</span>
            <div>
              <h4 className="font-orbitron font-bold text-sm text-cyan-300">POINTING // AIM</h4>
              <p className="font-rajdhani text-xs text-slate-300 mt-1">
                Extend your index finger. Directs crosshairs toward hostile ships across the 3D battlefield.
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg flex items-start gap-4">
            <span className="text-3xl select-none">🤏</span>
            <div>
              <h4 className="font-orbitron font-bold text-sm text-cyan-300">PINCH // LOCK & FIRE</h4>
              <p className="font-rajdhani text-xs text-slate-300 mt-1">
                Pinch thumb and index together. Locks onto targeted alien ship and discharges repulsor laser bolts.
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg flex items-start gap-4">
            <span className="text-3xl select-none">✋</span>
            <div>
              <h4 className="font-orbitron font-bold text-sm text-cyan-300">OPEN PALM // FORCE SHIELD</h4>
              <p className="font-rajdhani text-xs text-slate-300 mt-1">
                Open hand facing the camera. Deploys hexagonal energy shield in front of palm to block enemy plasma.
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg flex items-start gap-4">
            <span className="text-3xl select-none">🫳</span>
            <div>
              <h4 className="font-orbitron font-bold text-sm text-cyan-300">PALM PUSH // SHOCKWAVE</h4>
              <p className="font-rajdhani text-xs text-slate-300 mt-1">
                Rapidly push palm forward. Discharges radial energy shockwave wiping incoming missiles and swarms.
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg flex items-start gap-4">
            <span className="text-3xl select-none">👐</span>
            <div>
              <h4 className="font-orbitron font-bold text-sm text-violet-300">TWO HANDS GATHER // PLASMA</h4>
              <p className="font-rajdhani text-xs text-slate-300 mt-1">
                Bring both hands close together. Charges high-density plasma cannon sphere from 0% to 100%.
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg flex items-start gap-4">
            <span className="text-3xl select-none">🌌</span>
            <div>
              <h4 className="font-orbitron font-bold text-sm text-pink-300">TWO HANDS SPREAD // COSMIC BREAKER</h4>
              <p className="font-rajdhani text-xs text-slate-300 mt-1">
                Spread both hands wide apart when energy is 100%. Triggers celestial slow-motion wave annihilation.
              </p>
            </div>
          </div>
        </div>

        {/* Fallback Mouse & Keyboard Controls */}
        <div className="p-4 bg-cyan-950/20 border border-cyan-500/30 rounded-lg mb-6">
          <div className="flex items-center gap-2 text-cyan-400 font-orbitron font-bold text-xs uppercase mb-2">
            <MousePointer className="w-4 h-4" />
            <span>MOUSE & KEYBOARD FALLBACK CONTROLS</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-tech text-xs text-slate-300">
            <div><strong className="text-white">Mouse Move:</strong> Aim Reticle</div>
            <div><strong className="text-white">Left Click:</strong> Fire / Pinch</div>
            <div><strong className="text-white">Right Click:</strong> Shield</div>
            <div><strong className="text-white">Keys 1-5:</strong> Switch Weapon</div>
            <div><strong className="text-white">Spacebar:</strong> Cosmic Breaker</div>
            <div><strong className="text-white">ESC:</strong> Pause Game</div>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={() => {
            soundEngine.playUIClick();
            onClose();
          }}
          className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs tracking-wider uppercase cyber-panel transition-all cursor-pointer"
        >
          CONFIRM & CLOSE MANUAL
        </button>
      </motion.div>
    </div>
  );
};
