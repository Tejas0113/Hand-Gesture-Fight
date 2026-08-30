import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Hand, Crosshair, Shield, Zap, Sparkles, FastForward, Play } from 'lucide-react';
import { GestureType, HandTrackingState } from '../types';
import { soundEngine } from '../services/soundEngine';

interface CalibrationScreenProps {
  handState: HandTrackingState | null;
  onCalibrationComplete: () => void;
  onSkipCalibration: () => void;
}

interface GestureStep {
  type: GestureType;
  title: string;
  emoji: string;
  instruction: string;
  purpose: string;
  expectedGesture: GestureType[];
}

const GESTURE_STEPS: GestureStep[] = [
  {
    type: 'POINT',
    title: 'POINT',
    emoji: '👆',
    instruction: 'Extend your index finger forward while curling other fingers.',
    purpose: 'Precision Crosshair & Target Aiming',
    expectedGesture: ['POINT'],
  },
  {
    type: 'PINCH',
    title: 'PINCH',
    emoji: '🤏',
    instruction: 'Bring your index fingertip and thumb together.',
    purpose: 'Target Lock & Repulsor Fire Discharge',
    expectedGesture: ['PINCH'],
  },
  {
    type: 'OPEN_PALM',
    title: 'OPEN PALM',
    emoji: '✋',
    instruction: 'Spread all 5 fingers open facing the camera.',
    purpose: 'Kinetic Energy Shield Forcefield',
    expectedGesture: ['OPEN_PALM'],
  },
  {
    type: 'FIST',
    title: 'FIST',
    emoji: '👊',
    instruction: 'Curl all fingers tightly into a closed fist.',
    purpose: 'Weapon Overcharge Capacitor',
    expectedGesture: ['FIST'],
  },
  {
    type: 'PALM_PUSH',
    title: 'PALM PUSH',
    emoji: '🫳',
    instruction: 'Push your open palm forward rapidly toward the screen.',
    purpose: 'Repulsor Radial Shockwave',
    expectedGesture: ['PALM_PUSH', 'OPEN_PALM'],
  },
  {
    type: 'TWO_HANDS_SPREAD',
    title: 'TWO HANDS',
    emoji: '👐',
    instruction: 'Bring both hands in view and spread them wide apart.',
    purpose: 'COSMIC BREAKER 100% Ultimate Blast',
    expectedGesture: ['TWO_HANDS_SPREAD', 'TWO_HANDS_GATHER'],
  },
  {
    type: 'SWIPE_RIGHT',
    title: 'SWIPE',
    emoji: '👋',
    instruction: 'Quickly swipe your hand horizontally left or right.',
    purpose: 'Cycle Weapon Inventory',
    expectedGesture: ['SWIPE_RIGHT', 'SWIPE_LEFT'],
  },
];

