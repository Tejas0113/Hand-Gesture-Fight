import React from 'react';
import { motion } from 'motion/react';
import { X, Volume2, Eye, Sparkles, Activity, MousePointer, ShieldCheck } from 'lucide-react';
import { GameSettings } from '../types';
import { soundEngine } from '../services/soundEngine';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const toggle = (key: keyof GameSettings) => {
    soundEngine.playUIClick();
    const updated = { ...settings, [key]: !settings[key] };
    onUpdateSettings(updated);

    if (key === 'soundEnabled') {
      soundEngine.setSoundEnabled(updated.soundEnabled);
    } else if (key === 'musicEnabled') {
      soundEngine.setMusicEnabled(updated.musicEnabled);
    }
  };

  const setQuality = (quality: 'LOW' | 'MEDIUM' | 'HIGH') => {
    soundEngine.playUIClick();
    onUpdateSettings({ ...settings, graphicsQuality: quality });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-xl bg-slate-900/95 border border-slate-700 p-6 md:p-8 rounded-xl cyber-panel-lg shadow-[0_0_50px_rgba(0,0,0,0.8)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div>
            <div className="font-tech text-xs text-cyan-400 tracking-widest uppercase">
              TACTICAL PREFERENCES
            </div>
            <h2 className="font-orbitron font-bold text-xl text-slate-100">
              SYSTEM SETTINGS
            </h2>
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

        {/* Toggles List */}
        <div className="space-y-4 mb-8">
          {/* Sound FX */}
          <div className="flex items-center justify-between p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-cyan-400" />
              <div>
                <div className="font-orbitron font-bold text-xs text-slate-200">SOUND EFFECTS</div>
                <div className="font-rajdhani text-xs text-slate-400">Weapon and explosion synthesis</div>
              </div>
            </div>
            <button
              onClick={() => toggle('soundEnabled')}
              className={`px-4 py-1.5 rounded font-tech text-xs font-bold transition-all cursor-pointer ${
                settings.soundEnabled ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_#22d3ee]' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.soundEnabled ? 'ENABLED' : 'MUTED'}
            </button>
          </div>

          {/* Background Ambient Synth */}
          <div className="flex items-center justify-between p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-violet-400" />
              <div>
                <div className="font-orbitron font-bold text-xs text-slate-200">AMBIENT SYNTH MUSIC</div>
                <div className="font-rajdhani text-xs text-slate-400">Atmospheric background resonance</div>
              </div>
            </div>
            <button
              onClick={() => toggle('musicEnabled')}
              className={`px-4 py-1.5 rounded font-tech text-xs font-bold transition-all cursor-pointer ${
                settings.musicEnabled ? 'bg-violet-500 text-white shadow-[0_0_10px_#a855f7]' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.musicEnabled ? 'ENABLED' : 'MUTED'}
            </button>
          </div>

          {/* Mirror Camera */}
          <div className="flex items-center justify-between p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
            <div className="flex items-center gap-3">
              <Eye className="w-5 h-5 text-cyan-400" />
              <div>
                <div className="font-orbitron font-bold text-xs text-slate-200">MIRROR CAMERA FEED</div>
                <div className="font-rajdhani text-xs text-slate-400">Intuitive front-facing hand control</div>
              </div>
            </div>
            <button
              onClick={() => toggle('mirrorCamera')}
              className={`px-4 py-1.5 rounded font-tech text-xs font-bold transition-all cursor-pointer ${
                settings.mirrorCamera ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.mirrorCamera ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Hand Trail */}
          <div className="flex items-center justify-between p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-pink-400" />
              <div>
                <div className="font-orbitron font-bold text-xs text-slate-200">HAND ENERGY TRAILS</div>
                <div className="font-rajdhani text-xs text-slate-400">Glowing particle ribbon behind hand</div>
              </div>
            </div>
            <button
              onClick={() => toggle('handTrailEnabled')}
              className={`px-4 py-1.5 rounded font-tech text-xs font-bold transition-all cursor-pointer ${
                settings.handTrailEnabled ? 'bg-pink-500 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.handTrailEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Mouse Demo Mode */}
          <div className="flex items-center justify-between p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
            <div className="flex items-center gap-3">
              <MousePointer className="w-5 h-5 text-emerald-400" />
              <div>
                <div className="font-orbitron font-bold text-xs text-slate-200">MOUSE DEMO MODE</div>
                <div className="font-rajdhani text-xs text-slate-400">Fallback mouse aiming and click firing</div>
              </div>
            </div>
            <button
              onClick={() => toggle('mouseDemoMode')}
              className={`px-4 py-1.5 rounded font-tech text-xs font-bold transition-all cursor-pointer ${
                settings.mouseDemoMode ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.mouseDemoMode ? 'ACTIVE' : 'OFF'}
            </button>
          </div>

          {/* Graphics Quality */}
          <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
            <div className="font-orbitron font-bold text-xs text-slate-200 mb-2">GRAPHICS QUALITY</div>
            <div className="grid grid-cols-3 gap-2">
              {(['LOW', 'MEDIUM', 'HIGH'] as const).map(q => (
                <button
                  key={q}
                  onClick={() => setQuality(q)}
                  className={`py-2 rounded font-tech text-xs font-bold transition-all cursor-pointer ${
                    settings.graphicsQuality === q
                      ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_#22d3ee]'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Save & Close */}
        <button
          onClick={() => {
            soundEngine.playUIClick();
            onClose();
          }}
          className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs tracking-wider uppercase cyber-panel transition-all cursor-pointer"
        >
          SAVE & CLOSE SETTINGS
        </button>
      </motion.div>
    </div>
  );
};
