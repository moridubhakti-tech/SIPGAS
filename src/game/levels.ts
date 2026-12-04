import { ARENA_WIDTH, Boss, BossArchetype, BossShieldNode, Brick, BrickKind } from './types';

export const NEON_PALETTE = [
  '#00F0FF', // Electric Cyan
  '#FF2A85', // Hot Magenta
  '#FFB800', // Solar Amber
  '#00FF9D', // Acid Emerald
  '#A855F7', // Hyper Violet
  '#38BDF8', // Sky Laser
];

const ARMOR_COLOR = '#94A3B8';
const EXPLOSIVE_COLOR = '#FF5500';
const STEEL_COLOR = '#475569';

let nextEntityId = 1;
export function allocId(): number {
  nextEntityId += 1;
  return nextEntityId;
}

export function isBossStageNumber(stage: number): boolean {
  return stage > 0 && stage % 5 === 0;
}

interface StageBuildResult {
  bricks: Brick[];
  boss: Boss | null;
}

export function buildStage(stage: number): StageBuildResult {
  if (isBossStageNumber(stage)) {
    return buildBossStage(stage);
  }
  return {
    bricks: buildStandardBricks(stage),
    boss: null,
  };
}

function buildStandardBricks(stage: number): Brick[] {
  const bricks: Brick[] = [];
  const cols = 11;
  const rows = Math.min(8, 5 + Math.floor((stage - 1) / 3));
  const paddingX = 48;
  const gapX = 6;
  const gapY = 7;
  const brickWidth = Math.floor((ARENA_WIDTH - paddingX * 2 - gapX * (cols - 1)) / cols);
  const brickHeight = 22;
  const startX = Math.floor((ARENA_WIDTH - (cols * brickWidth + (cols - 1) * gapX)) / 2);
  const startY = 84;

  const patternIndex = (stage - 1) % 7;
  const tierScale = Math.floor((stage - 1) / 5);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let include = true;
      let kind: BrickKind = 'NORMAL';

      if (patternIndex === 0) {
        // Classic Prism Wall
        include = true;
        if (r === 0 && stage >= 2) kind = 'ARMORED';
      } else if (patternIndex === 1) {
        // Chevron V-Formation
        const dist = Math.abs(c - Math.floor(cols / 2));
        include = (r + dist) % 2 === 0 || r === 0 || r === rows - 1;
        if (dist === 0 && r > 0 && r < rows - 1) kind = 'EXPLOSIVE';
      } else if (patternIndex === 2) {
        // Twin Bastion Columns
        include = c !== 3 && c !== 7;
        if ((c === 2 || c === 4 || c === 6 || c === 8) && r === rows - 1) {
          kind = 'ARMORED';
        }
        if (c === 5 && r === Math.floor(rows / 2)) {
          kind = 'EXPLOSIVE';
        }
      } else if (patternIndex === 3) {
        // Diamond Core
        const centerR = (rows - 1) / 2;
        const centerC = (cols - 1) / 2;
        const manhattan = Math.abs(r - centerR) + Math.abs(c - centerC) * 0.65;
        include = manhattan <= 4.3;
        if (manhattan <= 1.2) kind = 'EXPLOSIVE';
        else if (manhattan >= 3.2) kind = 'ARMORED';
      } else if (patternIndex === 4) {
        // Fortress Gate with Steel Bumpers
        include = !(r >= rows - 2 && c >= 4 && c <= 6);
        if (r === rows - 1 && (c === 2 || c === 8)) kind = 'STEEL';
        else if (r === 0 || r === 1) kind = 'ARMORED';
        if ((c === 3 || c === 7) && r === 2) kind = 'EXPLOSIVE';
      } else if (patternIndex === 5) {
        // Diagonal Matrix
        include = (r + c) % 3 !== 0 || r === 0;
        if ((r * 3 + c) % 11 === 0) kind = 'EXPLOSIVE';
        else if (r % 2 === 0 && c % 4 === 0) kind = 'ARMORED';
      } else {
        // Overdrive Siege Grid
        include = !(c === 5 && (r === 0 || r === rows - 1));
        if (r === rows - 1 && (c === 1 || c === 5 || c === 9)) kind = 'STEEL';
        else if (r % 2 === 0) kind = 'ARMORED';
        if (r === Math.floor(rows / 2) && (c === 2 || c === 8)) kind = 'EXPLOSIVE';
      }

      if (!include) continue;

      // Occasional explosive upgrade on later stages
      if (kind === 'NORMAL' && tierScale >= 1 && (r * 13 + c * 7 + stage) % 19 === 0) {
        kind = 'EXPLOSIVE';
      } else if (kind === 'NORMAL' && tierScale >= 1 && r === 0 && c % 2 === 0) {
        kind = 'ARMORED';
      }

      let hp = 1;
      let color = NEON_PALETTE[(r + stage - 1) % NEON_PALETTE.length];
      let points = 100 + (rows - r) * 15;

      if (kind === 'ARMORED') {
        hp = Math.min(4, 2 + Math.floor(stage / 6));
        color = ARMOR_COLOR;
        points = 240;
      } else if (kind === 'EXPLOSIVE') {
        hp = 1;
        color = EXPLOSIVE_COLOR;
        points = 300;
      } else if (kind === 'STEEL') {
        hp = 999;
        color = STEEL_COLOR;
        points = 0;
      }

      bricks.push({
        id: allocId(),
        x: startX + c * (brickWidth + gapX),
        y: startY + r * (brickHeight + gapY),
        width: brickWidth,
        height: brickHeight,
        hp,
        maxHp: hp,
        kind,
        color,
        points,
        hitFlash: 0,
        scalePulse: 0,
      });
    }
  }

  return bricks;
}