export const CalibrationScreen: React.FC<CalibrationScreenProps> = ({
  handState,
  onCalibrationComplete,
  onSkipCalibration,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [gestureSuccessTimer, setGestureSuccessTimer] = useState<number>(0);
  const [isCalibrated, setIsCalibrated] = useState(false);

  const step = GESTURE_STEPS[currentStepIndex];
  const isHandDetected = handState && handState.isTracking && handState.hands.length > 0;

  // Check if current detected gesture matches the expected tutorial step
  useEffect(() => {
    if (!handState || !isHandDetected) {
      setGestureSuccessTimer(0);
      return;
    }

    const currentGesture = handState.activeGesture;
    const isMatching = step && step.expectedGesture.includes(currentGesture);

    if (isMatching) {
      soundEngine.playTargetLock();
      const nextTimer = window.setTimeout(() => {
        if (currentStepIndex < GESTURE_STEPS.length - 1) {
          soundEngine.playUIClick();
          setCurrentStepIndex(prev => prev + 1);
          setGestureSuccessTimer(0);
        } else {
          setIsCalibrated(true);
          soundEngine.playCriticalHit();
        }
      }, 700);

      return () => clearTimeout(nextTimer);
    }
  }, [handState, isHandDetected, currentStepIndex, step]);

  const handleStartMission = () => {
    soundEngine.playUIClick();
    onCalibrationComplete();
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-6 md:p-10 z-20 overflow-hidden">
      {/* Top Tracking Status Header */}
      <div className="w-full max-w-5xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${
            isHandDetected 
              ? 'bg-emerald-400 shadow-[0_0_12px_#34d399] animate-pulse' 
              : 'bg-amber-400 shadow-[0_0_12px_#fbbf24]'
          }`} />
          <span className="font-tech text-xs tracking-widest text-slate-300">
            HAND TRACKING // {isHandDetected ? '● STABLE ACQUISITION' : '○ SEARCHING FOR HAND...'}
          </span>
        </div>

        {/* Skip button */}
        <button
          onClick={onSkipCalibration}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-xs font-tech text-slate-300 rounded cyber-panel transition-all cursor-pointer"
        >
          <span>SKIP CALIBRATION</span>
          <FastForward className="w-3.5 h-3.5 text-cyan-400" />
        </button>
      </div>

      {/* Main Calibration Card */}
      <div className="relative w-full max-w-xl my-auto">
        <AnimatePresence mode="wait">
          {!isCalibrated ? (
            <motion.div
              key={currentStepIndex}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="bg-slate-900/90 border border-cyan-500/40 p-8 rounded-xl cyber-panel-lg shadow-[0_0_40px_rgba(6,182,212,0.15)] backdrop-blur-md text-center"
            >
              {/* Progress Steps Indicators */}
              <div className="flex justify-center gap-2 mb-6">
                {GESTURE_STEPS.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i < currentStepIndex
                        ? 'w-6 bg-cyan-400'
                        : i === currentStepIndex
                        ? 'w-10 bg-cyan-300 shadow-[0_0_8px_#22d3ee]'
                        : 'w-4 bg-slate-800'
                    }`}
                  />
                ))}
              </div>

              {/* Step Title & Big Emoji */}
              <div className="text-5xl md:text-6xl mb-4 select-none drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]">
                {step.emoji}
              </div>

              <div className="font-tech text-xs text-cyan-400 tracking-widest uppercase mb-1">
                GESTURE 0{currentStepIndex + 1} OF 0{GESTURE_STEPS.length}
              </div>

              <h2 className="font-orbitron font-bold text-2xl md:text-3xl text-slate-100 mb-3">
                {step.title}
              </h2>

              <p className="font-rajdhani text-base md:text-lg text-slate-300 font-medium mb-4 max-w-md mx-auto leading-snug">
                {step.instruction}
              </p>

              {/* Tactical Purpose Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-950/80 border border-slate-800 rounded-full font-tech text-xs text-cyan-300 mb-6">
                <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
                <span>PURPOSE: {step.purpose}</span>
              </div>

              {/* Live Detection Feedback */}
              <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-lg flex items-center justify-between text-xs font-tech">
                <span className="text-slate-400">CURRENT DETECTED:</span>
                <span className={`font-bold ${
                  handState?.activeGesture && step.expectedGesture.includes(handState.activeGesture)
                    ? 'text-emerald-400 text-glow-cyan'
                    : 'text-amber-400'
                }`}>
                  {handState?.activeGesture || 'NONE'}
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="bg-slate-900/90 border border-emerald-500/50 p-8 rounded-xl cyber-panel-lg shadow-[0_0_50px_rgba(16,185,129,0.2)] backdrop-blur-md text-center"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4 text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="font-tech text-xs text-emerald-400 tracking-widest uppercase mb-1">
                CALIBRATION COMPLETE
              </div>

              <h2 className="font-orbitron font-bold text-2xl md:text-3xl text-slate-100 mb-3">
                COMBAT SYSTEM READY
              </h2>

              <p className="font-rajdhani text-slate-300 text-base max-w-md mx-auto mb-8">
                Neural hand telemetry is synchronized with the defense weapon grid. Hostile alien signatures are entering atmospheric orbit.
              </p>

              <button
                id="btn-start-mission-calibration"
                onClick={handleStartMission}
                className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-orbitron font-bold text-sm tracking-widest uppercase cyber-panel transition-all duration-300 shadow-[0_0_30px_rgba(16,185,129,0.5)] flex items-center justify-center gap-3 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>START MISSION</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Instructions Prompt */}
      <div className="text-center font-tech text-xs text-slate-400">
        Position your hand in front of the webcam in normal lighting.
      </div>
    </div>
  );
};
