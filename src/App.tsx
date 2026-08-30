import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameScreen, GameSettings, GameStats, HandTrackingState, MissionConfig, PlayerState, TargetEntity, WeaponType } from './types';
import { MISSIONS } from './data/missions';
import { handTracker } from './services/handTracker';
import { soundEngine } from './services/soundEngine';
import { GameEngine } from './services/gameEngine';

// Components
import { CameraBackground } from './components/CameraBackground';
import { LandingScreen } from './components/LandingScreen';
import { InitializationScreen } from './components/InitializationScreen';
import { CalibrationScreen } from './components/CalibrationScreen';
import { MissionBriefingScreen } from './components/MissionBriefingScreen';
import { BattleHUD } from './components/BattleHUD';
import { TrainingScreen } from './components/TrainingScreen';
import { MissionCompleteScreen } from './components/MissionCompleteScreen';
import { GameOverScreen } from './components/GameOverScreen';
import { CommandCenterScreen } from './components/CommandCenterScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { SettingsModal } from './components/SettingsModal';
import { PauseModal } from './components/PauseModal';

export const App: React.FC = () => {
  // Screen Management
  const [currentScreen, setCurrentScreen] = useState<GameScreen>('LANDING');
  const [isInitializingCamera, setIsInitializingCamera] = useState(false);

  // Modals
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Missions & Combat State
  const [selectedMission, setSelectedMission] = useState<MissionConfig>(MISSIONS[0]);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('handforce_highscore') || '0', 10);
    } catch {
      return 0;
    }
  });

  // Settings
  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const saved = localStorage.getItem('handforce_settings');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      cameraEnabled: true,
      mirrorCamera: true,
      soundEnabled: true,
      musicEnabled: true,
      graphicsQuality: 'HIGH',
      handTrailEnabled: true,
      screenShake: true,
      reducedMotion: false,
      mouseDemoMode: false,
    };
  });

  // Hand Tracking State
  const [handState, setHandState] = useState<HandTrackingState | null>(null);

  // Combat State
  const [playerState, setPlayerState] = useState<PlayerState>({
    health: 100,
    maxHealth: 100,
    shield: 100,
    maxShield: 100,
    energy: 50,
    maxEnergy: 100,
    currentWeapon: 'REPULSOR',
    chargingWeapon: null,
    chargeProgress: 0,
    isUltimateReady: false,
    isUltimateActive: false,
    shieldActive: false,
    shieldPosition: { x: 0, y: 0 },
  });

  const [gameStats, setGameStats] = useState<GameStats>({
    score: 0,
    combo: 0,
    maxCombo: 0,
    aliensDestroyed: 0,
    precisionHits: 0,
    totalShots: 0,
    damageTaken: 0,
    gesturesUsed: 0,
    survivalTime: 0,
  });

  const [lockedTarget, setLockedTarget] = useState<TargetEntity | null>(null);
  const [activeMessage, setActiveMessage] = useState<{ title: string; subtitle?: string; type?: string } | null>(null);
  const [screenShakeAmount, setScreenShakeAmount] = useState<number>(0);

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const threeContainerRef = useRef<HTMLDivElement | null>(null);
  const gameEngineRef = useRef<GameEngine | null>(null);
  const messageTimeoutRef = useRef<number | null>(null);

  // Save settings helper
  const handleUpdateSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
    handTracker.setMouseMode(newSettings.mouseDemoMode);
    if (gameEngineRef.current) {
      gameEngineRef.current.updateSettings(newSettings);
    }
    try {
      localStorage.setItem('handforce_settings', JSON.stringify(newSettings));
    } catch {}
  };

  // Subscribe to Hand Tracker telemetry
  useEffect(() => {
    const unsubscribe = handTracker.subscribe(state => {
      setHandState(state);
      if (gameEngineRef.current && currentScreen === 'BATTLE') {
        gameEngineRef.current.updateHandState(state);
      }
    });

    return () => unsubscribe();
  }, [currentScreen]);

  // Screen shake decay animation
  useEffect(() => {
    if (screenShakeAmount <= 0) return;
    const interval = setInterval(() => {
      setScreenShakeAmount(prev => Math.max(0, prev - 0.08));
    }, 30);
    return () => clearInterval(interval);
  }, [screenShakeAmount]);

  // Trigger floating combat message
  const triggerMessage = useCallback((title: string, subtitle?: string, type: 'info' | 'warning' | 'critical' | 'success' = 'info') => {
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }
    setActiveMessage({ title, subtitle, type });
    messageTimeoutRef.current = window.setTimeout(() => {
      setActiveMessage(null);
    }, 2400);
  }, []);

  // Initialize Game Engine when entering Battle
  const initBattle = useCallback(() => {
    if (!threeContainerRef.current) return;

    // Clean old engine
    if (gameEngineRef.current) {
      gameEngineRef.current.destroy();
    }

    const engine = new GameEngine(settings, {
      onPlayerUpdate: state => setPlayerState(state),
      onStatsUpdate: stats => {
        setGameStats(stats);
        if (stats.score > highScore) {
          setHighScore(stats.score);
          try {
            localStorage.setItem('handforce_highscore', stats.score.toString());
          } catch {}
        }
      },
      onTargetsUpdate: (targets, locked) => {
        setLockedTarget(locked);
      },
      onMissionComplete: finalStats => {
        setGameStats(finalStats);
        setCurrentScreen('MISSION_COMPLETE');
      },
      onGameOver: finalStats => {
        setGameStats(finalStats);
        setCurrentScreen('GAME_OVER');
      },
      onScreenShake: intensity => {
        setScreenShakeAmount(intensity);
      },
      onBossPhaseChange: (phase, maxPhase) => {
        triggerMessage(`MOTHERSHIP PHASE 0${phase}`, `CORE DEFENSE SYSTEMS ENGAGED`, 'critical');
      },
      onMessage: (title, subtitle, type) => {
        triggerMessage(title, subtitle, type);
      },
    });

    engine.init(threeContainerRef.current);
    engine.startMission(selectedMission);
    gameEngineRef.current = engine;
  }, [settings, selectedMission, highScore, triggerMessage]);

  // Clean engine on unmount or screen leave
  useEffect(() => {
    if (currentScreen !== 'BATTLE' && gameEngineRef.current) {
      gameEngineRef.current.destroy();
      gameEngineRef.current = null;
    }
  }, [currentScreen]);

  // Global Keyboard Controls & Fallbacks
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (currentScreen === 'BATTLE') {
          setIsPaused(prev => {
            const next = !prev;
            if (gameEngineRef.current) {
              gameEngineRef.current.setPaused(next);
            }
            return next;
          });
        } else if (showHowToPlay) {
          setShowHowToPlay(false);
        } else if (showSettings) {
          setShowSettings(false);
        }
      }

      if (currentScreen === 'BATTLE' && gameEngineRef.current) {
        if (e.key === '1') gameEngineRef.current.setWeapon('REPULSOR');
        if (e.key === '2') gameEngineRef.current.setWeapon('PLASMA');
        if (e.key === '3') gameEngineRef.current.setWeapon('SHOCKWAVE');
        if (e.key === '4') gameEngineRef.current.setWeapon('LIGHTNING');
        if (e.key === '5') gameEngineRef.current.setWeapon('SHIELD');
        if (e.key === ' ' || e.code === 'Space') {
          // Trigger ultimate if ready
          if (playerState.energy >= 100) {
            gameEngineRef.current.updateHandState({
              ...handState!,
              activeGesture: 'TWO_HANDS_SPREAD',
            });
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentScreen, showHowToPlay, showSettings, playerState.energy, handState]);

  // Global Mouse Fallback Movement
  const handleMouseMove = (e: React.MouseEvent) => {
    handTracker.updateMousePosition(e.clientX, e.clientY, window.innerWidth, window.innerHeight);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 2) {
      // Right click
      e.preventDefault();
      handTracker.updateMouseButtons(false, true);
    } else if (e.button === 0) {
      // Left click
      handTracker.updateMouseButtons(true, false);
    }
  };

  const handleMouseUp = () => {
    handTracker.updateMouseButtons(false, false);
  };

  // Camera Authorization Flow
  const handleStartCamera = async () => {
    setIsInitializingCamera(true);
    if (videoRef.current) {
      const success = await handTracker.start(videoRef.current);
      setIsInitializingCamera(false);
      if (success) {
        setSettings(prev => ({ ...prev, cameraEnabled: true, mouseDemoMode: false }));
        setCurrentScreen('CALIBRATION');
      } else {
        setSettings(prev => ({ ...prev, cameraEnabled: false, mouseDemoMode: true }));
        setCurrentScreen('BRIEFING');
      }
    } else {
      setIsInitializingCamera(false);
      setCurrentScreen('BRIEFING');
    }
  };

  const handleContinueMouseMode = () => {
    setSettings(prev => ({ ...prev, cameraEnabled: false, mouseDemoMode: true }));
    handTracker.setMouseMode(true);
    setCurrentScreen('BRIEFING');
  };

  // Screen Shake Transform
  const shakeX = (Math.random() - 0.5) * screenShakeAmount * 24;
  const shakeY = (Math.random() - 0.5) * screenShakeAmount * 24;

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onContextMenu={e => e.preventDefault()}
      style={{
        transform: screenShakeAmount > 0 ? `translate(${shakeX}px, ${shakeY}px)` : 'none',
      }}
      className="relative w-screen h-screen overflow-hidden bg-slate-950 text-slate-100 select-none"
    >
      {/* 1. Camera & Holographic Background Layer */}
      <CameraBackground
        videoRef={videoRef}
        cameraEnabled={settings.cameraEnabled}
        mirrorCamera={settings.mirrorCamera}
        handState={handState}
      />

      {/* 2. 3D WebGL Three.js Battlefield Canvas Container */}
      <div
        ref={threeContainerRef}
        className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-500 ${
          currentScreen === 'BATTLE' || currentScreen === 'TRAINING' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* 3. Screen Views Router */}
      {currentScreen === 'LANDING' && (
        <LandingScreen
          onEnterBattle={() => setCurrentScreen('INITIALIZATION')}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onOpenCommandCenter={() => setCurrentScreen('COMMAND_CENTER')}
        />
      )}

      {currentScreen === 'INITIALIZATION' && (
        <InitializationScreen
          onAllowCamera={handleStartCamera}
          onContinueMouseMode={handleContinueMouseMode}
          onBack={() => setCurrentScreen('LANDING')}
          isInitializing={isInitializingCamera}
        />
      )}

      {currentScreen === 'CALIBRATION' && (
        <CalibrationScreen
          handState={handState}
          onCalibrationComplete={() => setCurrentScreen('BRIEFING')}
          onSkipCalibration={() => setCurrentScreen('BRIEFING')}
        />
      )}

      {currentScreen === 'BRIEFING' && (
        <MissionBriefingScreen
          mission={selectedMission}
          onDeploy={() => {
            setCurrentScreen('BATTLE');
            setTimeout(initBattle, 50);
          }}
        />
      )}

      {currentScreen === 'BATTLE' && (
        <BattleHUD
          mission={selectedMission}
          playerState={playerState}
          gameStats={gameStats}
          handState={handState}
          lockedTarget={lockedTarget}
          settings={settings}
          activeMessage={activeMessage}
          onPause={() => {
            setIsPaused(true);
            if (gameEngineRef.current) gameEngineRef.current.setPaused(true);
          }}
          onToggleSound={() => handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
          onToggleCamera={() => handleUpdateSettings({ ...settings, cameraEnabled: !settings.cameraEnabled })}
          onSelectWeapon={w => {
            if (gameEngineRef.current) gameEngineRef.current.setWeapon(w);
          }}
        />
      )}

      {currentScreen === 'TRAINING' && (
        <TrainingScreen
          handState={handState}
          onBack={() => setCurrentScreen('COMMAND_CENTER')}
        />
      )}

      {currentScreen === 'MISSION_COMPLETE' && (
        <MissionCompleteScreen
          mission={selectedMission}
          stats={gameStats}
          hasNextMission={selectedMission.id < MISSIONS.length}
          onNextMission={() => {
            const next = MISSIONS.find(m => m.id === selectedMission.id + 1) || MISSIONS[0];
            setSelectedMission(next);
            setCurrentScreen('BRIEFING');
          }}
          onReplay={() => {
            setCurrentScreen('BATTLE');
            setTimeout(initBattle, 50);
          }}
          onReturnToCommand={() => setCurrentScreen('COMMAND_CENTER')}
        />
      )}

      {currentScreen === 'GAME_OVER' && (
        <GameOverScreen
          mission={selectedMission}
          stats={gameStats}
          onRetry={() => {
            setCurrentScreen('BATTLE');
            setTimeout(initBattle, 50);
          }}
          onReturnToCommand={() => setCurrentScreen('COMMAND_CENTER')}
        />
      )}

      {currentScreen === 'COMMAND_CENTER' && (
        <CommandCenterScreen
          onSelectMission={mission => {
            setSelectedMission(mission);
            setCurrentScreen('BRIEFING');
          }}
          onOpenTraining={() => setCurrentScreen('TRAINING')}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onOpenSettings={() => setShowSettings(true)}
          onBackToLanding={() => setCurrentScreen('LANDING')}
          highScore={highScore}
        />
      )}

      {/* 4. Modals & Overlays */}
      {showHowToPlay && (
        <HowToPlayModal onClose={() => setShowHowToPlay(false)} />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {isPaused && (
        <PauseModal
          onResume={() => {
            setIsPaused(false);
            if (gameEngineRef.current) gameEngineRef.current.setPaused(false);
          }}
          onRestart={() => {
            setIsPaused(false);
            setCurrentScreen('BATTLE');
            setTimeout(initBattle, 50);
          }}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onOpenSettings={() => setShowSettings(true)}
          onExitToMenu={() => {
            setIsPaused(false);
            setCurrentScreen('COMMAND_CENTER');
          }}
        />
      )}
    </div>
  );
};
export default App;
