import { MissionConfig } from '../types';

export const MISSIONS: MissionConfig[] = [
  {
    id: 1,
    name: 'MISSION 01: FIRST CONTACT',
    codename: 'OPERATION AEGIS',
    description: 'Initial vanguard scout ships detected breaking through orbital perimeter.',
    briefing: [
      'Unknown alien reconnaissance craft have entered low-orbit trajectory.',
      'Defensive automated grid offline. Hand weapon interface connected.',
      'Use POINT to aim and PINCH to eliminate hostile scouts.'
    ],
    targetScore: 2500,
    enemyWaves: [
      { scouts: 3, strikers: 0, tanks: 0, swarms: 0, shielded: 0, hasBoss: false },
      { scouts: 4, strikers: 1, tanks: 0, swarms: 0, shielded: 0, hasBoss: false },
      { scouts: 5, strikers: 2, tanks: 0, swarms: 0, shielded: 0, hasBoss: false },
    ],
  },
  {
    id: 2,
    name: 'MISSION 02: INVASION',
    codename: 'OPERATION THUNDERBOLT',
    description: 'Heavy striker assault wings approaching atmospheric entry.',
    briefing: [
      'Striker heavy assault wings detected in combat formation.',
      'Armored nacelles fire concentrated plasma bursts.',
      'Deploy OPEN PALM Energy Shield to deflect incoming plasma bolts.'
    ],
    targetScore: 5000,
    enemyWaves: [
      { scouts: 4, strikers: 2, tanks: 0, swarms: 0, shielded: 0, hasBoss: false },
      { scouts: 3, strikers: 4, tanks: 0, swarms: 1, shielded: 0, hasBoss: false },
      { scouts: 5, strikers: 5, tanks: 0, swarms: 1, shielded: 0, hasBoss: false },
    ],
  },
  {
    id: 3,
    name: 'MISSION 03: SWARM MATRIX',
    codename: 'OPERATION HIVEMIND',
    description: 'High-density micro-drone swarm detected sweeping through sector.',
    briefing: [
      'Dense agile micro-drone swarm moving in synchronous sinusoidal waves.',
      'Single-target fire ineffective against clustered swarms.',
      'Execute PALM PUSH for Repulsor Shockwave or TWO-HAND GATHER for Plasma Cannon.'
    ],
    targetScore: 8000,
    enemyWaves: [
      { scouts: 2, strikers: 1, tanks: 0, swarms: 2, shielded: 0, hasBoss: false },
      { scouts: 4, strikers: 3, tanks: 0, swarms: 3, shielded: 0, hasBoss: false },
      { scouts: 6, strikers: 4, tanks: 0, swarms: 4, shielded: 1, hasBoss: false },
    ],
  },
  {
    id: 4,
    name: 'MISSION 04: ELITE DREADNOUGHT',
    codename: 'OPERATION SIEGEBREAKER',
    description: 'Heavily armored dreadnought tanks and shielded cruisers approaching.',
    briefing: [
      'Heavy tank class vessels equipped with kinetic plating and glowing power cores.',
      'Target vulnerable core weak points for CRITICAL hits.',
      'Execute quick downward swipe for LIGHTNING STRIKES on shielded targets.'
    ],
    targetScore: 12000,
    enemyWaves: [
      { scouts: 3, strikers: 2, tanks: 1, swarms: 1, shielded: 1, hasBoss: false },
      { scouts: 4, strikers: 4, tanks: 2, swarms: 2, shielded: 2, hasBoss: false },
      { scouts: 5, strikers: 5, tanks: 3, swarms: 2, shielded: 3, hasBoss: false },
    ],
  },
  {
    id: 5,
    name: 'MISSION 05: ALIEN MOTHERSHIP',
    codename: 'OPERATION DOOMSDAY',
    description: 'Massive flagship mothership detected. Decisive battle for sector survival.',
    briefing: [
      'Colossal mothership entering combat sector with rotating gravity rings.',
      'Multi-phase boss confrontation with drone swarms, plasma barrages, and invulnerable barriers.',
      'Charge ENERGY to 100% and spread both hands for COSMIC BREAKER ultimate.'
    ],
    targetScore: 20000,
    enemyWaves: [
      { scouts: 4, strikers: 3, tanks: 1, swarms: 1, shielded: 1, hasBoss: false },
      { scouts: 0, strikers: 0, tanks: 0, swarms: 0, shielded: 0, hasBoss: true },
    ],
  },
];
