import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Camera, ShieldCheck, Cpu, MousePointer, CheckCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import { soundEngine } from '../services/soundEngine';

interface InitializationScreenProps {
  onAllowCamera: () => void;
  onContinueMouseMode: () => void;
  onBack: () => void;
  isInitializing: boolean;
}

export const InitializationScreen: React.FC<InitializationScreenProps> = ({
  onAllowCamera,
  onContinueMouseMode,
  onBack,
  isInitializing,
}) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    soundEngine.playTargetLock();
    const timer1 = setTimeout(() => setStep(1), 400);
    const timer2 = setTimeout(() => setStep(2), 800);
    const timer3 = setTimeout(() => setStep(3), 1200);
    const timer4 = setTimeout(() => setStep(4), 1600);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, []);

  const handleAllowCamera = () => {
    soundEngine.playUIClick();
    onAllowCamera();
  };

  const handleMouseDemo = () => {
    soundEngine.playUIClick();
    onContinueMouseMode();
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 z-20 overflow-hidden">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-slate-400 hover:text-cyan-400 font-tech text-xs tracking-wider uppercase transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>ABORT SEQUENCE</span>
      </button>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-xl bg-slate-900/90 border border-slate-700/80 p-8 rounded-xl cyber-panel-lg shadow-[0_0_50px_rgba(3,7,18,0.9)] backdrop-blur-md"
      >
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <Cpu className="w-5 h-5 text-cyan-400 animate-pulse" />
            <span className="font-orbitron font-bold text-sm tracking-wider text-slate-100">
              SYSTEM INITIALIZATION
            </span>
          </div>
          <span className="font-tech text-xs text-cyan-400/80 tracking-widest">
            DIAGNOSTIC BOOT
          </span>
        </div>

        {/* Boot Sequence Log */}
        <div className="space-y-3 font-tech text-xs md:text-sm text-slate-300 mb-8 bg-slate-950/70 p-4 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">OPTICAL SENSOR MATRIX</span>
            <span className={step >= 1 ? 'text-emerald-400 flex items-center gap-1 font-bold' : 'text-slate-600'}>
              {step >= 1 ? <>READY <CheckCircle className="w-3.5 h-3.5" /></> : 'CHECKING...'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">CAMERA INTERFACE</span>
            <span className={step >= 2 ? 'text-cyan-400 flex items-center gap-1 font-bold' : 'text-slate-600'}>
              {step >= 2 ? 'STANDBY FOR PERMISSION' : 'INITIALIZING...'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">MEDIAPIPE HAND TRACKER</span>
            <span className={step >= 3 ? 'text-emerald-400 flex items-center gap-1 font-bold' : 'text-slate-600'}>
              {step >= 3 ? <>ONLINE <CheckCircle className="w-3.5 h-3.5" /></> : 'LOADING...'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">GESTURE KINEMATICS ENGINE</span>
            <span className={step >= 4 ? 'text-emerald-400 flex items-center gap-1 font-bold' : 'text-slate-600'}>
              {step >= 4 ? <>CALIBRATED <CheckCircle className="w-3.5 h-3.5" /></> : 'COMPUTING...'}
            </span>
          </div>
        </div>

        {/* Privacy Assurance Box */}
        <div className="flex items-start gap-3 p-4 bg-cyan-950/30 border border-cyan-500/30 rounded-lg mb-8">
          <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div className="text-xs font-rajdhani text-slate-300 leading-relaxed">
            <strong className="text-cyan-400 block font-orbitron text-xs uppercase mb-1">Local Browser Processing</strong>
            Camera access is required for real-time hand tracking. Your camera feed is processed <span className="text-cyan-300 font-semibold">entirely locally inside your browser</span>. No footage or images are recorded, stored, or uploaded.
          </div>
        </div>

        {/* Action Choice Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            id="btn-allow-camera"
            onClick={handleAllowCamera}
            disabled={isInitializing}
            className="flex-1 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs tracking-wider uppercase cyber-panel transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Camera className="w-4 h-4" />
            <span>{isInitializing ? 'CONNECTING SENSOR...' : 'ALLOW CAMERA ACCESS'}</span>
          </button>

          <button
            id="btn-continue-mouse"
            onClick={handleMouseDemo}
            className="py-4 px-5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 hover:text-white font-rajdhani font-bold text-xs tracking-wider uppercase cyber-panel transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <MousePointer className="w-4 h-4 text-slate-400" />
            <span>MOUSE DEMO MODE</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
