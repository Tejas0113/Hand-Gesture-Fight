import * as THREE from 'three';
import { EnemyType, GameSettings, GameStats, HandTrackingState, MissionConfig, PlayerState, TargetEntity, WeaponType } from '../types';
import { soundEngine } from './soundEngine';

export interface GameEngineEvents {
  onStatsUpdate: (stats: GameStats) => void;
  onPlayerUpdate: (player: PlayerState) => void;
  onTargetsUpdate: (targets: TargetEntity[], lockedTarget: TargetEntity | null) => void;
  onMissionComplete: (stats: GameStats) => void;
  onGameOver: (stats: GameStats) => void;
  onScreenShake: (intensity: number) => void;
  onBossPhaseChange: (phase: number, maxPhase: number) => void;
  onMessage: (title: string, subtitle?: string, type?: 'info' | 'warning' | 'critical' | 'success') => void;
}

interface EnemyInstance {
  id: string;
  type: EnemyType;
  mesh: THREE.Group;
  health: number;
  maxHealth: number;
  shield: number;
  maxShield: number;
  speed: number;
  velocity: THREE.Vector3;
  targetPos: THREE.Vector3;
  formationOffset: THREE.Vector3;
  fireCooldown: number;
  isLocked: boolean;
  hasWeakPoint: boolean;
  weakPointMesh?: THREE.Mesh;
  weakPointExposed: boolean;
  phase?: number;
  rotationSpeed: THREE.Vector3;
  timeAlive: number;
}

interface Projectile {
  mesh: THREE.Mesh | THREE.Group;
  velocity: THREE.Vector3;
  damage: number;
  isPlayer: boolean;
  weaponType?: WeaponType;
  life: number;
  maxLife: number;
  radius: number;
  targetEnemyId?: string;
}

interface Particle {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  color: THREE.Color;
  size: number;
  life: number;
  maxLife: number;
  alpha: number;
}

export class GameEngine {
  private container: HTMLElement | null = null;
  private scene: THREE.Scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer | null = null;
  private animationFrameId: number | null = null;

  // Game state
  private isRunning: boolean = false;
  private isPaused: boolean = false;
  private timeScale: number = 1.0;
  private slowMoDuration: number = 0;
  private currentMission: MissionConfig | null = null;
  private currentWaveIndex: number = 0;
  private enemiesRemainingInWave: number = 0;
  private waveSpawnTimer: number = 0;
  private isBossFight: boolean = false;
  private bossEnemy: EnemyInstance | null = null;

  // Player & Stats
  private playerState: PlayerState = {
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
  };

  private gameStats: GameStats = {
    score: 0,
    combo: 0,
    maxCombo: 0,
    aliensDestroyed: 0,
    precisionHits: 0,
    totalShots: 0,
    damageTaken: 0,
    gesturesUsed: 0,
    survivalTime: 0,
  };

  private settings: GameSettings;
  private events: GameEngineEvents;

  // Scene Entities
  private enemies: EnemyInstance[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private particleGeometry: THREE.BufferGeometry = new THREE.BufferGeometry();
  private particlePoints: THREE.Points | null = null;
  private spaceDustPoints: THREE.Points | null = null;

  // Hand 3D Interactivity & Shield
  private playerShieldMesh: THREE.Group | null = null;
  private handEnergyTrailMesh: THREE.Line | null = null;
  private handTrailPoints: THREE.Vector3[] = [];
  private lockedTarget: EnemyInstance | null = null;
  private reticle3DPos = new THREE.Vector3(0, 0, -20);
  private lastHandState: HandTrackingState | null = null;
  private previousGesture: string = 'NONE';
  private fireCooldownTimer: number = 0;

  constructor(settings: GameSettings, events: GameEngineEvents) {
    this.settings = settings;
    this.events = events;

    // Camera setup
    this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 0, 5);
  }

  public init(container: HTMLElement) {
    this.container = container;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: this.settings.graphicsQuality !== 'LOW',
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    container.appendChild(this.renderer.domElement);

    // Setup 3D Scene
    this.setupLighting();
    this.setupSpaceEnvironment();
    this.setupPlayerShield();
    this.setupHandTrail();
    this.setupParticleSystem();

    // Window Resize Observer
    window.addEventListener('resize', this.handleResize);

    // Start loop
    this.isRunning = true;
    this.animate();
  }

  private setupLighting() {
    const ambientLight = new THREE.AmbientLight(0x0f172a, 1.5);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    dirLight.position.set(10, 20, 15);
    this.scene.add(dirLight);

    const backLight = new THREE.DirectionalLight(0xa855f7, 1.5);
    backLight.position.set(-15, -10, -20);
    this.scene.add(backLight);
  }

  private setupSpaceEnvironment() {
    // 3D Space Dust & Stars drifting toward camera
    const count = this.settings.graphicsQuality === 'HIGH' ? 800 : 300;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 120;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 2] = -Math.random() * 150;

