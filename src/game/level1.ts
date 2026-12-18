import type {
  AmbushZone,
  Checkpoint,
  EnemySpawnDef,
  Hazard,
  NpcDef,
  Pickup,
  Platform,
  Prop,
  Updraft,
  WorldPrompt,
} from './types';

export const VIRTUAL_HEIGHT = 720;
export const PIT_Y = 830;
export const WORLD_WIDTH = 6560;

export const PHYSICS = {
  gravity: 1920,
  runSpeed: 390,
  groundAccel: 3300,
  groundFriction: 2950,
  airAccel: 2150,
  jumpVel: -910,
  glideMaxFall: 145,
  glideSpeed: 420,
  fastFallBonus: 980,
  dashSpeed: 860,
  dashDuration: 0.19,
  dashCooldown: 0.5,
  coyoteTime: 0.12,
  jumpBuffer: 0.12,
};

export interface TriggerBark {
  id: string;
  x: number;
  barkKey: string;
  inlineText?: string;
  inlineSpeaker?: 'fang_yuan' | 'fang_yuan_young' | 'elder_zhao' | 'envoy' | 'cicada' | 'narrator' | 'rival_npc' | 'ally_npc';
  inlineSpeakerName?: string;
  inlineSpeakerTitle?: string;
  beatIndex?: number;
  section?: { eyebrow: string; title: string };
  fired: boolean;
}

export interface RitualSpot {
  id: string;
  x: number;
  y: number;
  kind: 'awakening_walk' | 'gu_refinement' | 'rock_dissection';
  label: string;
  completed: boolean;
}

export interface LevelData {
  platforms: Platform[];
  updrafts: Updraft[];
  hazards: Hazard[];
  waterZones?: import('./types').WaterZone[];
  props: Prop[];
  pickups: Pickup[];
  checkpoints: Checkpoint[];
  prompts: WorldPrompt[];
  ambushes: AmbushZone[];
  initialEnemies: EnemySpawnDef[];
  npcs: NpcDef[];
  ritualSpot?: RitualSpot;
  exitX?: number;
  isPeaceful?: boolean;
  triggers: TriggerBark[];
  spawn: { x: number; y: number };
  worldWidth: number;
  bossArenaMinX: number;
  bossArenaMaxX: number;
}