function buildBossStage(stage: number): StageBuildResult {
  const cycle = Math.floor(stage / 5); // 1 for stage 5, 2 for stage 10, etc.
  const archetypeIndex = (cycle - 1) % 3;

  let archetype: BossArchetype = 'AEGIS_SENTINEL';
  let name = 'AEGIS SENTINEL';
  let baseHp = 28;
  let width = 164;
  let height = 54;
  let speed = 155;
  let shieldCount = 2;

  if (archetypeIndex === 1) {
    archetype = 'PRISM_HYDRA';
    name = 'PRISM HYDRA';
    baseHp = 38;
    width = 186;
    height = 58;
    speed = 185;
    shieldCount = 3;
  } else if (archetypeIndex === 2) {
    archetype = 'OVERLORD_CORE';
    name = 'OVERLORD CORE';
    baseHp = 48;
    width = 196;
    height = 62;
    speed = 210;
    shieldCount = 4;
  }

  const loopScale = Math.floor((cycle - 1) / 3);
  const totalHp = baseHp + loopScale * 18;
  const bossX = ARENA_WIDTH / 2;
  const bossY = 148;

  const shields: BossShieldNode[] = [];
  for (let i = 0; i < shieldCount; i++) {
    const angle = (Math.PI * 2 * i) / shieldCount;
    const orbitRadiusX = width * 0.78;
    const orbitRadiusY = 58;
    shields.push({
      id: allocId(),
      angle,
      orbitRadiusX,
      orbitRadiusY,
      x: bossX + Math.cos(angle) * orbitRadiusX,
      y: bossY + Math.sin(angle) * orbitRadiusY,
      radius: 14,
      hp: 3 + loopScale,
      maxHp: 3 + loopScale,
      hitFlash: 0,
    });
  }

  // Front defensive vanguard bricks for tactical opening
  const bricks: Brick[] = [];
  const vanguardCols = 7;
  const bw = 74;
  const bh = 20;
  const gap = 14;
  const totalW = vanguardCols * bw + (vanguardCols - 1) * gap;
  const sx = (ARENA_WIDTH - totalW) / 2;

  for (let c = 0; c < vanguardCols; c++) {
    const isExplosive = c === 1 || c === vanguardCols - 2;
    bricks.push({
      id: allocId(),
      x: sx + c * (bw + gap),
      y: 252,
      width: bw,
      height: bh,
      hp: isExplosive ? 1 : 2,
      maxHp: isExplosive ? 1 : 2,
      kind: isExplosive ? 'EXPLOSIVE' : 'ARMORED',
      color: isExplosive ? EXPLOSIVE_COLOR : ARMOR_COLOR,
      points: isExplosive ? 300 : 200,
      hitFlash: 0,
      scalePulse: 0,
    });
  }

  const boss: Boss = {
    name: loopScale > 0 ? `${name} MK-${loopScale + 1}` : name,
    archetype,
    x: bossX,
    y: bossY,
    vx: speed + loopScale * 20,
    width,
    height,
    hp: totalHp,
    maxHp: totalHp,
    phase: 1,
    hitFlash: 0,
    attackTimer: 2.3,
    reinforceTimer: 9.0,
    orbitAngle: 0,
    shields,
    warningTimer: 2.2,
  };

  return { bricks, boss };
}

export function buildReinforcementRow(stage: number): Brick[] {
  const cols = 5;
  const bw = 82;
  const bh = 20;
  const gap = 22;
  const totalW = cols * bw + (cols - 1) * gap;
  const sx = (ARENA_WIDTH - totalW) / 2;
  const color = NEON_PALETTE[stage % NEON_PALETTE.length];

  const row: Brick[] = [];
  for (let c = 0; c < cols; c++) {
    row.push({
      id: allocId(),
      x: sx + c * (bw + gap),
      y: 256,
      width: bw,
      height: bh,
      hp: 1,
      maxHp: 1,
      kind: 'NORMAL',
      color,
      points: 120,
      hitFlash: 0.25,
      scalePulse: 1,
    });
  }
  return row;
}