      const isCyan = Math.random() > 0.4;
      colors[i * 3] = isCyan ? 0.2 : 0.8;
      colors[i * 3 + 1] = isCyan ? 0.8 : 0.4;
      colors[i * 3 + 2] = 1.0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.45,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });

    this.spaceDustPoints = new THREE.Points(geo, mat);
    this.scene.add(this.spaceDustPoints);
  }

  private setupPlayerShield() {
    this.playerShieldMesh = new THREE.Group();

    // Hexagonal forcefield disc
    const shieldGeo = new THREE.CylinderGeometry(2.4, 2.4, 0.05, 6);
    shieldGeo.rotateX(Math.PI / 2);
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0,
      wireframe: true,
    });
    const wireMesh = new THREE.Mesh(shieldGeo, shieldMat);

    const innerGeo = new THREE.CylinderGeometry(2.35, 2.35, 0.04, 6);
    innerGeo.rotateX(Math.PI / 2);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);

    this.playerShieldMesh.add(wireMesh);
    this.playerShieldMesh.add(innerMesh);
    this.playerShieldMesh.position.set(0, 0, -2);
    this.scene.add(this.playerShieldMesh);
  }

  private setupHandTrail() {
    const maxPoints = 25;
    for (let i = 0; i < maxPoints; i++) {
      this.handTrailPoints.push(new THREE.Vector3(0, 0, -3));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(this.handTrailPoints);
    const mat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.7,
      linewidth: 2,
    });
    this.handEnergyTrailMesh = new THREE.Line(geo, mat);
    this.scene.add(this.handEnergyTrailMesh);
  }

  private setupParticleSystem() {
    const maxParticles = 600;
    const positions = new Float32Array(maxParticles * 3);
    const colors = new Float32Array(maxParticles * 3);

    this.particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.6,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.particlePoints = new THREE.Points(this.particleGeometry, mat);
    this.scene.add(this.particlePoints);
  }

  // --- Mission & Wave Management ---

  public startMission(mission: MissionConfig) {
    this.currentMission = mission;
    this.currentWaveIndex = 0;
    this.isBossFight = false;
    this.bossEnemy = null;
    this.enemiesRemainingInWave = 0;

    // Reset player state
    this.playerState.health = 100;
    this.playerState.shield = 100;
    this.playerState.energy = 50;
    this.playerState.chargeProgress = 0;
    this.playerState.isUltimateActive = false;

    // Reset stats
    this.gameStats.survivalTime = 0;
    this.gameStats.combo = 0;
    this.gameStats.aliensDestroyed = 0;
    this.gameStats.totalShots = 0;
    this.gameStats.precisionHits = 0;
    this.gameStats.damageTaken = 0;

    // Clean existing enemies and projectiles
    this.clearCombatEntities();

    this.spawnNextWave();
    this.events.onMessage(mission.name, 'MISSION STARTED — DEFEND THE SECTOR', 'info');
  }

  private spawnNextWave() {
    if (!this.currentMission) return;
    if (this.currentWaveIndex >= this.currentMission.enemyWaves.length) {
      // Mission Complete!
      this.events.onMissionComplete(this.gameStats);
      soundEngine.playTargetLock();
      return;
    }

    const wave = this.currentMission.enemyWaves[this.currentWaveIndex];
    this.events.onMessage(`WAVE 0${this.currentWaveIndex + 1}`, 'HOSTILE FLOTILLA DETECTED', 'warning');

    // Spawn wave ships
    for (let i = 0; i < wave.scouts; i++) {
      this.spawnEnemy('SCOUT', i * 0.4);
    }
    for (let i = 0; i < wave.strikers; i++) {
      this.spawnEnemy('STRIKER', 1.0 + i * 0.6);
    }
    for (let i = 0; i < wave.tanks; i++) {
      this.spawnEnemy('TANK', 2.0 + i * 1.5);
    }
    for (let i = 0; i < wave.swarms; i++) {
      for (let s = 0; s < 5; s++) {
        this.spawnEnemy('SWARM', 0.5 + s * 0.2, s);
      }
    }
    for (let i = 0; i < wave.shielded; i++) {
      this.spawnEnemy('SHIELDED', 2.5 + i * 1.0);
    }

    if (wave.hasBoss) {
      this.isBossFight = true;
      this.spawnBoss();
    }
  }

  // --- Procedural 3D Alien Spaceship Generation ---

  private spawnEnemy(type: EnemyType, spawnDelay: number, formationIndex: number = 0) {
    const group = new THREE.Group();
    let health = 100;
    let shield = 0;
    let speed = 6;
    let hasWeakPoint = false;
    let weakPointMesh: THREE.Mesh | undefined;

    switch (type) {
      case 'SCOUT': {
        health = 80;
        speed = 10;
        // Swept delta-wing fighter
        const bodyGeo = new THREE.ConeGeometry(0.8, 2.5, 4);
        bodyGeo.rotateX(Math.PI / 2);
        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          metalness: 0.9,
          roughness: 0.2,
          emissive: 0x0284c7,
          emissiveIntensity: 0.5,
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        group.add(body);

        // Wings
        const wingGeo = new THREE.BoxGeometry(3.2, 0.08, 1.2);
        const wingMat = new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          metalness: 0.8,
          roughness: 0.3,
        });
        const wings = new THREE.Mesh(wingGeo, wingMat);
        wings.position.set(0, 0, -0.3);
        group.add(wings);

        // Plasma engine glow
        const engineGeo = new THREE.SphereGeometry(0.3, 8, 8);
        const engineMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        const engine = new THREE.Mesh(engineGeo, engineMat);
        engine.position.set(0, 0, -1.2);
        group.add(engine);
        break;
      }

      case 'STRIKER': {
        health = 160;
        speed = 8;
        // Twin-fuselage heavy fighter
        const podGeo = new THREE.CylinderGeometry(0.4, 0.5, 2.8, 6);
        podGeo.rotateX(Math.PI / 2);
        const podMat = new THREE.MeshStandardMaterial({
          color: 0x334155,
          metalness: 0.9,
          roughness: 0.2,
          emissive: 0xa855f7,
          emissiveIntensity: 0.4,
        });
        const leftPod = new THREE.Mesh(podGeo, podMat);
        leftPod.position.set(-1.1, 0, 0);
        const rightPod = new THREE.Mesh(podGeo, podMat);
        rightPod.position.set(1.1, 0, 0);

        const bridgeGeo = new THREE.BoxGeometry(2.4, 0.2, 1.0);
        const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b });
        const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);

        group.add(leftPod);
        group.add(rightPod);
        group.add(bridge);
        break;
      }

      case 'TANK': {
        health = 450;
        speed = 4;
        hasWeakPoint = true;
        // Heavy armored dreadnought
        const hullGeo = new THREE.DodecahedronGeometry(2.2);
        const hullMat = new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          metalness: 0.95,
          roughness: 0.15,
          emissive: 0xdc2626,
          emissiveIntensity: 0.3,
        });
        const hull = new THREE.Mesh(hullGeo, hullMat);
        group.add(hull);

        // Rotating armor plates
        const ringGeo = new THREE.TorusGeometry(3.0, 0.2, 8, 24);
        const ringMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        group.add(ring);

        // Core weak point
        const coreGeo = new THREE.SphereGeometry(0.8, 12, 12);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
        weakPointMesh = new THREE.Mesh(coreGeo, coreMat);
        weakPointMesh.position.set(0, 0, 1.2);
        group.add(weakPointMesh);
        break;
      }

      case 'SWARM': {
        health = 40;
        speed = 12;
        // Fast agile drone
        const droneGeo = new THREE.TetrahedronGeometry(0.7);
        const droneMat = new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          emissive: 0xec4899,
          emissiveIntensity: 0.8,
        });
        const drone = new THREE.Mesh(droneGeo, droneMat);
        group.add(drone);
        break;
      }

      case 'SHIELDED': {
        health = 200;
        shield = 180;
        speed = 6.5;
        // Cruiser with spherical forcefield
        const bodyGeo = new THREE.OctahedronGeometry(1.6);
        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          emissive: 0x06b6d4,
          emissiveIntensity: 0.4,
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        group.add(body);

        // Outer translucent shield
        const shieldGeo = new THREE.SphereGeometry(2.4, 16, 16);
        const shieldMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.35,
          wireframe: true,
        });
        const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
        group.add(shieldMesh);
        break;
      }
    }

    // Initial position outside view / far depth
    const startX = (Math.random() - 0.5) * 40;
    const startY = (Math.random() - 0.5) * 24;
    const startZ = -80 - spawnDelay * 15;
    group.position.set(startX, startY, startZ);

    this.scene.add(group);

    const enemy: EnemyInstance = {
      id: 'enemy_' + Math.random().toString(36).substring(2, 9),
      type,
      mesh: group,
      health,
      maxHealth: health,
      shield,
      maxShield: shield,
      speed,
      velocity: new THREE.Vector3(0, 0, speed),
      targetPos: new THREE.Vector3(
        (Math.random() - 0.5) * 22,
        (Math.random() - 0.5) * 14,
        -18 - Math.random() * 16
      ),
      formationOffset: new THREE.Vector3(formationIndex * 2.5, Math.sin(formationIndex) * 2, 0),
      fireCooldown: 2.0 + Math.random() * 3.0,
      isLocked: false,
      hasWeakPoint,
      weakPointMesh,
      weakPointExposed: true,
      rotationSpeed: new THREE.Vector3(
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 1.2,
        (Math.random() - 0.5) * 0.5
      ),
      timeAlive: 0,
    };

    this.enemies.push(enemy);
  }

  // --- Boss Mothership Spawn ---

  private spawnBoss() {
    soundEngine.playBossWarning();
    this.events.onMessage('WARNING: MOTHERSHIP DETECTED', 'MASSIVE ENERGY SIGNATURE INBOUND', 'critical');
    this.events.onBossPhaseChange(1, 5);

    const group = new THREE.Group();

    // Colossal main mothership hull
    const mainHullGeo = new THREE.CylinderGeometry(5.0, 7.5, 3.5, 8);
    mainHullGeo.rotateX(Math.PI / 2);
    const mainHullMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      metalness: 0.95,
      roughness: 0.2,
      emissive: 0x9333ea,
      emissiveIntensity: 0.6,
    });
    const mainHull = new THREE.Mesh(mainHullGeo, mainHullMat);
    group.add(mainHull);

    // Rotating outer gravity rings
    const ringGeo1 = new THREE.TorusGeometry(9.0, 0.4, 8, 32);
    const ringMat1 = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.7 });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    group.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(12.0, 0.3, 8, 32);
    const ringMat2 = new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xec4899, emissiveIntensity: 0.5 });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotateX(Math.PI / 4);
    group.add(ring2);

    // Giant central hyper-core weak point
    const coreGeo = new THREE.SphereGeometry(2.2, 16, 16);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.set(0, 0, 1.8);
    group.add(core);

    // Weapon turrets
    for (let i = 0; i < 4; i++) {
      const turretGeo = new THREE.BoxGeometry(0.8, 0.8, 2.5);
      const turretMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
      const turret = new THREE.Mesh(turretGeo, turretMat);
      const angle = (i * Math.PI) / 2;
      turret.position.set(Math.cos(angle) * 6, Math.sin(angle) * 6, 0.5);
      group.add(turret);
    }

    group.position.set(0, 0, -90);
    this.scene.add(group);

    const boss: EnemyInstance = {
      id: 'boss_mothership',
      type: 'MOTHERSHIP',
      mesh: group,
      health: 2000,
      maxHealth: 2000,
      shield: 800,
      maxShield: 800,
      speed: 3,
      velocity: new THREE.Vector3(0, 0, 3),
      targetPos: new THREE.Vector3(0, 0, -32),
      formationOffset: new THREE.Vector3(0, 0, 0),
      fireCooldown: 1.5,
      isLocked: false,
      hasWeakPoint: true,
      weakPointMesh: core,
      weakPointExposed: true,
      phase: 1,
      rotationSpeed: new THREE.Vector3(0.05, 0.15, 0.08),
      timeAlive: 0,
    };

    this.bossEnemy = boss;
    this.enemies.push(boss);
  }

  // --- Hand Tracking & Player Interaction Input ---

  public updateHandState(state: HandTrackingState) {
    this.lastHandState = state;

    // 1. Update 3D Aim Reticle from Normalized Device Coordinates
    const vector = new THREE.Vector3(state.aimPosition.x, state.aimPosition.y, 0.5);
    vector.unproject(this.camera);
    const dir = vector.sub(this.camera.position).normalize();
    const distance = 25; // Aim plane distance
    this.reticle3DPos = this.camera.position.clone().add(dir.multiplyScalar(distance));

    // 2. Update Hand Energy Trail
    if (this.handEnergyTrailMesh && this.settings.handTrailEnabled) {
      const handWorldPos = new THREE.Vector3(state.aimPosition.x * 3.5, state.aimPosition.y * 2.2, -3);
      this.handTrailPoints.pop();
      this.handTrailPoints.unshift(handWorldPos);
      this.handEnergyTrailMesh.geometry.setFromPoints(this.handTrailPoints);
    }

    // 3. Process Gestures
    const currentGesture = state.activeGesture;

    // Gesture Counter
    if (currentGesture !== 'NONE' && currentGesture !== this.previousGesture) {
      this.gameStats.gesturesUsed++;
      this.previousGesture = currentGesture;
    }

    // Energy Shield Gesture (OPEN_PALM)
    if (currentGesture === 'OPEN_PALM') {
      if (!this.playerState.shieldActive) {
        this.playerState.shieldActive = true;
        soundEngine.playShieldDeploy();
      }
      if (this.playerShieldMesh) {
        this.playerShieldMesh.position.set(state.aimPosition.x * 2.8, state.aimPosition.y * 1.8, -2.5);
        (this.playerShieldMesh.children[0] as THREE.Mesh).material = new THREE.MeshBasicMaterial({
          color: 0x06b6d4,
          transparent: true,
          opacity: 0.7,
          wireframe: true,
        });
        (this.playerShieldMesh.children[1] as THREE.Mesh).material = new THREE.MeshBasicMaterial({
          color: 0x0ea5e9,
          transparent: true,
          opacity: 0.25,
          blending: THREE.AdditiveBlending,
        });
      }
    } else {
      if (this.playerState.shieldActive) {
        this.playerState.shieldActive = false;
      }
      if (this.playerShieldMesh) {
        (this.playerShieldMesh.children[0] as THREE.Mesh).material = new THREE.MeshBasicMaterial({
          color: 0x06b6d4,
          transparent: true,
          opacity: 0,
          wireframe: true,
        });
        (this.playerShieldMesh.children[1] as THREE.Mesh).material = new THREE.MeshBasicMaterial({
          color: 0x0ea5e9,
          transparent: true,
          opacity: 0,
        });
      }
    }

    // Weapon Switching Gestures
    if (currentGesture === 'SWIPE_RIGHT') {
      this.cycleWeapon(1);
    } else if (currentGesture === 'SWIPE_LEFT') {
      this.cycleWeapon(-1);
    }

    // Repulsor Shockwave (PALM_PUSH)
    if (currentGesture === 'PALM_PUSH' && this.playerState.energy >= 25 && this.fireCooldownTimer <= 0) {
      this.fireShockwave();
    }

    // Lightning Arc (LIGHTNING_SWIPE)
    if (currentGesture === 'LIGHTNING_SWIPE' && this.playerState.energy >= 35 && this.fireCooldownTimer <= 0) {
      this.fireLightning();
    }

    // Two-Hands Plasma Accumulation (TWO_HANDS_GATHER)
    if (currentGesture === 'TWO_HANDS_GATHER') {
      this.playerState.chargingWeapon = 'PLASMA';
      this.playerState.chargeProgress = Math.min(1.0, this.playerState.chargeProgress + 0.03);
      soundEngine.playCharge(this.playerState.chargeProgress);
    } else if (this.playerState.chargingWeapon === 'PLASMA') {
      if (this.playerState.chargeProgress >= 0.8) {
        // Release Plasma Cannon
        this.firePlasmaCannon();
        this.playerState.chargingWeapon = null;
        this.playerState.chargeProgress = 0;
      } else {
        this.playerState.chargeProgress = Math.max(0, this.playerState.chargeProgress - 0.05);
        if (this.playerState.chargeProgress === 0) this.playerState.chargingWeapon = null;
      }
    }

    // Ultimate Cosmic Breaker (TWO_HANDS_SPREAD)
    if (currentGesture === 'TWO_HANDS_SPREAD' && this.playerState.energy >= 100 && !this.playerState.isUltimateActive) {
      this.triggerCosmicBreaker();
    }

    // Basic Repulsor Lock & Fire (POINT / PINCH)
    if (currentGesture === 'PINCH' && this.fireCooldownTimer <= 0 && !this.playerState.shieldActive) {
      this.fireRepulsor();
    }

    // Update target locking
    this.updateTargetLocking();
  }

  // --- Weapon Actions ---

  public cycleWeapon(direction: number = 1) {
    const weapons: WeaponType[] = ['REPULSOR', 'PLASMA', 'SHOCKWAVE', 'LIGHTNING', 'SHIELD'];
    const idx = weapons.indexOf(this.playerState.currentWeapon);
    const nextIdx = (idx + direction + weapons.length) % weapons.length;
    this.playerState.currentWeapon = weapons[nextIdx];
    soundEngine.playWeaponSwitch();
    this.events.onMessage(`WEAPON ARMED: ${this.playerState.currentWeapon}`, undefined, 'info');
  }

  public setWeapon(weapon: WeaponType) {
    this.playerState.currentWeapon = weapon;
    soundEngine.playWeaponSwitch();
    this.events.onMessage(`WEAPON ARMED: ${weapon}`, undefined, 'info');
  }

  private fireRepulsor() {
    this.fireCooldownTimer = 0.22;
    this.gameStats.totalShots++;
    this.playerState.energy = Math.max(0, this.playerState.energy - 3);

    soundEngine.playRepulsorFire();

    // Create 3D plasma bolt
    const boltGeo = new THREE.CylinderGeometry(0.12, 0.12, 1.8, 8);
    boltGeo.rotateX(Math.PI / 2);
    const boltMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      blending: THREE.AdditiveBlending,
    });
    const bolt = new THREE.Mesh(boltGeo, boltMat);

    const startPos = new THREE.Vector3(
      this.lastHandState ? this.lastHandState.aimPosition.x * 2.5 : 0,
      this.lastHandState ? this.lastHandState.aimPosition.y * 1.5 - 0.5 : -1,
      -1
    );
    bolt.position.copy(startPos);

    let targetDir = this.reticle3DPos.clone().sub(startPos).normalize();
    if (this.lockedTarget) {
      targetDir = this.lockedTarget.mesh.position.clone().sub(startPos).normalize();
    }

    const speed = 75;
    const velocity = targetDir.multiplyScalar(speed);
    bolt.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), targetDir.clone().normalize());

    this.scene.add(bolt);

    this.projectiles.push({
      mesh: bolt,
      velocity,
      damage: 45,
      isPlayer: true,
      weaponType: 'REPULSOR',
      life: 0,
      maxLife: 2.0,
      radius: 0.8,
      targetEnemyId: this.lockedTarget?.id,
    });

    // Muzzle flash particle
    this.createExplosionParticles(startPos, new THREE.Color(0x38bdf8), 12, 0.4);
  }

  private firePlasmaCannon() {
    this.fireCooldownTimer = 0.6;
    this.gameStats.totalShots++;
    this.playerState.energy = Math.max(0, this.playerState.energy - 30);

    soundEngine.playPlasmaFire();
    this.triggerScreenShake(0.4);

    // Colossal glowing sphere
    const plasmaGeo = new THREE.SphereGeometry(1.6, 16, 16);
    const plasmaMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      blending: THREE.AdditiveBlending,
    });
    const plasma = new THREE.Mesh(plasmaGeo, plasmaMat);

    const startPos = new THREE.Vector3(0, 0, -2);
    plasma.position.copy(startPos);

    const targetDir = this.reticle3DPos.clone().sub(startPos).normalize();
    const speed = 40;
    const velocity = targetDir.multiplyScalar(speed);

    this.scene.add(plasma);

    this.projectiles.push({
      mesh: plasma,
      velocity,
      damage: 280,
      isPlayer: true,
      weaponType: 'PLASMA',
      life: 0,
      maxLife: 3.0,
      radius: 2.5,
    });

    this.events.onMessage('PLASMA CANNON UNLEASHED', undefined, 'info');
  }

  private fireShockwave() {
    this.fireCooldownTimer = 0.8;
    this.playerState.energy = Math.max(0, this.playerState.energy - 25);

    soundEngine.playShockwave();
    this.triggerScreenShake(0.6);

    // Expanding 3D energy ring
    const ringGeo = new THREE.RingGeometry(0.5, 1.8, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(0, 0, -2);
    this.scene.add(ring);

    this.projectiles.push({
      mesh: ring,
      velocity: new THREE.Vector3(0, 0, -35),
      damage: 120,
      isPlayer: true,
      weaponType: 'SHOCKWAVE',
      life: 0,
      maxLife: 1.5,
      radius: 8.0,
    });

    // Wipe incoming enemy projectiles in front
    this.projectiles = this.projectiles.filter(p => {
      if (!p.isPlayer && p.mesh.position.z > -25) {
        this.scene.remove(p.mesh);
        this.createExplosionParticles(p.mesh.position, new THREE.Color(0x38bdf8), 10, 0.3);
        return false;
      }
      return true;
    });

    this.events.onMessage('REPULSOR SHOCKWAVE DISCHARGED', undefined, 'info');
  }

  private fireLightning() {
    this.fireCooldownTimer = 0.5;
    this.playerState.energy = Math.max(0, this.playerState.energy - 35);

    soundEngine.playLightning();
    this.triggerScreenShake(0.5);

    // Branching electric bolt striking target
    const targetPos = this.lockedTarget ? this.lockedTarget.mesh.position : this.reticle3DPos;
    const startPos = new THREE.Vector3((Math.random() - 0.5) * 10, 20, targetPos.z);

    const points: THREE.Vector3[] = [];
    const segments = 10;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const pos = startPos.clone().lerp(targetPos, t);
      if (i > 0 && i < segments) {
        pos.x += (Math.random() - 0.5) * 2.5;
        pos.y += (Math.random() - 0.5) * 2.5;
      }
      points.push(pos);
    }

    const boltGeo = new THREE.BufferGeometry().setFromPoints(points);
    const boltMat = new THREE.LineBasicMaterial({
      color: 0xec4899,
      linewidth: 3,
      blending: THREE.AdditiveBlending,
    });
    const lightning = new THREE.Line(boltGeo, boltMat);
    this.scene.add(lightning);

    setTimeout(() => {
      this.scene.remove(lightning);
      boltGeo.dispose();
      boltMat.dispose();
    }, 180);

    // Direct target damage & chain to nearby enemies
    this.enemies.forEach(enemy => {
      const dist = enemy.mesh.position.distanceTo(targetPos);
      if (dist < 12) {
        this.damageEnemy(enemy, 190, true);
        this.createExplosionParticles(enemy.mesh.position, new THREE.Color(0xec4899), 20, 0.6);
      }
    });

    this.events.onMessage('LIGHTNING STRIKE HIT', undefined, 'info');
  }

  private triggerCosmicBreaker() {
    this.playerState.isUltimateActive = true;
    this.playerState.energy = 0;
    soundEngine.playCosmicBreaker();

    // Cinematic slow motion
    this.timeScale = 0.25;
    this.slowMoDuration = 1.4;
    this.triggerScreenShake(1.0);

    this.events.onMessage('COSMIC BREAKER DETONATED', 'ANNIHILATING ENEMY MATRIX', 'critical');

    // Massive energy wave expanding across the screen
    const waveGeo = new THREE.RingGeometry(1, 25, 48);
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const wave = new THREE.Mesh(waveGeo, waveMat);
    wave.position.set(0, 0, -5);
    this.scene.add(wave);

    this.projectiles.push({
      mesh: wave,
      velocity: new THREE.Vector3(0, 0, -40),
      damage: 800,
      isPlayer: true,
      life: 0,
      maxLife: 2.2,
      radius: 30.0,
    });

    setTimeout(() => {
      this.playerState.isUltimateActive = false;
    }, 3000);
  }

  // --- Target Locking & HUD Projection ---

  private updateTargetLocking() {
    let closestEnemy: EnemyInstance | null = null;
    let minDistance = Infinity;

    const targetEntities: TargetEntity[] = [];

    this.enemies.forEach(enemy => {
      // Project 3D pos to 2D screen coordinate
      const screenPos = enemy.mesh.position.clone().project(this.camera);
      const distToAim = Math.hypot(
        screenPos.x - (this.lastHandState ? this.lastHandState.aimPosition.x : 0),
        screenPos.y - (this.lastHandState ? this.lastHandState.aimPosition.y : 0)
      );

      if (distToAim < 0.35 && distToAim < minDistance && enemy.mesh.position.z < -2) {
        minDistance = distToAim;
        closestEnemy = enemy;
      }

      targetEntities.push({
        id: enemy.id,
        type: enemy.type,
        position: { x: enemy.mesh.position.x, y: enemy.mesh.position.y, z: enemy.mesh.position.z },
        screenPos: { x: screenPos.x, y: screenPos.y },
        health: enemy.health,
        maxHealth: enemy.maxHealth,
        shield: enemy.shield,
        maxShield: enemy.maxShield,
        distance: Math.round(Math.abs(enemy.mesh.position.z)),
        isLocked: this.lockedTarget?.id === enemy.id,
        hasWeakPoint: enemy.hasWeakPoint,
        weakPointExposed: enemy.weakPointExposed,
      });
    });

    if (closestEnemy && closestEnemy !== this.lockedTarget) {
      this.lockedTarget = closestEnemy;
      soundEngine.playTargetLock();
    } else if (!closestEnemy && minDistance > 0.45) {
      this.lockedTarget = null;
    }

    const lockedEntity = targetEntities.find(t => t.id === this.lockedTarget?.id) || null;
    this.events.onTargetsUpdate(targetEntities, lockedEntity);
  }

  // --- Combat Damage & Explosions ---

  private damageEnemy(enemy: EnemyInstance, damage: number, isCritical: boolean = false) {
    if (isCritical) {
      soundEngine.playCriticalHit();
      this.gameStats.precisionHits++;
      this.events.onMessage('CRITICAL HIT', '+50 PRECISION BONUS', 'success');
      damage *= 1.5;
    }

    // Shield absorption first
    if (enemy.shield > 0) {
      enemy.shield -= damage;
      if (enemy.shield < 0) {
        enemy.health += enemy.shield;
        enemy.shield = 0;
      }
    } else {
      enemy.health -= damage;
    }

    // Floating combat score & energy gain
    this.playerState.energy = Math.min(100, this.playerState.energy + (isCritical ? 8 : 4));
    this.gameStats.score += isCritical ? 150 : 100;
    this.gameStats.combo++;
    if (this.gameStats.combo > this.gameStats.maxCombo) {
      this.gameStats.maxCombo = this.gameStats.combo;
    }

    // Death check
    if (enemy.health <= 0) {
      this.destroyEnemy(enemy);
    }
  }

  private destroyEnemy(enemy: EnemyInstance) {
    soundEngine.playExplosion(enemy.type === 'TANK' || enemy.type === 'MOTHERSHIP');
    this.gameStats.aliensDestroyed++;
    this.createExplosionParticles(
      enemy.mesh.position,
      enemy.type === 'TANK' ? new THREE.Color(0xf59e0b) : new THREE.Color(0x38bdf8),
      enemy.type === 'TANK' ? 60 : 35,
      0.8
    );

    this.scene.remove(enemy.mesh);
    this.enemies = this.enemies.filter(e => e.id !== enemy.id);
    if (this.lockedTarget?.id === enemy.id) {
      this.lockedTarget = null;
    }

    // Boss death check
    if (enemy.type === 'MOTHERSHIP') {
      this.isBossFight = false;
      this.bossEnemy = null;
      this.events.onMessage('MOTHERSHIP DESTROYED', 'SECTOR PURGED OF ALIEN HOSTILES', 'success');
      setTimeout(() => {
        this.events.onMissionComplete(this.gameStats);
      }, 1500);
    } else if (this.enemies.length === 0 && !this.isBossFight) {
      // Wave cleared
      this.currentWaveIndex++;
      setTimeout(() => {
        this.spawnNextWave();
      }, 1000);
    }
  }

  private createExplosionParticles(position: THREE.Vector3, color: THREE.Color, count: number, maxSpeed: number) {
    for (let i = 0; i < count; i++) {
      const speed = Math.random() * maxSpeed;
      const angleTheta = Math.random() * Math.PI * 2;
      const anglePhi = Math.random() * Math.PI;

      this.particles.push({
        position: position.clone(),
        velocity: new THREE.Vector3(
          Math.sin(anglePhi) * Math.cos(angleTheta) * speed,
          Math.sin(anglePhi) * Math.sin(angleTheta) * speed,
          Math.cos(anglePhi) * speed
        ),
        color: color.clone(),
        size: 0.3 + Math.random() * 0.5,
        life: 0,
        maxLife: 0.6 + Math.random() * 0.8,
        alpha: 1.0,
      });
    }
  }

  private triggerScreenShake(intensity: number) {
    if (!this.settings.screenShake) return;
    this.events.onScreenShake(intensity);
  }

  // --- Animation & Physics Tick ---

  private animate = () => {
    if (!this.isRunning) return;
    this.animationFrameId = requestAnimationFrame(this.animate);

    if (this.isPaused) return;

    // Time Dilation / Slow Motion
    let dt = 0.016 * this.timeScale;
    if (this.slowMoDuration > 0) {
      this.slowMoDuration -= 0.016;
      if (this.slowMoDuration <= 0) {
        this.timeScale = 1.0;
      }
    }

    this.gameStats.survivalTime += dt;
    if (this.fireCooldownTimer > 0) {
      this.fireCooldownTimer -= dt;
    }

    // Slowly regenerate energy and shield
    this.playerState.energy = Math.min(100, this.playerState.energy + dt * 2.5);
    this.playerState.isUltimateReady = this.playerState.energy >= 100;
    if (this.playerState.shield < this.playerState.maxShield) {
      this.playerState.shield = Math.min(this.playerState.maxShield, this.playerState.shield + dt * 1.5);
    }

    // 1. Update Space Dust Particles
    if (this.spaceDustPoints) {
      const positions = this.spaceDustPoints.geometry.attributes.position.array as Float32Array;
      for (let i = 2; i < positions.length; i += 3) {
        positions[i] += dt * 20;
        if (positions[i] > 5) {
          positions[i] = -120;
        }
      }
      this.spaceDustPoints.geometry.attributes.position.needsUpdate = true;
    }

    // 2. Update Enemies AI & Movement
    this.enemies.forEach(enemy => {
      enemy.timeAlive += dt;

      // Rotation
      enemy.mesh.rotation.x += enemy.rotationSpeed.x * dt;
      enemy.mesh.rotation.y += enemy.rotationSpeed.y * dt;
      enemy.mesh.rotation.z += enemy.rotationSpeed.z * dt;

      // Approach target pos
      const currentPos = enemy.mesh.position;
      const targetPos = enemy.targetPos.clone().add(enemy.formationOffset);
      currentPos.lerp(targetPos, dt * 1.2);

      // Sinusoidal hover drift
      currentPos.x += Math.sin(enemy.timeAlive * 2 + enemy.mesh.id) * dt * 1.5;
      currentPos.y += Math.cos(enemy.timeAlive * 1.5 + enemy.mesh.id) * dt * 1.0;

      // Fire weapon at player
      enemy.fireCooldown -= dt;
      if (enemy.fireCooldown <= 0 && currentPos.z > -50 && currentPos.z < -5) {
        this.enemyFireWeapon(enemy);
        enemy.fireCooldown = 3.0 + Math.random() * 4.0;
      }
    });

    // 3. Update Projectiles
    this.projectiles = this.projectiles.filter(proj => {
      proj.life += dt;
      if (proj.life >= proj.maxLife) {
        this.scene.remove(proj.mesh);
        return false;
      }

      proj.mesh.position.addScaledVector(proj.velocity, dt);

      // Ring scale expansion for shockwave
      if (proj.weaponType === 'SHOCKWAVE' || proj.radius > 15) {
        proj.mesh.scale.multiplyScalar(1.0 + dt * 3.5);
      }

      // Check Collisions
      if (proj.isPlayer) {
        // Player projectile hitting enemy
        for (const enemy of this.enemies) {
          const dist = proj.mesh.position.distanceTo(enemy.mesh.position);
          if (dist < proj.radius + 1.2) {
            this.damageEnemy(enemy, proj.damage, dist < 0.6 && enemy.hasWeakPoint);
            this.createExplosionParticles(proj.mesh.position, new THREE.Color(0x38bdf8), 15, 0.4);
            if (proj.weaponType !== 'SHOCKWAVE') {
              this.scene.remove(proj.mesh);
              return false;
            }
          }
        }
      } else {
        // Enemy projectile hitting player or shield
        const playerShieldPos = this.playerShieldMesh?.position || new THREE.Vector3(0, 0, -2);
        const distToShield = proj.mesh.position.distanceTo(playerShieldPos);

        if (this.playerState.shieldActive && distToShield < 3.2 && proj.mesh.position.z > -3.5) {
          // Blocked by shield!
          soundEngine.playShieldHit();
          this.playerState.shield = Math.max(0, this.playerState.shield - 12);
          this.createExplosionParticles(proj.mesh.position, new THREE.Color(0x06b6d4), 20, 0.6);
          this.scene.remove(proj.mesh);
          return false;
        } else if (proj.mesh.position.z >= 2.0) {
          // Hit player hull!
          this.takePlayerDamage(proj.damage);
          this.scene.remove(proj.mesh);
          return false;
        }
      }

      return true;
    });

    // 4. Update Particle System
    if (this.particlePoints) {
      const positions = this.particleGeometry.attributes.position.array as Float32Array;
      const colors = this.particleGeometry.attributes.color.array as Float32Array;
      let pIdx = 0;

      this.particles = this.particles.filter(p => {
        p.life += dt;
        if (p.life >= p.maxLife) return false;

        p.position.addScaledVector(p.velocity, dt);
        p.alpha = 1.0 - p.life / p.maxLife;

        if (pIdx < 600) {
          positions[pIdx * 3] = p.position.x;
          positions[pIdx * 3 + 1] = p.position.y;
          positions[pIdx * 3 + 2] = p.position.z;

          colors[pIdx * 3] = p.color.r * p.alpha;
          colors[pIdx * 3 + 1] = p.color.g * p.alpha;
          colors[pIdx * 3 + 2] = p.color.b * p.alpha;
          pIdx++;
        }
        return true;
      });

      // Clear remaining buffer
      for (let i = pIdx; i < 600; i++) {
        positions[i * 3] = 0;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = 1000;
      }

      this.particleGeometry.attributes.position.needsUpdate = true;
      this.particleGeometry.attributes.color.needsUpdate = true;
    }

    // 5. Render Scene
    if (this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }

    // 6. Notify React state updates
    this.events.onPlayerUpdate({ ...this.playerState });
    this.events.onStatsUpdate({ ...this.gameStats });
  };

  private enemyFireWeapon(enemy: EnemyInstance) {
    const plasmaGeo = new THREE.SphereGeometry(0.35, 8, 8);
    const plasmaMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      blending: THREE.AdditiveBlending,
    });
    const bolt = new THREE.Mesh(plasmaGeo, plasmaMat);
    bolt.position.copy(enemy.mesh.position);

    // Aim toward player camera
    const target = new THREE.Vector3((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2, 2);
    const velocity = target.sub(enemy.mesh.position).normalize().multiplyScalar(22);

    this.scene.add(bolt);

    this.projectiles.push({
      mesh: bolt,
      velocity,
      damage: 18,
      isPlayer: false,
      life: 0,
      maxLife: 4.0,
      radius: 0.6,
    });
  }

  private takePlayerDamage(damage: number) {
    this.gameStats.damageTaken += damage;
    this.gameStats.combo = 0;
    this.triggerScreenShake(0.7);
    soundEngine.playExplosion(false);

    if (this.playerState.shield > 0) {
      this.playerState.shield -= damage;
      if (this.playerState.shield < 0) {
        this.playerState.health += this.playerState.shield;
        this.playerState.shield = 0;
      }
    } else {
      this.playerState.health -= damage;
    }

    this.events.onMessage('HULL DAMAGE TAKEN', 'SHIELD BREACHED', 'critical');

    if (this.playerState.health <= 0) {
      this.events.onGameOver(this.gameStats);
    }
  }

  private clearCombatEntities() {
    this.enemies.forEach(e => this.scene.remove(e.mesh));
    this.enemies = [];
    this.projectiles.forEach(p => this.scene.remove(p.mesh));
    this.projectiles = [];
    this.particles = [];
  }

  private handleResize = () => {
    if (!this.container || !this.renderer) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  public setPaused(paused: boolean) {
    this.isPaused = paused;
  }

  public updateSettings(settings: GameSettings) {
    this.settings = settings;
    if (this.spaceDustPoints) {
      this.spaceDustPoints.visible = settings.graphicsQuality !== 'LOW';
    }
  }

  public destroy() {
    this.isRunning = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('resize', this.handleResize);

    this.clearCombatEntities();
    if (this.renderer && this.renderer.domElement && this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
  }
}
