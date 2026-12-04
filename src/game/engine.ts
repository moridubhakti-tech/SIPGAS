import { getBestScore } from './leaderboard';
import {
  allocId,
  buildReinforcementRow,
  buildStage,
  isBossStageNumber,
  NEON_PALETTE,
} from './levels';
import { soundEngine } from './sound';
import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  BALL_RADIUS,
  Ball,
  BASE_PADDLE_WIDTH,
  Boss,
  BossBeam,
  BossProjectile,
  Brick,
  FloatingText,
  GameState,
  HudSnapshot,
  INITIAL_LIVES,
  LaserBolt,
  MAX_LIVES,
  PADDLE_HEIGHT,
  PADDLE_Y,
  Paddle,
  Particle,
  PowerUp,
  PowerUpType,
  WIDE_PADDLE_WIDTH,
} from './types';

const PARTICLE_POOL_SIZE = 280;
const MAX_BALLS = 12;

interface AttractBrick {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  alpha: number;
  phase: number;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onGameStateChange: (nextState: GameState) => void;
}

export class BrickBreakerEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private gameState: GameState = 'TITLE_MENU';

  private score = 0;
  private highScore = 0;
  private stage = 1;
  private lives = INITIAL_LIVES;
  private combo = 0;
  private maxCombo = 0;
  private bricksDestroyed = 0;
  private stageBonus = 0;

  private paddle: Paddle;
  private balls: Ball[] = [];
  private bricks: Brick[] = [];
  private powerUps: PowerUp[] = [];
  private lasers: LaserBolt[] = [];
  private boss: Boss | null = null;
  private bossProjectiles: BossProjectile[] = [];
  private bossBeams: BossBeam[] = [];
  private floatingTexts: FloatingText[] = [];
  private particles: Particle[] = [];
  private attractBricks: AttractBrick[] = [];

  private shakeMagnitude = 0;
  private hitstopTimer = 0;
  private flashOverlayAlpha = 0;
  private flashOverlayColor = '#FFFFFF';
  private stageClearTimer = 0;
  private hudSyncTimer = 0;
  private elapsedTime = 0;
  private reducedMotion = false;

  // Input tracking
  private heldKeys = new Set<string>();
  private pointerActive = false;
  private pointerDown = false;
  private pointerArenaX = ARENA_WIDTH / 2;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      throw new Error('Could not initialize 2D canvas context.');
    }
    this.ctx = context;
    this.callbacks = callbacks;
    this.highScore = getBestScore();

    if (typeof window !== 'undefined' && window.matchMedia) {
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    this.paddle = this.createInitialPaddle();
    this.initParticlePool();
    this.initAttractScene();
    this.resizeCanvas();
  }

  private createInitialPaddle(): Paddle {
    return {
      x: ARENA_WIDTH / 2 - BASE_PADDLE_WIDTH / 2,
      y: PADDLE_Y,
      width: BASE_PADDLE_WIDTH,
      targetWidth: BASE_PADDLE_WIDTH,
      height: PADDLE_HEIGHT,
      vx: 0,
      laserTimer: 0,
      wideTimer: 0,
      laserCooldown: 0,
      recoilY: 0,
      hitFlash: 0,
      invulnTimer: 0,
    };
  }

  private initParticlePool(): void {
    this.particles = [];
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 3,
        life: 0,
        maxLife: 0.4,
        color: '#00F0FF',
        kind: 'SPARK',
        rotation: 0,
        vRot: 0,
      });
    }
  }

  private initAttractScene(): void {
    this.attractBricks = [];
    const cols = 10;
    const rows = 5;
    const bw = 70;
    const bh = 18;
    const gap = 10;
    const sx = (ARENA_WIDTH - (cols * bw + (cols - 1) * gap)) / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        this.attractBricks.push({
          x: sx + c * (bw + gap),
          y: 96 + r * (bh + 10),
          w: bw,
          h: bh,
          color: NEON_PALETTE[(r + c) % NEON_PALETTE.length],
          alpha: 0.14 + ((r + c) % 3) * 0.05,
          phase: r * 0.55 + c * 0.35,
        });
      }
    }
  }

  public resizeCanvas(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = ARENA_WIDTH * dpr;
    this.canvas.height = ARENA_HEIGHT * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.clearInputs();
  }

  public clearInputs(): void {
    this.heldKeys.clear();
    this.pointerDown = false;
  }

  public refreshHighScore(): void {
    this.highScore = Math.max(this.highScore, getBestScore());
    this.emitHud();
  }

  public getState(): GameState {
    return this.gameState;
  }

  public startNewGame(): void {
    soundEngine.unlock();
    this.score = 0;
    this.highScore = Math.max(this.highScore, getBestScore());
    this.stage = 1;
    this.lives = INITIAL_LIVES;
    this.combo = 0;
    this.maxCombo = 0;
    this.bricksDestroyed = 0;
    this.stageBonus = 0;
    this.paddle = this.createInitialPaddle();
    this.clearParticles();
    this.floatingTexts = [];

    this.loadStage(1);
    this.setGameState('PLAYING');
    this.emitHud();
  }

  public setGameState(next: GameState): void {
    if (this.gameState === next) return;
    this.gameState = next;
    if (next === 'PAUSED' || next === 'GAME_OVER' || next === 'TITLE_MENU') {
      this.clearInputs();
    }
    this.callbacks.onGameStateChange(next);
    this.emitHud();
  }

  public togglePause(): void {
    if (this.gameState === 'PLAYING') {
      this.setGameState('PAUSED');
    } else if (this.gameState === 'PAUSED') {
      this.lastTimestamp = performance.now();
      this.setGameState('PLAYING');
    }
  }

  public returnToTitle(): void {
    this.clearParticles();
    this.floatingTexts = [];
    this.powerUps = [];
    this.lasers = [];
    this.bossProjectiles = [];
    this.bossBeams = [];
    this.boss = null;
    this.setGameState('TITLE_MENU');
  }

  public advanceToNextStage(): void {
    if (this.gameState !== 'STAGE_CLEAR') return;
    this.stage += 1;
    this.loadStage(this.stage);
    this.setGameState('PLAYING');
    this.emitHud();
  }

  private loadStage(stageNum: number): void {
    const built = buildStage(stageNum);
    this.bricks = built.bricks;
    this.boss = built.boss;
    this.powerUps = [];
    this.lasers = [];
    this.bossProjectiles = [];
    this.bossBeams = [];
    this.combo = 0;

    // Reset paddle position & timers cleanly between stages while preserving wide/laser?
    // Resetting powerups per stage keeps boss openings balanced, or keep brief carryover:
    this.paddle.width = BASE_PADDLE_WIDTH;
    this.paddle.targetWidth = BASE_PADDLE_WIDTH;
    this.paddle.laserTimer = 0;
    this.paddle.wideTimer = 0;
    this.paddle.x = Math.min(
      Math.max(this.paddle.x, 12),
      ARENA_WIDTH - 12 - this.paddle.width
    );

    this.spawnAnchoredBall();

    if (this.boss) {
      soundEngine.playBossWarning();
      this.addFloatingText(ARENA_WIDTH / 2, ARENA_HEIGHT / 2 - 20, `BOSS: ${this.boss.name}`, '#FF2A85');
    }
  }

  private spawnAnchoredBall(): void {
    const speed = this.getTargetBallSpeed();
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.28;
    this.balls = [
      {
        id: allocId(),
        x: this.paddle.x + this.paddle.width / 2,
        y: this.paddle.y - BALL_RADIUS - 1,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: BALL_RADIUS,
        stuckToPaddle: true,
        paddleOffset: 0,
        pierceTimer: 0,
        trail: [],
        squashX: 1,
        squashY: 1,
      },
    ];
  }

  private getTargetBallSpeed(): number {
    return 490 + Math.min((this.stage - 1) * 18, 220);
  }

  // Input handlers
  public handleKeyDown(code: string): void {
    soundEngine.unlock();
    this.heldKeys.add(code);

    if (this.gameState === 'PLAYING') {
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        this.launchAnchoredBalls();
      }
    }
  }

  public handleKeyUp(code: string): void {
    this.heldKeys.delete(code);
  }

  public handlePointerMove(clientX: number): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const normX = (clientX - rect.left) / rect.width;
    this.pointerArenaX = Math.max(0, Math.min(ARENA_WIDTH, normX * ARENA_WIDTH));
    this.pointerActive = true;
  }

  public handlePointerDown(clientX: number): void {
    soundEngine.unlock();
    this.handlePointerMove(clientX);
    this.pointerDown = true;
    if (this.gameState === 'PLAYING') {
      this.launchAnchoredBalls();
    }
  }

  public handlePointerUp(): void {
    this.pointerDown = false;
  }

  public launchAnchoredBalls(): void {
    let launched = false;
    for (const ball of this.balls) {
      if (ball.stuckToPaddle) {
        ball.stuckToPaddle = false;
        const speed = this.getTargetBallSpeed();
        const offsetFactor = Math.max(-0.6, Math.min(0.6, ball.paddleOffset / (this.paddle.width / 2)));
        const angle = -Math.PI / 2 + offsetFactor * 0.55 + (this.paddle.vx * 0.00025);
        ball.vx = Math.cos(angle) * speed;
        ball.vy = Math.sin(angle) * speed;
        launched = true;
      }
    }
    if (launched) {
      soundEngine.playPaddleHit(0);
      this.emitHud();
    }
  }

  // Main update loop
  private update(dt: number): void {
    this.elapsedTime += dt;

    if (this.gameState === 'TITLE_MENU') {
      this.updateParticles(dt);
      return;
    }

    if (this.gameState === 'PAUSED' || this.gameState === 'GAME_OVER') {
      return;
    }

    if (this.gameState === 'STAGE_CLEAR') {
      this.updateParticles(dt);
      this.updateFloatingTexts(dt);
      this.decayEffects(dt);
      this.stageClearTimer -= dt;
      if (this.stageClearTimer <= 0) {
        this.advanceToNextStage();
      }
      return;
    }

    // PLAYING state
    this.decayEffects(dt);
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    this.updatePaddle(dt);
    this.updateLasers(dt);
    this.updatePowerUps(dt);
    this.updateBricksAnimation(dt);
    this.updateBoss(dt);
    this.updateBallsSubstepped(dt);

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.08) {
      this.hudSyncTimer = 0;
      this.emitHud();
    }
  }

  private decayEffects(dt: number): void {
    if (this.shakeMagnitude > 0) {
      this.shakeMagnitude = Math.max(0, this.shakeMagnitude - dt * 36);
    }
    if (this.flashOverlayAlpha > 0) {
      this.flashOverlayAlpha = Math.max(0, this.flashOverlayAlpha - dt * 2.8);
    }
  }

  private updatePaddle(dt: number): void {
    const prevX = this.paddle.x;

    // Smooth width interpolation
    this.paddle.targetWidth = this.paddle.wideTimer > 0 ? WIDE_PADDLE_WIDTH : BASE_PADDLE_WIDTH;
    const oldWidth = this.paddle.width;
    this.paddle.width += (this.paddle.targetWidth - this.paddle.width) * Math.min(1, dt * 14);
    this.paddle.x -= (this.paddle.width - oldWidth) / 2;

    if (this.paddle.wideTimer > 0) {
      this.paddle.wideTimer = Math.max(0, this.paddle.wideTimer - dt);
    }
    if (this.paddle.laserTimer > 0) {
      this.paddle.laserTimer = Math.max(0, this.paddle.laserTimer - dt);
    }
    if (this.paddle.laserCooldown > 0) {
      this.paddle.laserCooldown = Math.max(0, this.paddle.laserCooldown - dt);
    }
    if (this.paddle.invulnTimer > 0) {
      this.paddle.invulnTimer = Math.max(0, this.paddle.invulnTimer - dt);
    }
    if (this.paddle.hitFlash > 0) {
      this.paddle.hitFlash = Math.max(0, this.paddle.hitFlash - dt * 6);
    }
    if (this.paddle.recoilY > 0) {
      this.paddle.recoilY = Math.max(0, this.paddle.recoilY - dt * 32);
    }

    const leftHeld = this.heldKeys.has('ArrowLeft') || this.heldKeys.has('KeyA');
    const rightHeld = this.heldKeys.has('ArrowRight') || this.heldKeys.has('KeyD');
    const dir = (rightHeld ? 1 : 0) - (leftHeld ? 1 : 0);

    if (dir !== 0) {
      this.pointerActive = false;
      const moveSpeed = 980;
      this.paddle.x += dir * moveSpeed * dt;
    } else if (this.pointerActive) {
      const desiredX = this.pointerArenaX - this.paddle.width / 2;
      const diff = desiredX - this.paddle.x;
      this.paddle.x += diff * Math.min(1, dt * 38);
    }

    const minX = 12;
    const maxX = ARENA_WIDTH - 12 - this.paddle.width;
    this.paddle.x = Math.max(minX, Math.min(maxX, this.paddle.x));
    this.paddle.vx = dt > 0 ? (this.paddle.x - prevX) / dt : 0;

    // Fire lasers while laser powerup is active and fire input is held
    const firingHeld =
      this.heldKeys.has('Space') ||
      this.heldKeys.has('ArrowUp') ||
      this.heldKeys.has('KeyW') ||
      this.pointerDown;

    if (this.paddle.laserTimer > 0 && firingHeld && this.paddle.laserCooldown <= 0) {
      this.fireLasers();
    }
  }

  private fireLasers(): void {
    this.paddle.laserCooldown = 0.21;
    this.paddle.recoilY = Math.max(this.paddle.recoilY, 3);
    const leftX = this.paddle.x + 12;
    const rightX = this.paddle.x + this.paddle.width - 16;
    const y = this.paddle.y - 10;

    this.lasers.push(
      { id: allocId(), x: leftX, y, vy: -920, width: 4, height: 18, active: true },
      { id: allocId(), x: rightX, y, vy: -920, width: 4, height: 18, active: true }
    );
    soundEngine.playLaserFire();
    this.spawnBurst(leftX + 2, y, '#FF2A85', 3, 'SPARK');
    this.spawnBurst(rightX + 2, y, '#FF2A85', 3, 'SPARK');
  }

  private updateLasers(dt: number): void {
    for (const bolt of this.lasers) {
      if (!bolt.active) continue;
      bolt.y += bolt.vy * dt;
      if (bolt.y + bolt.height < 0) {
        bolt.active = false;
        continue;
      }

      // Check bricks
      for (const brick of this.bricks) {
        if (brick.hp <= 0) continue;
        if (
          bolt.x < brick.x + brick.width &&
          bolt.x + bolt.width > brick.x &&
          bolt.y < brick.y + brick.height &&
          bolt.y + bolt.height > brick.y
        ) {
          bolt.active = false;
          this.damageBrick(brick, 1, bolt.x + bolt.width / 2, bolt.y);
          break;
        }
      }
      if (!bolt.active) continue;

      // Check boss shields
      if (this.boss && this.boss.hp > 0) {
        for (const shield of this.boss.shields) {
          if (shield.hp <= 0) continue;
          const dx = bolt.x + bolt.width / 2 - shield.x;
          const dy = bolt.y - shield.y;
          if (dx * dx + dy * dy <= (shield.radius + 4) * (shield.radius + 4)) {
            bolt.active = false;
            this.damageBossShield(shield, 1);
            break;
          }
        }
      }
      if (!bolt.active) continue;

      // Check boss core
      if (this.boss && this.boss.hp > 0) {
        const bx = this.boss.x - this.boss.width / 2;
        const by = this.boss.y - this.boss.height / 2;
        if (
          bolt.x < bx + this.boss.width &&
          bolt.x + bolt.width > bx &&
          bolt.y < by + this.boss.height &&
          bolt.y + bolt.height > by
        ) {
          bolt.active = false;
          this.damageBossCore(1, bolt.x + bolt.width / 2, bolt.y);
        }
      }
    }

    this.lasers = this.lasers.filter((b) => b.active);
  }

  private updatePowerUps(dt: number): void {
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const pu = this.powerUps[i];
      pu.y += pu.vy * dt;
      pu.pulsePhase += dt * 6;

      // Check paddle catch
      if (
        pu.x + pu.width / 2 >= this.paddle.x &&
        pu.x - pu.width / 2 <= this.paddle.x + this.paddle.width &&
        pu.y + pu.height / 2 >= this.paddle.y &&
        pu.y - pu.height / 2 <= this.paddle.y + this.paddle.height
      ) {
        this.applyPowerUp(pu);
        this.powerUps.splice(i, 1);
        continue;
      }

      if (pu.y - pu.height > ARENA_HEIGHT) {
        this.powerUps.splice(i, 1);
      }
    }
  }

  private applyPowerUp(pu: PowerUp): void {
    soundEngine.playPowerUp(pu.type);
    this.addScore(150);
    this.paddle.hitFlash = 0.8;
    this.spawnBurst(pu.x, pu.y, pu.color, 14, 'SPARK');

    if (pu.type === 'MULTIBALL') {
      const currentBalls = [...this.balls];
      const spawned: Ball[] = [];
      for (const b of currentBalls) {
        if (this.balls.length + spawned.length >= MAX_BALLS) break;
        if (b.stuckToPaddle) {
          b.stuckToPaddle = false;
        }
        const speed = Math.hypot(b.vx, b.vy) || this.getTargetBallSpeed();
        const baseAngle = Math.atan2(b.vy, b.vx);
        const offsets = [-0.42, 0.42];
        for (const off of offsets) {
          if (this.balls.length + spawned.length >= MAX_BALLS) break;
          const a = baseAngle + off;
          let vy = Math.sin(a) * speed;
          if (Math.abs(vy) < speed * 0.28) {
            vy = (vy >= 0 ? 1 : -1) * speed * 0.28;
          }
          spawned.push({
            id: allocId(),
            x: b.x,
            y: b.y,
            vx: Math.cos(a) * speed,
            vy,
            radius: BALL_RADIUS,
            stuckToPaddle: false,
            paddleOffset: 0,
            pierceTimer: b.pierceTimer,
            trail: [],
            squashX: 1.25,
            squashY: 0.75,
          });
        }
      }
      this.balls.push(...spawned);
      this.addFloatingText(pu.x, pu.y - 16, 'MULTI-BALL x3', pu.color);
    } else if (pu.type === 'LASER') {
      this.paddle.laserTimer = 12;
      this.addFloatingText(pu.x, pu.y - 16, 'LASER CANNONS', pu.color);
    } else if (pu.type === 'WIDE') {
      this.paddle.wideTimer = 14;
      this.addFloatingText(pu.x, pu.y - 16, 'WIDE PADDLE', pu.color);
    } else if (pu.type === 'PIERCE') {
      for (const b of this.balls) {
        b.pierceTimer = 8;
      }
      this.addFloatingText(pu.x, pu.y - 16, 'OVERDRIVE PIERCE', pu.color);
    } else if (pu.type === 'SHIELD') {
      if (this.lives < MAX_LIVES) {
        this.lives += 1;
        this.addFloatingText(pu.x, pu.y - 16, '+1 SHIELD', pu.color);
      } else {
        this.addScore(500);
        this.addFloatingText(pu.x, pu.y - 16, 'SHIELD MAX +500', pu.color);
      }
    }

    this.emitHud();
  }

  private updateBricksAnimation(dt: number): void {
    for (const brick of this.bricks) {
      if (brick.hitFlash > 0) {
        brick.hitFlash = Math.max(0, brick.hitFlash - dt * 7);
      }
      if (brick.scalePulse > 0) {
        brick.scalePulse = Math.max(0, brick.scalePulse - dt * 5);
      }
    }
  }

  private updateBoss(dt: number): void {
    const boss = this.boss;
    if (!boss || boss.hp <= 0) return;

    if (boss.warningTimer > 0) {
      boss.warningTimer = Math.max(0, boss.warningTimer - dt);
    }
    if (boss.hitFlash > 0) {
      boss.hitFlash = Math.max(0, boss.hitFlash - dt * 7);
    }

    // Phase 2 transition at 50% HP
    if (boss.phase === 1 && boss.hp <= boss.maxHp * 0.5) {
      boss.phase = 2;
      boss.vx *= 1.25;
      this.triggerShake(11);
      this.hitstopTimer = 0.055;
      this.flashOverlayColor = '#FF2A85';
      this.flashOverlayAlpha = 0.25;
      this.addFloatingText(boss.x, boss.y + 42, 'BOSS PHASE 2 — ENRAGED!', '#FF2A85');
      soundEngine.playBossWarning();

      // Restore shields for phase 2
      for (const s of boss.shields) {
        s.hp = s.maxHp;
        s.hitFlash = 0.6;
      }
    }

    // Lateral sweep movement
    boss.x += boss.vx * dt;
    const margin = boss.width / 2 + 34;
    if (boss.x <= margin) {
      boss.x = margin;
      boss.vx = Math.abs(boss.vx);
    } else if (boss.x >= ARENA_WIDTH - margin) {
      boss.x = ARENA_WIDTH - margin;
      boss.vx = -Math.abs(boss.vx);
    }

    // Orbiting shield nodes
    const orbitSpeed = boss.phase === 2 ? 2.1 : 1.45;
    boss.orbitAngle += orbitSpeed * dt;
    for (const s of boss.shields) {
      if (s.hitFlash > 0) {
        s.hitFlash = Math.max(0, s.hitFlash - dt * 7);
      }
      const ang = s.angle + boss.orbitAngle;
      s.x = boss.x + Math.cos(ang) * s.orbitRadiusX;
      s.y = boss.y + Math.sin(ang) * s.orbitRadiusY;
    }

    // Attack timer
    if (boss.warningTimer <= 0) {
      boss.attackTimer -= dt;
      if (boss.attackTimer <= 0) {
        this.executeBossAttack(boss);
      }

      if (boss.archetype !== 'AEGIS_SENTINEL') {
        boss.reinforceTimer -= dt;
        if (boss.reinforceTimer <= 0) {
          boss.reinforceTimer = boss.phase === 2 ? 9.5 : 13;
          const activeBricks = this.bricks.filter((b) => b.hp > 0).length;
          if (activeBricks < 6) {
            const newRow = buildReinforcementRow(this.stage);
            this.bricks.push(...newRow);
            this.addFloatingText(ARENA_WIDTH / 2, 240, 'BARRIER DEPLOYED', '#00F0FF');
          }
        }
      }
    }

    // Update boss projectiles
    for (let i = this.bossProjectiles.length - 1; i >= 0; i--) {
      const proj = this.bossProjectiles[i];
      proj.x += proj.vx * dt;
      proj.y += proj.vy * dt;

      // Check paddle hit
      if (
        proj.x + proj.radius >= this.paddle.x &&
        proj.x - proj.radius <= this.paddle.x + this.paddle.width &&
        proj.y + proj.radius >= this.paddle.y &&
        proj.y - proj.radius <= this.paddle.y + this.paddle.height
      ) {
        this.bossProjectiles.splice(i, 1);
        this.damagePlayerFromBoss(proj.x, proj.y);
        continue;
      }

      if (proj.y - proj.radius > ARENA_HEIGHT || proj.x < 0 || proj.x > ARENA_WIDTH) {
        this.bossProjectiles.splice(i, 1);
      }
    }

    // Update boss telegraphed beams
    for (let i = this.bossBeams.length - 1; i >= 0; i--) {
      const beam = this.bossBeams[i];
      if (beam.telegraphTimer > 0) {
        beam.telegraphTimer -= dt;
      } else {
        beam.activeTimer -= dt;
        if (!beam.dealtDamage) {
          const halfW = beam.width / 2;
          if (
            this.paddle.x + this.paddle.width > beam.x - halfW &&
            this.paddle.x < beam.x + halfW
          ) {
            beam.dealtDamage = true;
            this.damagePlayerFromBoss(beam.x, this.paddle.y);
          }
        }
        if (beam.activeTimer <= 0) {
          this.bossBeams.splice(i, 1);
        }
      }
    }
  }

  private executeBossAttack(boss: Boss): void {
    const paddleCenterX = this.paddle.x + this.paddle.width / 2;

    if (boss.archetype === 'AEGIS_SENTINEL') {
      boss.attackTimer = boss.phase === 2 ? 2.6 : 3.4;
      // Fire 1 or 2 telegraphed plasma beams
      this.bossBeams.push({
        id: allocId(),
        x: Math.max(60, Math.min(ARENA_WIDTH - 60, paddleCenterX)),
        width: 44,
        telegraphTimer: boss.phase === 2 ? 0.8 : 0.95,
        activeTimer: 0.35,
        maxTelegraph: boss.phase === 2 ? 0.8 : 0.95,
        maxActive: 0.35,
        dealtDamage: false,
      });
      if (boss.phase === 2) {
        const secondX = boss.x < ARENA_WIDTH / 2 ? boss.x + 180 : boss.x - 180;
        this.bossBeams.push({
          id: allocId(),
          x: Math.max(60, Math.min(ARENA_WIDTH - 60, secondX)),
          width: 40,
          telegraphTimer: 0.8,
          activeTimer: 0.35,
          maxTelegraph: 0.8,
          maxActive: 0.35,
          dealtDamage: false,
        });
      }
    } else if (boss.archetype === 'PRISM_HYDRA') {
      boss.attackTimer = boss.phase === 2 ? 1.85 : 2.5;
      const spreadAngles = boss.phase === 2 ? [-0.32, -0.1, 0.1, 0.32] : [-0.24, 0, 0.24];
      const aimBase = Math.atan2(this.paddle.y - boss.y, paddleCenterX - boss.x);
      const projSpeed = boss.phase === 2 ? 320 : 270;
      for (const off of spreadAngles) {
        const a = aimBase + off;
        this.bossProjectiles.push({
          id: allocId(),
          x: boss.x,
          y: boss.y + boss.height / 2,
          vx: Math.cos(a) * projSpeed,
          vy: Math.sin(a) * projSpeed,
          radius: 7,
          color: '#FF2A85',
        });
      }
    } else {
      // OVERLORD_CORE alternates beam & radial burst
      boss.attackTimer = boss.phase === 2 ? 1.7 : 2.3;
      if (Math.random() < 0.45) {
        this.bossBeams.push({
          id: allocId(),
          x: Math.max(60, Math.min(ARENA_WIDTH - 60, paddleCenterX)),
          width: 48,
          telegraphTimer: 0.78,
          activeTimer: 0.36,
          maxTelegraph: 0.78,
          maxActive: 0.36,
          dealtDamage: false,
        });
      } else {
        const count = boss.phase === 2 ? 5 : 3;
        const projSpeed = boss.phase === 2 ? 330 : 285;
        for (let i = 0; i < count; i++) {
          const offset = (i - (count - 1) / 2) * 0.26;
          const a = Math.PI / 2 + offset;
          this.bossProjectiles.push({
            id: allocId(),
            x: boss.x,
            y: boss.y + boss.height / 2,
            vx: Math.cos(a) * projSpeed,
            vy: Math.sin(a) * projSpeed,
            radius: 7,
            color: '#FFB800',
          });
        }
      }
    }
  }

  private damagePlayerFromBoss(hitX: number, hitY: number): void {
    if (this.paddle.invulnTimer > 0) return;

    this.lives -= 1;
    this.combo = 0;
    this.paddle.invulnTimer = 1.6;
    this.paddle.hitFlash = 1;
    this.triggerShake(13);
    this.hitstopTimer = 0.05;
    this.flashOverlayColor = '#FF2A85';
    this.flashOverlayAlpha = 0.3;
    this.spawnBurst(hitX, hitY, '#FF2A85', 22, 'SHARD');
    this.addFloatingText(this.paddle.x + this.paddle.width / 2, this.paddle.y - 24, 'SHIELD HIT!', '#FF2A85');
    soundEngine.playLifeLost();

    if (this.lives <= 0) {
      this.triggerGameOver();
    } else {
      this.emitHud();
    }
  }

  private updateBallsSubstepped(dt: number): void {
    let maxSpeed = 0;
    for (const b of this.balls) {
      if (b.pierceTimer > 0) {
        b.pierceTimer = Math.max(0, b.pierceTimer - dt);
      }
      b.squashX += (1 - b.squashX) * Math.min(1, dt * 16);
      b.squashY += (1 - b.squashY) * Math.min(1, dt * 16);

      if (b.stuckToPaddle) {
        b.x = this.paddle.x + this.paddle.width / 2 + b.paddleOffset;
        b.y = this.paddle.y - b.radius - 1;
        b.trail = [];
      } else {
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 9) {
          b.trail.shift();
        }
        const s = Math.hypot(b.vx, b.vy);
        if (s > maxSpeed) maxSpeed = s;
      }
    }

    const subSteps = Math.min(8, Math.max(2, Math.ceil((maxSpeed * dt) / (BALL_RADIUS * 0.55))));
    const subDt = dt / subSteps;

    for (let step = 0; step < subSteps; step++) {
      for (let i = this.balls.length - 1; i >= 0; i--) {
        const ball = this.balls[i];
        if (!ball || ball.stuckToPaddle) continue;

        ball.x += ball.vx * subDt;
        ball.y += ball.vy * subDt;

        // Arena walls
        if (ball.x - ball.radius <= 8) {
          ball.x = 8 + ball.radius;
          ball.vx = Math.abs(ball.vx);
          ball.squashX = 0.72;
          ball.squashY = 1.28;
          soundEngine.playWallHit();
          this.spawnBurst(ball.x - ball.radius, ball.y, '#00F0FF', 4, 'SPARK');
        } else if (ball.x + ball.radius >= ARENA_WIDTH - 8) {
          ball.x = ARENA_WIDTH - 8 - ball.radius;
          ball.vx = -Math.abs(ball.vx);
          ball.squashX = 0.72;
          ball.squashY = 1.28;
          soundEngine.playWallHit();
          this.spawnBurst(ball.x + ball.radius, ball.y, '#00F0FF', 4, 'SPARK');
        }

        if (ball.y - ball.radius <= 8) {
          ball.y = 8 + ball.radius;
          ball.vy = Math.abs(ball.vy);
          ball.squashX = 1.28;
          ball.squashY = 0.72;
          soundEngine.playWallHit();
          this.spawnBurst(ball.x, ball.y - ball.radius, '#00F0FF', 4, 'SPARK');
        }

        // Paddle collision (only when descending)
        if (
          ball.vy > 0 &&
          ball.x + ball.radius >= this.paddle.x &&
          ball.x - ball.radius <= this.paddle.x + this.paddle.width &&
          ball.y + ball.radius >= this.paddle.y &&
          ball.y - ball.radius <= this.paddle.y + this.paddle.height
        ) {
          ball.y = this.paddle.y - ball.radius - 0.5;
          const paddleCenter = this.paddle.x + this.paddle.width / 2;
          const hitOffset = Math.max(
            -1,
            Math.min(1, (ball.x - paddleCenter) / (this.paddle.width / 2))
          );

          // Responsive deflection angle + english from paddle velocity
          const maxAngle = Math.PI * 0.37; // ~66.6 deg
          const spinNudge = Math.max(-0.14, Math.min(0.14, this.paddle.vx * 0.00018));
          const angle = Math.max(-maxAngle, Math.min(maxAngle, hitOffset * maxAngle + spinNudge));
          const speed = this.getTargetBallSpeed() + Math.min(this.combo * 3.5, 65);

          ball.vx = Math.sin(angle) * speed;
          ball.vy = -Math.cos(angle) * speed;
          ball.squashX = 1.35;
          ball.squashY = 0.65;

          this.paddle.recoilY = 5.5;
          this.paddle.hitFlash = 0.7;
          this.combo = 0; // Reset combo on paddle catch for classic risk/reward streak!
          soundEngine.playPaddleHit(hitOffset);
          this.spawnBurst(ball.x, this.paddle.y, '#00F0FF', 8, 'SPARK');
          this.triggerShake(2.2);
          continue;
        }

        // Brick collisions
        for (const brick of this.bricks) {
          if (brick.hp <= 0) continue;
          const closestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width));
          const closestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height));
          const dx = ball.x - closestX;
          const dy = ball.y - closestY;

          if (dx * dx + dy * dy <= ball.radius * ball.radius) {
            const willBreakInOneHit = brick.hp <= 1 && brick.kind !== 'STEEL';
            const shouldPierce = ball.pierceTimer > 0 && willBreakInOneHit;

            if (!shouldPierce) {
              // Resolve bounce direction cleanly
              const overlapLeft = ball.x + ball.radius - brick.x;
              const overlapRight = brick.x + brick.width - (ball.x - ball.radius);
              const overlapTop = ball.y + ball.radius - brick.y;
              const overlapBottom = brick.y + brick.height - (ball.y - ball.radius);
              const minOverlapX = Math.min(overlapLeft, overlapRight);
              const minOverlapY = Math.min(overlapTop, overlapBottom);

              if (minOverlapX < minOverlapY) {
                ball.vx = overlapLeft < overlapRight ? -Math.abs(ball.vx) : Math.abs(ball.vx);
                ball.x += overlapLeft < overlapRight ? -minOverlapX : minOverlapX;
                ball.squashX = 0.75;
                ball.squashY = 1.25;
              } else {
                ball.vy = overlapTop < overlapBottom ? -Math.abs(ball.vy) : Math.abs(ball.vy);
                ball.y += overlapTop < overlapBottom ? -minOverlapY : minOverlapY;
                ball.squashX = 1.25;
                ball.squashY = 0.75;
              }

              this.enforceMinVerticalSpeed(ball);
            }

            this.damageBrick(brick, ball.pierceTimer > 0 ? 2 : 1, closestX, closestY);
            if (!shouldPierce) break;
          }
        }

        // Boss shield & core collisions
        if (this.boss && this.boss.hp > 0) {
          let hitShield = false;
          for (const shield of this.boss.shields) {
            if (shield.hp <= 0) continue;
            const dx = ball.x - shield.x;
            const dy = ball.y - shield.y;
            const minDist = ball.radius + shield.radius;
            const distSq = dx * dx + dy * dy;
            if (distSq <= minDist * minDist) {
              const dist = Math.sqrt(distSq) || 1;
              const nx = dx / dist;
              const ny = dy / dist;
              const dot = ball.vx * nx + ball.vy * ny;
              if (dot < 0) {
                ball.vx -= 2 * dot * nx;
                ball.vy -= 2 * dot * ny;
              }
              ball.x = shield.x + nx * (minDist + 1);
              ball.y = shield.y + ny * (minDist + 1);
              this.enforceMinVerticalSpeed(ball);
              this.damageBossShield(shield, ball.pierceTimer > 0 ? 2 : 1);
              hitShield = true;
              break;
            }
          }

          if (!hitShield) {
            const bx = this.boss.x - this.boss.width / 2;
            const by = this.boss.y - this.boss.height / 2;
            const closestX = Math.max(bx, Math.min(ball.x, bx + this.boss.width));
            const closestY = Math.max(by, Math.min(ball.y, by + this.boss.height));
            const dx = ball.x - closestX;
            const dy = ball.y - closestY;

            if (dx * dx + dy * dy <= ball.radius * ball.radius) {
              const overlapLeft = ball.x + ball.radius - bx;
              const overlapRight = bx + this.boss.width - (ball.x - ball.radius);
              const overlapTop = ball.y + ball.radius - by;
              const overlapBottom = by + this.boss.height - (ball.y - ball.radius);
              const minOverlapX = Math.min(overlapLeft, overlapRight);
              const minOverlapY = Math.min(overlapTop, overlapBottom);

              if (minOverlapX < minOverlapY) {
                ball.vx = overlapLeft < overlapRight ? -Math.abs(ball.vx) : Math.abs(ball.vx);
              } else {
                ball.vy = overlapTop < overlapBottom ? -Math.abs(ball.vy) : Math.abs(ball.vy);
              }
              this.enforceMinVerticalSpeed(ball);
              this.damageBossCore(ball.pierceTimer > 0 ? 2 : 1, closestX, closestY);
            }
          }
        }
      }
    }

    // Remove balls that fell out of bottom
    for (let i = this.balls.length - 1; i >= 0; i--) {
      if (this.balls[i].y - this.balls[i].radius > ARENA_HEIGHT + 16) {
        this.balls.splice(i, 1);
      }
    }

    if (this.balls.length === 0) {
      this.lives -= 1;
      this.combo = 0;
      this.paddle.laserTimer = 0;
      this.paddle.wideTimer = 0;
      this.bossProjectiles = [];
      this.bossBeams = [];
      this.triggerShake(12);
      this.hitstopTimer = 0.05;
      this.flashOverlayColor = '#FF2A85';
      this.flashOverlayAlpha = 0.28;
      soundEngine.playLifeLost();

      if (this.lives <= 0) {
        this.triggerGameOver();
      } else {
        this.spawnAnchoredBall();
        this.emitHud();
      }
    }
  }

  private enforceMinVerticalSpeed(ball: Ball): void {
    const speed = Math.hypot(ball.vx, ball.vy) || this.getTargetBallSpeed();
    const minVy = speed * 0.28;
    if (Math.abs(ball.vy) < minVy) {
      const signY = ball.vy >= 0 ? 1 : -1;
      const signX = ball.vx >= 0 ? 1 : -1;
      ball.vy = signY * minVy;
      ball.vx = signX * Math.sqrt(Math.max(1, speed * speed - minVy * minVy));
    }
  }

  private damageBrick(brick: Brick, amount: number, hitX: number, hitY: number): void {
    if (brick.kind === 'STEEL') {
      brick.hitFlash = 0.9;
      brick.scalePulse = 0.6;
      soundEngine.playBrickHit(true);
      this.spawnBurst(hitX, hitY, '#94A3B8', 6, 'SPARK');
      this.triggerShake(2.0);
      return;
    }

    brick.hp -= amount;
    brick.hitFlash = 1.0;
    brick.scalePulse = 1.0;

    if (brick.hp > 0) {
      soundEngine.playBrickHit(true);
      this.spawnBurst(hitX, hitY, brick.color, 7, 'SPARK');
      this.triggerShake(2.8);
      return;
    }

    // Brick destroyed!
    this.combo += 1;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    this.bricksDestroyed += 1;

    const multiplier = Math.min(5, 1 + Math.floor(this.combo / 4) * 0.5);
    const gained = Math.round(brick.points * multiplier);
    this.addScore(gained);

    const isExplosive = brick.kind === 'EXPLOSIVE';
    soundEngine.playBrickBreak(this.combo, isExplosive);

    const cx = brick.x + brick.width / 2;
    const cy = brick.y + brick.height / 2;
    this.spawnBurst(cx, cy, brick.color, isExplosive ? 24 : 12, 'SHARD');
    this.spawnRing(cx, cy, brick.color, isExplosive ? 85 : 32);

    if (this.combo >= 4 && this.combo % 4 === 0) {
      this.addFloatingText(cx, cy - 12, `${this.combo}x COMBO!`, '#FFB800');
    } else {
      this.addFloatingText(cx, cy - 8, `+${gained}`, brick.color);
    }

    if (isExplosive) {
      this.triggerShake(10);
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.045);
      this.triggerExplosionRadius(cx, cy, 98);
    } else {
      this.triggerShake(brick.kind === 'ARMORED' ? 5.5 : 3.4);
      if (brick.kind === 'ARMORED') {
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.032);
      }
    }

    // Drop powerup chance
    this.maybeSpawnPowerUp(cx, cy, brick.kind);
    this.checkStageCompletion();
  }

  private triggerExplosionRadius(cx: number, cy: number, radius: number): void {
    const rSq = radius * radius;
    for (const other of this.bricks) {
      if (other.hp <= 0 || other.kind === 'STEEL') continue;
      const ox = other.x + other.width / 2;
      const oy = other.y + other.height / 2;
      const dx = ox - cx;
      const dy = oy - cy;
      if (dx * dx + dy * dy <= rSq) {
        other.hp -= 2;
        other.hitFlash = 1.0;
        if (other.hp <= 0) {
          this.bricksDestroyed += 1;
          this.combo += 1;
          if (this.combo > this.maxCombo) this.maxCombo = this.combo;
          this.addScore(other.points);
          this.spawnBurst(ox, oy, other.color, 10, 'SHARD');
          if (other.kind === 'EXPLOSIVE') {
            this.spawnRing(ox, oy, '#FF5500', 64);
          }
        }
      }
    }
  }

  private damageBossShield(shield: Boss['shields'][number], amount: number): void {
    shield.hp -= amount;
    shield.hitFlash = 1;
    soundEngine.playBrickHit(true);
    this.spawnBurst(shield.x, shield.y, '#00F0FF', 9, 'SPARK');
    this.triggerShake(3.8);

    if (shield.hp <= 0) {
      this.addScore(350);
      this.spawnBurst(shield.x, shield.y, '#00F0FF', 18, 'SHARD');
      this.spawnRing(shield.x, shield.y, '#00F0FF', 46);
      this.addFloatingText(shield.x, shield.y, 'SHIELD DOWN +350', '#00F0FF');
      this.maybeSpawnPowerUp(shield.x, shield.y, 'ARMORED');
    }
  }

  private damageBossCore(amount: number, hitX: number, hitY: number): void {
    const boss = this.boss;
    if (!boss || boss.hp <= 0) return;

    boss.hp = Math.max(0, boss.hp - amount);
    boss.hitFlash = 1;
    this.combo += 1;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    this.addScore(180);

    soundEngine.playBossHit();
    this.spawnBurst(hitX, hitY, '#FF2A85', 11, 'SPARK');
    this.triggerShake(5.5);
    this.emitHud();

    if (boss.hp <= 0) {
      const bossBonus = 2500 * Math.max(1, Math.floor(this.stage / 5));
      this.stageBonus = bossBonus;
      this.addScore(bossBonus);
      soundEngine.playBossDefeat();
      this.triggerShake(18);
      this.hitstopTimer = 0.08;
      this.flashOverlayColor = '#00F0FF';
      this.flashOverlayAlpha = 0.35;

      this.spawnBurst(boss.x, boss.y, '#FF2A85', 45, 'SHARD');
      this.spawnBurst(boss.x, boss.y, '#00F0FF', 40, 'SPARK');
      this.spawnRing(boss.x, boss.y, '#FFB800', 150);
      this.addFloatingText(boss.x, boss.y, `BOSS SHATTERED +${bossBonus}`, '#FFB800');

      this.bossProjectiles = [];
      this.bossBeams = [];
      // Clear remaining vanguard bricks cleanly
      for (const b of this.bricks) {
        if (b.hp > 0 && b.kind !== 'STEEL') {
          b.hp = 0;
          this.spawnBurst(b.x + b.width / 2, b.y + b.height / 2, b.color, 8, 'SHARD');
        }
      }
      this.triggerStageClear();
    }
  }

  private maybeSpawnPowerUp(x: number, y: number, kind: Brick['kind']): void {
    const chance = kind === 'EXPLOSIVE' ? 0.36 : kind === 'ARMORED' ? 0.28 : 0.19;
    if (Math.random() > chance) return;

    const roll = Math.random();
    let type: PowerUpType = 'MULTIBALL';
    let color = '#00F0FF';
    let label = 'MULTI';

    if (roll < 0.31) {
      type = 'MULTIBALL';
      color = '#00F0FF';
      label = 'x3 BALL';
    } else if (roll < 0.60) {
      type = 'LASER';
      color = '#FF2A85';
      label = 'LASER';
    } else if (roll < 0.80) {
      type = 'WIDE';
      color = '#00FF9D';
      label = 'WIDE';
    } else if (roll < 0.93) {
      type = 'PIERCE';
      color = '#FFB800';
      label = 'PIERCE';
    } else {
      type = 'SHIELD';
      color = '#A855F7';
      label = '+SHIELD';
    }

    this.powerUps.push({
      id: allocId(),
      x,
      y,
      vy: 175 + Math.min(this.stage * 5, 55),
      width: 58,
      height: 22,
      type,
      color,
      label,
      pulsePhase: 0,
    });
  }

  private checkStageCompletion(): void {
    if (isBossStageNumber(this.stage)) {
      // Boss stage ends when boss is defeated (handled in damageBossCore)
      return;
    }

    const remainingBreakable = this.bricks.some((b) => b.hp > 0 && b.kind !== 'STEEL');
    if (!remainingBreakable) {
      this.stageBonus = 500 + this.stage * 250 + this.lives * 100;
      this.addScore(this.stageBonus);
      soundEngine.playStageClear();
      this.triggerStageClear();
    }
  }

  private triggerStageClear(): void {
    this.stageClearTimer = 2.1;
    this.setGameState('STAGE_CLEAR');
  }

  private triggerGameOver(): void {
    soundEngine.playGameOver();
    this.setGameState('GAME_OVER');
  }

  private addScore(points: number): void {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }
  }

  private triggerShake(amount: number): void {
    if (this.reducedMotion) return;
    this.shakeMagnitude = Math.min(18, Math.max(this.shakeMagnitude, amount));
  }

  private clearParticles(): void {
    for (const p of this.particles) {
      p.active = false;
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    color: string,
    count: number,
    kind: 'SPARK' | 'SHARD'
  ): void {
    let spawned = 0;
    for (const p of this.particles) {
      if (p.active) continue;
      const angle = Math.random() * Math.PI * 2;
      const speed = kind === 'SHARD' ? 90 + Math.random() * 240 : 60 + Math.random() * 190;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.size = kind === 'SHARD' ? 4 + Math.random() * 5 : 2 + Math.random() * 2.5;
      p.maxLife = kind === 'SHARD' ? 0.35 + Math.random() * 0.25 : 0.22 + Math.random() * 0.18;
      p.life = p.maxLife;
      p.color = color;
      p.kind = kind;
      p.rotation = Math.random() * Math.PI * 2;
      p.vRot = (Math.random() - 0.5) * 14;
      spawned += 1;
      if (spawned >= count) break;
    }
  }

  private spawnRing(x: number, y: number, color: string, targetRadius: number): void {
    for (const p of this.particles) {
      if (p.active) continue;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = targetRadius; // Store target radius in vx for RING
      p.vy = 0;
      p.size = 6;
      p.maxLife = 0.34;
      p.life = p.maxLife;
      p.color = color;
      p.kind = 'RING';
      p.rotation = 0;
      p.vRot = 0;
      break;
    }
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      if (p.kind === 'RING') {
        const t = 1 - p.life / p.maxLife;
        p.size = 8 + (p.vx - 8) * (1 - Math.pow(1 - t, 3));
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.18, dt);
        p.vy *= Math.pow(0.18, dt);
        if (p.kind === 'SHARD') {
          p.vy += 260 * dt;
        }
        p.rotation += p.vRot * dt;
      }
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({
      x: Math.max(70, Math.min(ARENA_WIDTH - 70, x)),
      y,
      vy: -42,
      text,
      color,
      life: 0.85,
      maxLife: 0.85,
    });
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  private emitHud(): void {
    this.callbacks.onHudUpdate({
      score: this.score,
      highScore: this.highScore,
      stage: this.stage,
      lives: this.lives,
      combo: this.combo,
      maxCombo: this.maxCombo,
      bricksDestroyed: this.bricksDestroyed,
      ballsCount: this.balls.length,
      isBossStage: isBossStageNumber(this.stage),
      bossName: this.boss ? this.boss.name : null,
      bossHp: this.boss ? this.boss.hp : 0,
      bossMaxHp: this.boss ? this.boss.maxHp : 0,
      bossPhase: this.boss ? this.boss.phase : 1,
      laserRemaining: this.paddle.laserTimer,
      wideRemaining: this.paddle.wideTimer,
      pierceRemaining: this.balls.reduce((max, b) => Math.max(max, b.pierceTimer), 0),
      waitingToLaunch: this.balls.some((b) => b.stuckToPaddle),
      stageBonus: this.stageBonus,
    });
  }

  // ============================================================================
  // RENDERING
  // ============================================================================
  private render(): void {
    const ctx = this.ctx;
    ctx.save();

    // Base dark obsidian fill
    ctx.fillStyle = '#060913';
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

    // Apply decaying camera shake
    if (this.shakeMagnitude > 0.2) {
      const sx = (Math.random() - 0.5) * this.shakeMagnitude * 1.8;
      const sy = (Math.random() - 0.5) * this.shakeMagnitude * 1.8;
      ctx.translate(sx, sy);
    }

    // Subtle geometric neon grid background
    this.renderArenaGrid(ctx);

    if (this.gameState === 'TITLE_MENU') {
      this.renderAttractBackdrop(ctx);
      ctx.restore();
      return;
    }

    // Arena boundary frame
    this.renderArenaWalls(ctx);

    // Boss beams (underneath bricks & paddle for depth)
    this.renderBossBeams(ctx);

    // Bricks
    this.renderBricks(ctx);

    // Boss & shield nodes
    this.renderBoss(ctx);

    // Boss projectiles
    this.renderBossProjectiles(ctx);

    // Powerups
    this.renderPowerUps(ctx);

    // Lasers
    this.renderLasers(ctx);

    // Paddle
    this.renderPaddle(ctx);

    // Balls + trails
    this.renderBalls(ctx);

    // Pooled particles
    this.renderParticles(ctx);

    // Floating combat text
    this.renderFloatingTexts(ctx);

    // Launch prompt on canvas when anchored
    if (this.gameState === 'PLAYING' && this.balls.some((b) => b.stuckToPaddle)) {
      const pulse = 0.65 + 0.35 * Math.sin(this.elapsedTime * 5);
      ctx.save();
      ctx.fillStyle = `rgba(226, 232, 240, ${pulse})`;
      ctx.font = '600 13px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PRESS SPACE OR CLICK TO LAUNCH', ARENA_WIDTH / 2, PADDLE_Y - 32);
      ctx.restore();
    }

    // Boss incoming warning overlay
    if (this.boss && this.boss.warningTimer > 0) {
      const blink = 0.45 + 0.55 * Math.abs(Math.sin(this.elapsedTime * 10));
      ctx.save();
      ctx.fillStyle = `rgba(255, 42, 133, ${blink * 0.16})`;
      ctx.fillRect(16, ARENA_HEIGHT / 2 - 42, ARENA_WIDTH - 32, 84);
      ctx.strokeStyle = `rgba(255, 42, 133, ${blink})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(16, ARENA_HEIGHT / 2 - 42, ARENA_WIDTH - 32, 84);
      ctx.fillStyle = '#FF2A85';
      ctx.font = '700 22px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`WARNING · ${this.boss.name} APPROACHING`, ARENA_WIDTH / 2, ARENA_HEIGHT / 2 + 8);
      ctx.restore();
    }

    // Screen impact flash overlay
    if (this.flashOverlayAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.flashOverlayAlpha;
      ctx.fillStyle = this.flashOverlayColor;
      ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
      ctx.restore();
    }

    ctx.restore();
  }

  private renderArenaGrid(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.045)';
    ctx.lineWidth = 1;
    const step = 45;
    for (let x = step; x < ARENA_WIDTH; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ARENA_HEIGHT);
      ctx.stroke();
    }
    for (let y = step; y < ARENA_HEIGHT; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ARENA_WIDTH, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderAttractBackdrop(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const b of this.attractBricks) {
      const wave = Math.sin(this.elapsedTime * 1.4 + b.phase);
      const y = b.y + wave * 6;
      ctx.globalAlpha = b.alpha + Math.max(0, wave) * 0.08;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, y, b.w, b.h);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 1;
      ctx.strokeRect(b.x, y, b.w, b.h);
    }

    // Ambient sweeping light beam across attract scene
    const sweepX = ARENA_WIDTH / 2 + Math.sin(this.elapsedTime * 0.5) * 240;
    const grad = ctx.createRadialGradient(sweepX, 260, 10, sweepX, 260, 280);
    grad.addColorStop(0, 'rgba(0, 240, 255, 0.11)');
    grad.addColorStop(0.5, 'rgba(255, 42, 133, 0.05)');
    grad.addColorStop(1, 'rgba(6, 9, 19, 0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
    ctx.restore();
  }

  private renderArenaWalls(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(6, ARENA_HEIGHT);
    ctx.lineTo(6, 6);
    ctx.lineTo(ARENA_WIDTH - 6, 6);
    ctx.lineTo(ARENA_WIDTH - 6, ARENA_HEIGHT);
    ctx.stroke();
    ctx.restore();
  }

  private renderBricks(ctx: CanvasRenderingContext2D): void {
    for (const b of this.bricks) {
      if (b.hp <= 0) continue;
      ctx.save();

      const cx = b.x + b.width / 2;
      const cy = b.y + b.height / 2;
      if (b.scalePulse > 0) {
        const s = 1 + b.scalePulse * 0.08;
        ctx.translate(cx, cy);
        ctx.scale(s, s);
        ctx.translate(-cx, -cy);
      }

      const fill = b.hitFlash > 0.35 ? '#FFFFFF' : b.color;
      ctx.fillStyle = fill;
      ctx.globalAlpha = b.kind === 'STEEL' ? 0.9 : 0.88;
      ctx.fillRect(b.x, b.y, b.width, b.height);

      // Top inner highlight bevel
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(b.x + 2, b.y + 2, b.width - 4, 3);

      // Crisp border
      ctx.globalAlpha = 1;
      ctx.strokeStyle = b.kind === 'STEEL' ? '#CBD5E1' : '#060913';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(b.x, b.y, b.width, b.height);

      // Armored HP ticks or Explosive core icon
      if (b.kind === 'ARMORED' && b.maxHp > 1) {
        ctx.fillStyle = '#060913';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(b.hp), cx, cy + 1);
      } else if (b.kind === 'EXPLOSIVE') {
        ctx.strokeStyle = '#FFFBEB';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 6, cy);
        ctx.lineTo(cx, cy - 5);
        ctx.lineTo(cx + 6, cy);
        ctx.lineTo(cx, cy + 5);
        ctx.closePath();
        ctx.stroke();
      } else if (b.kind === 'STEEL') {
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(b.x + 6, b.y + 5);
        ctx.lineTo(b.x + b.width - 6, b.y + b.height - 5);
        ctx.moveTo(b.x + b.width - 6, b.y + 5);
        ctx.lineTo(b.x + 6, b.y + b.height - 5);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private renderBoss(ctx: CanvasRenderingContext2D): void {
    const boss = this.boss;
    if (!boss || boss.hp <= 0) return;

    ctx.save();

    // Render orbiting shield nodes
    for (const s of boss.shields) {
      if (s.hp <= 0) continue;
      ctx.save();
      ctx.fillStyle = s.hitFlash > 0.3 ? '#FFFFFF' : '#00F0FF';
      ctx.strokeStyle = '#0B132B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#060913';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(s.hp), s.x, s.y + 1);
      ctx.restore();
    }

    // Boss core body
    const bx = boss.x - boss.width / 2;
    const by = boss.y - boss.height / 2;
    const coreColor =
      boss.hitFlash > 0.35
        ? '#FFFFFF'
        : boss.phase === 2
        ? '#FF2A85'
        : boss.archetype === 'PRISM_HYDRA'
        ? '#A855F7'
        : boss.archetype === 'OVERLORD_CORE'
        ? '#FFB800'
        : '#00F0FF';

    ctx.shadowColor = coreColor;
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#111827';
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = 3;

    // Chamfered hex/octagon boss hull
    const cut = 14;
    ctx.beginPath();
    ctx.moveTo(bx + cut, by);
    ctx.lineTo(bx + boss.width - cut, by);
    ctx.lineTo(bx + boss.width, by + cut);
    ctx.lineTo(bx + boss.width, by + boss.height - cut);
    ctx.lineTo(bx + boss.width - cut, by + boss.height);
    ctx.lineTo(bx + cut, by + boss.height);
    ctx.lineTo(bx, by + boss.height - cut);
    ctx.lineTo(bx, by + cut);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner glowing reactor eye
    const eyePulse = 10 + Math.sin(this.elapsedTime * 7) * 2.5;
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(boss.x, boss.y, eyePulse, 0, Math.PI * 2);
    ctx.fill();

    // Twin emitter wings
    ctx.fillStyle = coreColor;
    ctx.fillRect(bx + 14, by + boss.height - 6, 18, 8);
    ctx.fillRect(bx + boss.width - 32, by + boss.height - 6, 18, 8);

    ctx.restore();
  }

  private renderBossBeams(ctx: CanvasRenderingContext2D): void {
    for (const beam of this.bossBeams) {
      ctx.save();
      if (beam.telegraphTimer > 0) {
        const progress = 1 - beam.telegraphTimer / beam.maxTelegraph;
        const flash = 0.35 + 0.65 * Math.abs(Math.sin(this.elapsedTime * 18));
        ctx.fillStyle = `rgba(255, 42, 133, ${0.12 + progress * 0.16})`;
        ctx.fillRect(beam.x - beam.width / 2, 140, beam.width, ARENA_HEIGHT - 140);

        ctx.strokeStyle = `rgba(255, 42, 133, ${flash})`;
        ctx.setLineDash([8, 8]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(beam.x, 140);
        ctx.lineTo(beam.x, ARENA_HEIGHT);
        ctx.stroke();
      } else {
        ctx.shadowColor = '#FF2A85';
        ctx.shadowBlur = 22;
        ctx.fillStyle = 'rgba(255, 42, 133, 0.88)';
        ctx.fillRect(beam.x - beam.width / 2, 140, beam.width, ARENA_HEIGHT - 140);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(beam.x - beam.width * 0.2, 140, beam.width * 0.4, ARENA_HEIGHT - 140);
      }
      ctx.restore();
    }
  }

  private renderBossProjectiles(ctx: CanvasRenderingContext2D): void {
    for (const proj of this.bossProjectiles) {
      ctx.save();
      ctx.shadowColor = proj.color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = proj.color;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private renderPowerUps(ctx: CanvasRenderingContext2D): void {
    for (const pu of this.powerUps) {
      ctx.save();
      const x = pu.x - pu.width / 2;
      const y = pu.y - pu.height / 2;
      ctx.shadowColor = pu.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#0B132B';
      ctx.strokeStyle = pu.color;
      ctx.lineWidth = 2;
      ctx.fillRect(x, y, pu.width, pu.height);
      ctx.strokeRect(x, y, pu.width, pu.height);

      ctx.shadowBlur = 0;
      ctx.fillStyle = pu.color;
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pu.label, pu.x, pu.y + 1);
      ctx.restore();
    }
  }

  private renderLasers(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.shadowColor = '#FF2A85';
    ctx.shadowBlur = 12;
    for (const bolt of this.lasers) {
      ctx.fillStyle = '#FF2A85';
      ctx.fillRect(bolt.x, bolt.y, bolt.width, bolt.height);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bolt.x + 1, bolt.y + 2, bolt.width - 2, bolt.height - 4);
    }
    ctx.restore();
  }

  private renderPaddle(ctx: CanvasRenderingContext2D): void {
    const p = this.paddle;
    if (p.invulnTimer > 0 && Math.floor(this.elapsedTime * 16) % 2 === 0) {
      return;
    }

    ctx.save();
    const y = p.y + p.recoilY;
    const accent = p.laserTimer > 0 ? '#FF2A85' : p.wideTimer > 0 ? '#00FF9D' : '#00F0FF';

    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;

    // Wing laser cannons when active
    if (p.laserTimer > 0) {
      ctx.fillStyle = '#FF2A85';
      ctx.fillRect(p.x + 8, y - 7, 6, 8);
      ctx.fillRect(p.x + p.width - 14, y - 7, 6, 8);
    }

    // Main paddle hull
    ctx.fillStyle = p.hitFlash > 0.35 ? '#FFFFFF' : '#0F172A';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.roundRect(p.x, y, p.width, p.height, 6);
    ctx.fill();
    ctx.stroke();

    // Inner energy strip
    ctx.shadowBlur = 0;
    ctx.fillStyle = accent;
    ctx.fillRect(p.x + 14, y + p.height / 2 - 2, p.width - 28, 4);

    ctx.restore();
  }

  private renderBalls(ctx: CanvasRenderingContext2D): void {
    for (const ball of this.balls) {
      const isPierce = ball.pierceTimer > 0;
      const baseColor = isPierce ? '#FFB800' : '#00F0FF';

      // Motion trail
      for (let i = 0; i < ball.trail.length; i++) {
        const pt = ball.trail[i];
        const ratio = (i + 1) / (ball.trail.length + 1);
        ctx.save();
        ctx.globalAlpha = ratio * 0.35;
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, ball.radius * ratio * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Main ball with squash & stretch
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.scale(ball.squashX, ball.squashY);
      ctx.shadowColor = baseColor;
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = baseColor;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderParticles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;

      if (p.kind === 'RING') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'SHARD') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderFloatingTexts(ctx: CanvasRenderingContext2D): void {
    for (const ft of this.floatingTexts) {
      const alpha = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ft.color;
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }
}
