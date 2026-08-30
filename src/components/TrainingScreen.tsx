import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Target, Shield, Zap, Sparkles, Crosshair, CheckCircle2 } from 'lucide-react';
import { GestureType, HandTrackingState, WeaponType } from '../types';
import { soundEngine } from '../services/soundEngine';

interface TrainingScreenProps {
  handState: HandTrackingState | null;
  onBack: () => void;
}

interface TrainingModule {
  id: string;
  name: string;
  gesture: GestureType;
  emoji: string;
  description: string;
  actionHint: string;
}

const MODULES: TrainingModule[] = [
  {
    id: 'aim',
    name: 'PRECISION AIM',
    gesture: 'POINT',
    emoji: '👆',
    description: 'Aim your index finger across the screen to direct the targeting reticle.',
    actionHint: 'POINT AT DRONE TARGETS',
  },
  {
    id: 'repulsor',
    name: 'TARGET LOCK & FIRE',
    gesture: 'PINCH',
    emoji: '🤏',
    description: 'Pinch thumb and index together to discharge high-velocity repulsor bolts.',
    actionHint: 'PINCH TO DISCHARGE',
  },
  {
    id: 'shield',
    name: 'KINETIC SHIELD',
    gesture: 'OPEN_PALM',
    emoji: '✋',
    description: 'Hold an open palm to deploy the hexagonal forcefield shield against incoming fire.',
    actionHint: 'HOLD OPEN PALM',
  },
  {
    id: 'shockwave',
    name: 'REPULSOR SHOCKWAVE',
    gesture: 'PALM_PUSH',
    emoji: '🫳',
    description: 'Push your open palm rapidly toward the screen to blast a radial shockwave.',
    actionHint: 'THRUST PALM FORWARD',
  },
  {
    id: 'plasma',
    name: 'PLASMA CANNON',
    gesture: 'TWO_HANDS_GATHER',
    emoji: '👐',
    description: 'Bring both hands together to concentrate a high-density plasma sphere.',
    actionHint: 'GATHER BOTH HANDS',
  },
  {
    id: 'lightning',
    name: 'LIGHTNING STRIKE',
    gesture: 'LIGHTNING_SWIPE',
    emoji: '⚡',
    description: 'Quickly swipe downward with your index finger to call orbital lightning.',
    actionHint: 'SWIPE DOWN RAPIDLY',
  },
  {
    id: 'ultimate',
    name: 'COSMIC BREAKER',
    gesture: 'TWO_HANDS_SPREAD',
    emoji: '🌌',
    description: 'Spread both hands wide apart when energy is 100% to unleash sector obliteration.',
    actionHint: 'SPREAD HANDS WIDE',
  },
];

export const TrainingScreen: React.FC<TrainingScreenProps> = ({
  handState,
  onBack,
}) => {
  const [selectedModule, setSelectedModule] = useState<TrainingModule>(MODULES[0]);
  const [hitCount, setHitCount] = useState(0);

  const isHandDetected = handState && handState.isTracking && handState.hands.length > 0;
  const currentGesture = handState?.activeGesture || 'NONE';

  const handleTestGesture = () => {
    soundEngine.playTargetLock();
    setHitCount(prev => prev + 1);
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-6 md:p-10 z-20 overflow-hidden">
      {/* Top Header */}
      <div className="w-full max-w-6xl mx-auto flex items-center justify-between">
        <button
          onClick={() => {
            soundEngine.playUIClick();
            onBack();
          }}
          className="flex items-center gap-2 text-slate-400 hover:text-cyan-400 font-tech text-xs tracking-wider uppercase transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>RETURN TO COMMAND</span>
        </button>

        <div className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full ${
            isHandDetected ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-amber-400'
          }`} />
          <span className="font-tech text-xs text-slate-300">
            SIMULATION RANGE // {isHandDetected ? 'HAND ONLINE' : 'NO HAND DETECTED'}
          </span>
        </div>
      </div>

      {/* Main Training Workspace */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 my-auto">
        {/* Modules List Left */}
        <div className="space-y-2 bg-slate-900/80 border border-slate-800 p-4 rounded-xl cyber-panel backdrop-blur-md">
          <div className="font-tech text-xs text-cyan-400 tracking-widest uppercase mb-2">
            ABILITY MODULES
          </div>

          {MODULES.map(m => {
            const isSelected = selectedModule.id === m.id;
            return (
              <button
                key={m.id}
                onClick={() => {
                  soundEngine.playUIClick();
                  setSelectedModule(m);
                }}
                className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500/20 border border-cyan-400 text-slate-100 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                    : 'hover:bg-slate-800/80 text-slate-400 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{m.emoji}</span>
                  <div>
                    <div className="font-orbitron font-bold text-xs">{m.name}</div>
                    <div className="font-tech text-[10px] text-slate-400">{m.gesture}</div>
                  </div>
                </div>
                {isSelected && <Target className="w-4 h-4 text-cyan-400" />}
              </button>
            );
          })}
        </div>

        {/* Selected Module Deep Dive Right */}
        <div className="md:col-span-2 bg-slate-900/90 border border-cyan-500/30 p-8 rounded-xl cyber-panel-lg backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-5xl">{selectedModule.emoji}</span>
              <div>
                <div className="font-tech text-xs text-cyan-400 tracking-widest uppercase">
                  SIMULATION PROTOCOL
                </div>
                <h2 className="font-orbitron font-black text-2xl md:text-3xl text-slate-100">
                  {selectedModule.name}
                </h2>
              </div>
            </div>

            <p className="font-rajdhani text-base md:text-lg text-slate-300 leading-relaxed mb-6">
              {selectedModule.description}
            </p>

            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg space-y-3">
              <div className="flex items-center justify-between text-xs font-tech">
                <span className="text-slate-400">REQUIRED GESTURE:</span>
                <span className="text-cyan-400 font-bold">{selectedModule.gesture}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-tech">
                <span className="text-slate-400">ACTIVE DETECTED GESTURE:</span>
                <span className={`font-bold ${
                  currentGesture === selectedModule.gesture ? 'text-emerald-400' : 'text-amber-400'
                }`}>
                  {currentGesture}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs font-tech">
                <span className="text-slate-400">TRIGGER ACTION:</span>
                <span className="text-slate-200">{selectedModule.actionHint}</span>
              </div>
            </div>
          </div>

          {/* Interactive Live Testing Target */}
          <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2 font-tech text-xs text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              <span>TEST DRILLS EXECUTED: <strong className="text-white font-orbitron">{hitCount}</strong></span>
            </div>

            <button
              onClick={handleTestGesture}
              className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs tracking-wider uppercase cyber-panel transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] cursor-pointer"
            >
              TEST DISCHARGE EFFECT
            </button>
          </div>
        </div>
      </div>

      <div className="text-center font-tech text-xs text-slate-400">
        All abilities can also be activated using keyboard shortcuts [1 - 5, Space] in Mouse Demo Mode.
      </div>
    </div>
  );
};