export function createChapter1Level(): LevelData {
  let pickupId = 1;
  const mkPickup = (
    x: number,
    y: number,
    kind: Pickup['kind'],
    amount = kind === 'blade' ? 3 : kind === 'heal' ? 32 : kind === 'essence' ? 28 : 150
  ): Pickup => ({
    id: pickupId++,
    x,
    y,
    vy: 0,
    kind,
    amount,
    bobPhase: pickupId * 0.65,
    collected: false,
    grounded: true,
  });

  // Roof/oneWay platforms adjusted to y = 345 so ~148px tall Fang Yuan walks cleanly underneath!
  const platforms: Platform[] = [
    // === ZONE 1: OUTER CRIMSON RIDGE ===
    { id: 'p1', x: -80, y: 540, w: 540, h: 320, kind: 'cliff', hasPine: true, hasLanterns: true },
    { id: 'p2', x: 590, y: 520, w: 430, h: 340, kind: 'cliff', hasLanterns: true },
    { id: 'p3', x: 1160, y: 455, w: 300, h: 42, kind: 'pagoda', hasLanterns: true },
    // Glide chasm from 1460 -> 1790 (330px wide, dropping 85px lower — clean glide!)
    { id: 'p4', x: 1790, y: 540, w: 1150, h: 320, kind: 'bridge', hasLanterns: true },
    { id: 'p4_roof', x: 2240, y: 345, w: 320, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true },

    // === ZONE 2: SHATTERED LANTERN BRIDGE ===
    {
      id: 'p5_c1',
      x: 3075,
      y: 520,
      w: 145,
      h: 34,
      kind: 'crumble',
      crumbleState: 'solid',
      crumbleTimer: 0,
    },
    {
      id: 'p5_c2',
      x: 3355,
      y: 498,
      w: 145,
      h: 34,
      kind: 'crumble',
      crumbleState: 'solid',
      crumbleTimer: 0,
    },
    { id: 'p6_pil', x: 3635, y: 520, w: 170, h: 340, kind: 'pillar', hasLanterns: true },
    // Optional high pagoda eaves reached via updraft
    { id: 'p6_top', x: 3825, y: 300, w: 280, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true },
    {
      id: 'p7_c3',
      x: 3945,
      y: 540,
      w: 155,
      h: 34,
      kind: 'crumble',
      crumbleState: 'solid',
      crumbleTimer: 0,
    },
    { id: 'p8', x: 4235, y: 540, w: 760, h: 320, kind: 'cliff', hasLanterns: true, hasPine: true },
    { id: 'p8_mid', x: 4545, y: 348, w: 220, h: 26, kind: 'pagoda', oneWay: true },

    // === ZONE 3: APPROACH & SUMMIT PRECIPICE ===
    { id: 'p9_step', x: 5120, y: 492, w: 125, h: 370, kind: 'pillar' },
    { id: 'p10_summit', x: 5370, y: 540, w: 910, h: 340, kind: 'cliff', hasLanterns: true, hasPine: true },
    { id: 'p10_l', x: 5485, y: 352, w: 185, h: 26, kind: 'pillar', oneWay: true },
    { id: 'p10_r', x: 5955, y: 352, w: 185, h: 26, kind: 'pillar', oneWay: true },
  ];

  const updrafts: Updraft[] = [
    { id: 'u1', x: 1565, y: 360, w: 120, h: 310, strength: 400 },
    { id: 'u2', x: 3655, y: 205, w: 130, h: 320, strength: 560 },
  ];

  const hazards: Hazard[] = [
    { id: 'h1', x: 2795, y: 532, w: 92, h: 16, kind: 'formation_pool', phase: 0 },
    { id: 'h2', x: 4265, y: 532, w: 90, h: 16, kind: 'formation_pool', phase: 1.8 },
  ];

  const props: Prop[] = [
    { id: 'pr1', x: 640, y: 468, w: 34, h: 52, kind: 'lantern', hp: 1, drop: 'blade', broken: false },
    { id: 'pr2', x: 1390, y: 403, w: 34, h: 52, kind: 'urn', hp: 1, drop: 'heal', broken: false },
    { id: 'pr3', x: 2085, y: 488, w: 34, h: 52, kind: 'urn', hp: 1, drop: 'blade', broken: false },
    { id: 'pr4', x: 2690, y: 488, w: 34, h: 52, kind: 'lantern', hp: 1, drop: 'heal', broken: false },
    { id: 'pr5', x: 4415, y: 488, w: 34, h: 52, kind: 'urn', hp: 1, drop: 'blade', broken: false },
    { id: 'pr6', x: 4895, y: 488, w: 34, h: 52, kind: 'lantern', hp: 1, drop: 'heal', broken: false },
    { id: 'pr7', x: 5420, y: 488, w: 34, h: 52, kind: 'urn', hp: 1, drop: 'blade', broken: false },
  ];

  const pickups: Pickup[] = [
    mkPickup(485, 445, 'blade', 2),
    mkPickup(525, 412, 'blade', 2),
    mkPickup(565, 438, 'blade', 2),

    mkPickup(1065, 418, 'blade', 2),
    mkPickup(1115, 382, 'essence', 20),

    mkPickup(1510, 380, 'blade', 2),
    mkPickup(1585, 355, 'blade', 2),
    mkPickup(1660, 376, 'essence', 22),
    mkPickup(1735, 420, 'blade', 2),

    mkPickup(2340, 298, 'essence', 28),
    mkPickup(2400, 298, 'heal', 35),
    mkPickup(2460, 298, 'blade', 4),

    mkPickup(3145, 468, 'jade', 150),
    mkPickup(3425, 446, 'blade', 3),
    mkPickup(4020, 488, 'jade', 150),

    mkPickup(3885, 250, 'jade', 250),
    mkPickup(3965, 250, 'heal', 45),
    mkPickup(4045, 250, 'essence', 40),

    mkPickup(4655, 300, 'essence', 30),

    mkPickup(5182, 432, 'heal', 60),
    mkPickup(5285, 412, 'blade', 6),
    mkPickup(5390, 488, 'essence', 35),
  ];

  const checkpoints: Checkpoint[] = [
    { id: 'cp1', x: 1930, y: 540, activated: false, beatIndex: 2, label: 'Outer Encirclement' },
    { id: 'cp2', x: 4390, y: 540, activated: false, beatIndex: 3, label: 'Crimson Steep' },
    { id: 'cp3', x: 5415, y: 540, activated: false, beatIndex: 4, label: 'Summit Precipice' },
  ];

  const prompts: WorldPrompt[] = [
    { id: 'wp1', x: 390, y: 445, keyLabel: 'SPACE', actionLabel: 'JUMP' },
    { id: 'wp2', x: 790, y: 425, keyLabel: 'S · D · A', actionLabel: 'STRIKE · KICK · BLADE' },
    { id: 'wp3', x: 1410, y: 350, keyLabel: 'HOLD SPACE', actionLabel: 'GLIDE' },
    { id: 'wp4', x: 3720, y: 400, keyLabel: 'HOLD SPACE', actionLabel: 'RIDE WIND' },
    { id: 'wp5', x: 2380, y: 448, keyLabel: 'D / SHIFT', actionLabel: 'BREAK SHIELDS' },
  ];

  const initialEnemies: EnemySpawnDef[] = [
    { kind: 'swordsman', x: 860, y: 520, patrolSpan: 130 },
    { kind: 'acolyte', x: 1310, y: 455, patrolSpan: 60 },
    { kind: 'swordsman', x: 1855, y: 540, patrolSpan: 60 },
    { kind: 'acolyte', x: 2890, y: 540, patrolSpan: 40 },
  ];

  const ambushes: AmbushZone[] = [
    {
      id: 'ambush_vanguard',
      triggerX: 2150,
      minX: 2040,
      maxX: 2745,
      beatIndex: 2,
      cutsceneBefore: 'mid_vanguard',
      barkOnClear: 'gate_clear',
      currentWave: 0,
      active: false,
      cleared: false,
      waves: [
        [
          { kind: 'swordsman', x: 2560, y: 540 },
          { kind: 'warden', x: 2665, y: 540 },
        ],
        [
          { kind: 'shield', x: 2145, y: 540 },
          { kind: 'warden', x: 2645, y: 540 },
          { kind: 'acolyte', x: 2400, y: 345 },
        ],
      ],
    },
    {
      id: 'ambush_presummit',
      triggerX: 4510,
      minX: 4380,
      maxX: 4960,
      beatIndex: 3,
      barkOnClear: 'pre_summit_clear',
      currentWave: 0,
      active: false,
      cleared: false,
      waves: [
        [
          { kind: 'shield', x: 4770, y: 540 },
          { kind: 'swordsman', x: 4460, y: 540 },
          { kind: 'acolyte', x: 4655, y: 348 },
        ],
        [
          { kind: 'warden', x: 4475, y: 540 },
          { kind: 'warden', x: 4865, y: 540 },
          { kind: 'shield', x: 4680, y: 540 },
        ],
      ],
    },
    {
      id: 'ambush_boss',
      triggerX: 5560,
      minX: 5390,
      maxX: 6235,
      beatIndex: 4,
      isBoss: true,
      cutsceneBefore: 'boss_summit',
      currentWave: 0,
      active: false,
      cleared: false,
      waves: [[{ kind: 'boss', x: 6040, y: 540 }]],
    },
  ];

  const triggers: TriggerBark[] = [
    { id: 't_start', x: 110, barkKey: 'ridge_start', beatIndex: 1, fired: false },
    { id: 't_first_blade', x: 680, barkKey: 'first_blade', fired: false },
    { id: 't_pagoda', x: 1165, barkKey: 'pagoda_eaves', fired: false },
    { id: 't_glide', x: 1350, barkKey: 'glide_hint', fired: false },
    { id: 't_courtyard', x: 1840, barkKey: 'courtyard_entry', fired: false },
    {
      id: 't_bridge',
      x: 2945,
      barkKey: 'bridge_cross',
      beatIndex: 3,
      section: { eyebrow: 'SECTION II', title: 'FIVE HUNDRED YEARS' },
      fired: false,
    },
    { id: 't_updraft', x: 3600, barkKey: 'updraft_cache', fired: false },
    {
      id: 't_summit_banner',
      x: 5180,
      barkKey: 'summit_steps',
      beatIndex: 4,
      section: { eyebrow: 'SECTION III', title: 'CRIMSON SUNSET SUMMIT' },
      fired: false,
    },
  ];

  return {
    platforms,
    updrafts,
    hazards,
    props,
    pickups,
    checkpoints,
    prompts,
    ambushes,
    initialEnemies,
    npcs: [],
    triggers,
    spawn: { x: 140, y: 540 },
    worldWidth: WORLD_WIDTH,
    bossArenaMinX: 5390,
    bossArenaMaxX: 6235,
  };
}
