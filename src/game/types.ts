export const ARENA_WIDTH = 900;
export const ARENA_HEIGHT = 680;
export const PADDLE_Y = ARENA_HEIGHT - 48;
export const BASE_PADDLE_WIDTH = 128;
export const WIDE_PADDLE_WIDTH = 188;
export const PADDLE_HEIGHT = 16;
export const BALL_RADIUS = 8;
export const MAX_LIVES = 5;
export const INITIAL_LIVES = 3;

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'STAGE_CLEAR' | 'GAME_OVER';

export type BrickKind = 'NORMAL' | 'ARMORED' | 'EXPLOSIVE' | 'STEEL';

export type PowerUpType = 'MULTIBALL' | 'LASER' | 'WIDE' | 'PIERCE' | 'SHIELD';

export type BossArchetype = 'AEGIS_SENTINEL' | 'PRISM_HYDRA' | 'OVERLORD_CORE';

export interface Ball {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  stuckToPaddle: boolean;
  paddleOffset: number;
  pierceTimer: number;
  trail: Array<{ x: number; y: number }>;
  squashX: number;
  squashY: number;
}

export interface Paddle {
  x: number;
  y: number;
  width: number;
  targetWidth: number;
  height: number;
  vx: number;
  laserTimer: number;
  wideTimer: number;
  laserCooldown: number;
  recoilY: number;
  hitFlash: number;
  invulnTimer: number;
}

export interface Brick {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  kind: BrickKind;
  color: string;
  points: number;
  hitFlash: number;
  scalePulse: number;
}

export interface PowerUp {
  id: number;
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
  type: PowerUpType;
  color: string;
  label: string;
  pulsePhase: number;
}

export interface LaserBolt {
  id: number;
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
  active: boolean;
}

export interface BossShieldNode {
  id: number;
  angle: number;
  orbitRadiusX: number;
  orbitRadiusY: number;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
}

export interface BossProjectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

export interface BossBeam {
  id: number;
  x: number;
  width: number;
  telegraphTimer: number;
  activeTimer: number;
  maxTelegraph: number;
  maxActive: number;
  dealtDamage: boolean;
}

export interface Boss {
  name: string;
  archetype: BossArchetype;
  x: number;
  y: number;
  vx: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  phase: 1 | 2;
  hitFlash: number;
  attackTimer: number;
  reinforceTimer: number;
  orbitAngle: number;
  shields: BossShieldNode[];
  warningTimer: number;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'SPARK' | 'SHARD' | 'RING';
  rotation: number;
  vRot: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface HudSnapshot {
  score: number;
  highScore: number;
  stage: number;
  lives: number;
  combo: number;
  maxCombo: number;
  bricksDestroyed: number;
  ballsCount: number;
  isBossStage: boolean;
  bossName: string | null;
  bossHp: number;
  bossMaxHp: number;
  bossPhase: 1 | 2;
  laserRemaining: number;
  wideRemaining: number;
  pierceRemaining: number;
  waitingToLaunch: boolean;
  stageBonus: number;
}

export interface LeaderboardEntry {
  id: string;
  callsign: string;
  score: number;
  stage: number;
  maxCombo: number;
  bricksDestroyed: number;
  dateIso: string;
}
