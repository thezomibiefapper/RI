import { createChapter1Level, type LevelData, type TriggerBark } from './level1';
import type {
  AmbushZone,
  Checkpoint,
  CompiledChapter,
  EnemyKind,
  EnemySpawnDef,
  Hazard,
  NpcDef,
  Pickup,
  Platform,
  Prop,
  SpeakerId,
  Updraft,
  WaterZone,
  WorldPrompt,
} from './types';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getBeatLine(
  chapter: CompiledChapter,
  idx: number
): { speaker: SpeakerId; speakerName?: string; speakerTitle?: string; text: string } {
  const bark = chapter.barks?.[idx];
  if (bark?.text) {
    return {
      speaker: bark.speaker,
      speakerName: bark.speakerName,
      speakerTitle: bark.speakerTitle,
      text: bark.text,
    };
  }
  const mid = chapter.midLines?.[idx % Math.max(1, chapter.midLines.length)];
  if (mid?.text) {
    return {
      speaker: mid.speaker,
      speakerName: mid.speakerName,
      speakerTitle: mid.speakerTitle,
      text: mid.text,
    };
  }
  return {
    speaker: chapter.heroSpeaker,
    speakerName: 'Fang Yuan',
    speakerTitle: chapter.arc,
    text: chapter.epigraph || chapter.premise || `Chapter ${chapter.n}: ${chapter.title}`,
  };
}

/**
 * Builds a plot-concurrent playable level for any of the 2,063 chapters.
 * Respects PlotArchetype, multi-tier terrain variety, interactive chapter clues,
 * Spirit Spring water wading, NPCs, Gu unlock progression, and verbatim prose.
 */
export function buildChapterLevel(chapter: CompiledChapter): LevelData {
  if (chapter.n <= 1) {
    return createChapter1Level();
  }

  const n = chapter.n;
  const rand = mulberry32(n * 7919 + 4219);
  const rInt = (lo: number, hi: number) => Math.floor(lo + rand() * (hi - lo + 1));

  let pickupId = 1;
  const mkPickup = (
    x: number,
    y: number,
    kind: Pickup['kind'],
    amount = kind === 'blade' ? 3 : kind === 'heal' ? 35 : kind === 'essence' ? 28 : kind === 'stone' ? 5 : 150 + Math.min(800, n)
  ): Pickup => ({
    id: pickupId++,
    x,
    y,
    vy: 0,
    kind,
    amount,
    bobPhase: pickupId * 0.57,
    collected: false,
    grounded: true,
  });

  const roster: EnemyKind[] =
    chapter.enemyRoster && chapter.enemyRoster.length > 0
      ? chapter.enemyRoster
      : ['swordsman', 'guard'];

  const pickRoster = (): EnemyKind => roster[Math.floor(rand() * roster.length)] ?? 'swordsman';

  const beat0 = getBeatLine(chapter, 0);
  const beat1 = getBeatLine(chapter, 1);
  const beat2 = getBeatLine(chapter, 2);

  // =========================================================================
  // 1. HUB_SCHEME: Multi-Tier Clan Village / Residence, Clues, NPCs & Intrigue
  // =========================================================================
  if (chapter.archetype === 'hub_scheme') {
    const worldW = 2840;
    const exitX = 2560;
    const platforms: Platform[] = [
      { id: `c${n}_hub_floor`, x: -80, y: 540, w: worldW + 160, h: 340, kind: 'bridge', hasLanterns: true, hasPine: true },
      // Second-floor veranda / bamboo eaves with clues & stashes
      { id: `c${n}_hub_eave1`, x: 420, y: 350, w: 380, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true },
      { id: `c${n}_hub_step1`, x: 840, y: 425, w: 170, h: 24, kind: 'pagoda', oneWay: true },
      { id: `c${n}_hub_eave2`, x: 1060, y: 345, w: 460, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true },
      { id: `c${n}_hub_eave3`, x: 1780, y: 352, w: 360, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true },
    ];

    const npcs: NpcDef[] = (chapter.npcs.length > 0
      ? chapter.npcs
      : [
          {
            id: `c${n}_witness`,
            name: chapter.boss.name || chapter.arc,
            role: 'Key Character',
            x: 920,
            style: 'elder_brown',
            lines: [beat0.text],
          },
        ]
    ).map((npc, idx) => ({
      ...npc,
      x: Math.min(2240, Math.max(430, 520 + idx * 520)),
    }));

    const clue1Label = n === 2 ? 'RAINY WINDOW' : n === 3 ? 'BEDCHAMBER DOOR' : 'INSPECT MEMORY';
    const clue2Label = n === 2 ? 'FIVE HUNDRED YEARS' : n === 3 ? 'CLAN SCROLL' : 'OBSERVE SCENE';

    const props: Prop[] = [
      {
        id: `c${n}_clue1`,
        x: 590,
        y: 296,
        w: 44,
        h: 54,
        kind: 'story_clue',
        hp: 1,
        drop: 'stone',
        broken: false,
        interactable: true,
        label: clue1Label,
        storyText: beat1.text,
        storySpeaker: beat1.speaker,
        storySpeakerName: beat1.speakerName,
        storySpeakerTitle: beat1.speakerTitle,
      },
      {
        id: `c${n}_clue2`,
        x: 1270,
        y: 291,
        w: 44,
        h: 54,
        kind: 'story_clue',
        hp: 1,
        drop: 'jade',
        broken: false,
        interactable: true,
        label: clue2Label,
        storyText: beat2.text,
        storySpeaker: beat2.speaker,
        storySpeakerName: beat2.speakerName,
        storySpeakerTitle: beat2.speakerTitle,
      },
      { id: `c${n}_hpr1`, x: 320, y: 488, w: 34, h: 52, kind: 'lantern', hp: 1, drop: 'stone', broken: false },
      { id: `c${n}_hpr2`, x: 1120, y: 488, w: 34, h: 52, kind: 'winejar', hp: 1, drop: 'heal', broken: false },
      { id: `c${n}_hpr3`, x: 1960, y: 300, w: 34, h: 52, kind: 'urn', hp: 1, drop: 'stone', broken: false },
    ];

    const pickups: Pickup[] = [
      mkPickup(480, 298, 'jade', 120),
      mkPickup(1150, 292, 'stone', 5),
      mkPickup(1880, 300, 'jade', 150),
    ];

    // If chapter explicitly involves a scuffle or bully (like Ch 3 Shen Cui / gate servant), include a test target
    const initialEnemies: EnemySpawnDef[] =
      chapter.enemyRoster.length > 0
        ? [{ kind: pickRoster(), x: 2150, y: 540, patrolSpan: 75 }]
        : [];

    const triggers: TriggerBark[] = [
      {
        id: `c${n}_hub_t1`,
        x: 170,
        barkKey: '',
        inlineSpeaker: beat0.speaker,
        inlineSpeakerName: beat0.speakerName,
        inlineSpeakerTitle: beat0.speakerTitle,
        inlineText: beat0.text,
        beatIndex: 1,
        fired: false,
      },
      {
        id: `c${n}_hub_t2`,
        x: 1480,
        barkKey: '',
        inlineSpeaker: 'narrator',
        inlineSpeakerName: 'Chronicle',
        inlineSpeakerTitle: chapter.location,
        inlineText: chapter.epigraph || chapter.premise,
        beatIndex: 2,
        fired: false,
      },
    ];

    return {
      platforms,
      updrafts: [],
      hazards: [],
      props,
      pickups,
      checkpoints: [{ id: `c${n}_cp1`, x: 1020, y: 540, activated: false, beatIndex: 2, label: chapter.location }],
      prompts: [
        { id: `c${n}_wp_exit`, x: exitX, y: 430, keyLabel: 'E', actionLabel: 'COMPLETE CHAPTER', targetType: 'exit' },
      ],
      ambushes: [],
      initialEnemies,
      npcs,
      exitX,
      isPeaceful: true,
      triggers,
      spawn: { x: 140, y: 540 },
      worldWidth: worldW,
      bossArenaMinX: 0,
      bossArenaMaxX: worldW,
    };
  }

  // =========================================================================
  // 2. AWAKENING_TRIAL: Underground Rainbow Cave & Spirit Spring River Crossing
  // =========================================================================
  if (chapter.archetype === 'awakening_trial') {
    const worldW = 2960;
    const ritualX = 2120;
    const exitX = 2660;
    const waterStart = 960;
    const waterWidth = 980;
    const bankAfterWater = waterStart + waterWidth; // 1940

    const platforms: Platform[] = [
      // West cavern bank
      { id: `c${n}_aw_west`, x: -80, y: 540, w: waterStart + 80, h: 340, kind: 'cliff', hasLanterns: true, hasPine: false },
      // Submerged Spirit Spring stone riverbed (slightly lower at y = 562 so Fang Yuan wades waist/ankle deep)
      { id: `c${n}_aw_bed`, x: waterStart, y: 562, w: waterWidth, h: 320, kind: 'bridge' },
      // Floating crystal ledges & stepping stones above the Spring
      { id: `c${n}_aw_eave1`, x: 640, y: 365, w: 260, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true },
      { id: `c${n}_aw_step1`, x: 1120, y: 410, w: 190, h: 26, kind: 'pillar', oneWay: true },
      { id: `c${n}_aw_step2`, x: 1440, y: 375, w: 220, h: 26, kind: 'pillar', oneWay: true },
      { id: `c${n}_aw_step3`, x: 1740, y: 415, w: 170, h: 26, kind: 'pillar', oneWay: true },
      // East Spirit Spring Altar bank
      { id: `c${n}_aw_east`, x: bankAfterWater, y: 540, w: worldW - bankAfterWater + 120, h: 340, kind: 'cliff', hasLanterns: true },
    ];

    const waterZones: WaterZone[] = [
      {
        id: `c${n}_spirit_spring`,
        x: waterStart,
        y: 492,
        w: waterWidth,
        h: 92,
        currentVx: n === 6 ? -115 : -80,
        label: 'SPIRIT SPRING · 27 STEPS',
        maxSteps: 27,
      },
    ];

    const props: Prop[] = [
      { id: `c${n}_ho1`, x: 1050, y: 510, w: 36, h: 48, kind: 'hope_orb', hp: 1, drop: 'jade', broken: false, interactable: true },
      { id: `c${n}_ho2`, x: 1210, y: 358, w: 36, h: 48, kind: 'hope_orb', hp: 1, drop: 'jade', broken: false, interactable: true },
      { id: `c${n}_ho3`, x: 1360, y: 510, w: 36, h: 48, kind: 'hope_orb', hp: 1, drop: 'jade', broken: false, interactable: true },
      { id: `c${n}_ho4`, x: 1540, y: 322, w: 36, h: 48, kind: 'hope_orb', hp: 1, drop: 'jade', broken: false, interactable: true },
      { id: `c${n}_ho5`, x: 1700, y: 510, w: 36, h: 48, kind: 'hope_orb', hp: 1, drop: 'stone', broken: false, interactable: true },
      {
        id: `c${n}_aw_clue`,
        x: 750,
        y: 311,
        w: 44,
        h: 54,
        kind: 'story_clue',
        hp: 1,
        drop: 'stone',
        broken: false,
        interactable: true,
        label: n === 5 ? 'LEGEND OF REN ZU' : 'RAINBOW STALACTITE',
        storyText: beat1.text,
        storySpeaker: beat1.speaker,
        storySpeakerName: beat1.speakerName,
        storySpeakerTitle: beat1.speakerTitle,
      },
    ];

    const npcs: NpcDef[] = (chapter.npcs.length > 0
      ? chapter.npcs
      : [
          {
            id: 'academy_elder',
            name: 'Academy Elder',
            role: 'Gu Yue Academy Host · Rank III',
            x: 560,
            style: 'elder_gold',
            lines: [chapter.epigraph],
          },
        ]
    ).map((npc, idx) => ({
      ...npc,
      // Place watchers on the west bank or east bank (never floating in the middle of the water!)
      x: idx < 2 ? 430 + idx * 320 : 2000 + (idx - 2) * 260,
    }));

    return {
      platforms,
      updrafts: [{ id: `c${n}_aw_up`, x: 1470, y: 220, w: 150, h: 330, strength: 390 }],
      hazards: [],
      waterZones,
      props,
      pickups: [
        mkPickup(1190, 355, 'jade', 150),
        mkPickup(1540, 320, 'jade', 180),
        mkPickup(1820, 360, 'stone', 5),
      ],
      checkpoints: [{ id: `c${n}_aw_cp`, x: 890, y: 540, activated: false, beatIndex: 2, label: 'Spirit Spring Shore' }],
      prompts: [
        { id: `c${n}_aw_p`, x: ritualX, y: 415, keyLabel: 'E', actionLabel: 'AWAKEN APERTURE (STEP 27)', targetType: 'ritual', targetId: 'awakening_walk' },
        { id: `c${n}_aw_exit`, x: exitX, y: 430, keyLabel: 'E', actionLabel: 'COMPLETE CHAPTER', targetType: 'exit' },
      ],
      ambushes: [],
      initialEnemies: [],
      npcs,
      ritualSpot: {
        id: `c${n}_aw_ritual`,
        x: ritualX,
        y: 540,
        kind: 'awakening_walk',
        label: 'Walk the Spirit Spring (Step 27)',
        completed: false,
      },
      exitX,
      isPeaceful: true,
      triggers: [
        {
          id: `c${n}_aw_t1`,
          x: 150,
          barkKey: '',
          inlineSpeaker: beat0.speaker,
          inlineSpeakerName: beat0.speakerName,
          inlineSpeakerTitle: beat0.speakerTitle,
          inlineText: beat0.text,
          beatIndex: 1,
          fired: false,
        },
        {
          id: `c${n}_aw_t2`,
          x: waterStart + 180,
          barkKey: '',
          inlineSpeaker: 'narrator',
          inlineSpeakerName: 'Chronicle',
          inlineSpeakerTitle: 'Spirit Spring River',
          inlineText:
            n === 6
              ? 'Step against the icy current! Every step deeper awakens Hope Gu inside your body.'
              : beat1.text,
          beatIndex: 2,
          fired: false,
        },
        {
          id: `c${n}_aw_t3`,
          x: bankAfterWater - 120,
          barkKey: '',
          inlineSpeaker: beat2.speaker,
          inlineSpeakerName: beat2.speakerName,
          inlineSpeakerTitle: beat2.speakerTitle,
          inlineText: beat2.text,
          beatIndex: 3,
          fired: false,
        },
      ],
      spawn: { x: 140, y: 540 },
      worldWidth: worldW,
      bossArenaMinX: 0,
      bossArenaMaxX: worldW,
    };
  }

  // =========================================================================
  // 3. REFINEMENT_RITUAL: Academy Hall / Secret Cave Refinement + Trial
  // =========================================================================
  if (chapter.archetype === 'refinement_ritual') {
    const worldW = 2940;
    const ritualX = 1360;
    const exitX = 2620;
    const hasGuardian = n >= 15;
    const hasSparring = n >= 10 && !hasGuardian;
    const platforms: Platform[] = [
      { id: `c${n}_rf_floor`, x: -80, y: 540, w: worldW + 160, h: 340, kind: 'pillar', hasLanterns: true },
      { id: `c${n}_rf_bal`, x: 640, y: 350, w: 360, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true },
      { id: `c${n}_rf_bal2`, x: 1680, y: 350, w: 360, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true },
    ];
    const ambushes: AmbushZone[] = hasGuardian
      ? [
          {
            id: `c${n}_rf_boss`,
            triggerX: 1840,
            minX: 1720,
            maxX: 2540,
            beatIndex: 4,
            isBoss: true,
            cutsceneBefore: 'chapter_boss',
            currentWave: 0,
            active: false,
            cleared: false,
            waves: [[{ kind: 'boss', x: 2320, y: 540 }]],
          },
        ]
      : [];

    const npcs = chapter.npcs.slice(0, 3).map((npc, idx) => ({
      ...npc,
      x: 420 + idx * 450,
    }));

    return {
      platforms,
      updrafts: [],
      hazards: [],
      props: [
        {
          id: `c${n}_rf_clue`,
          x: 800,
          y: 296,
          w: 44,
          h: 54,
          kind: 'story_clue',
          hp: 1,
          drop: 'essence',
          broken: false,
          interactable: true,
          label: 'GU MANUAL',
          storyText: beat1.text,
          storySpeaker: beat1.speaker,
          storySpeakerName: beat1.speakerName,
          storySpeakerTitle: beat1.speakerTitle,
        },
        { id: `c${n}_rf_p1`, x: 380, y: 488, w: 34, h: 52, kind: 'winejar', hp: 1, drop: 'essence', broken: false },
        { id: `c${n}_rf_p2`, x: 1840, y: 298, w: 34, h: 52, kind: 'lantern', hp: 1, drop: 'stone', broken: false },
        { id: `c${n}_rf_p3`, x: 1620, y: 488, w: 34, h: 52, kind: 'winejar', hp: 1, drop: 'heal', broken: false },
      ],
      pickups: [
        mkPickup(720, 296, 'essence', 35),
        mkPickup(920, 296, 'stone', 5),
        mkPickup(1800, 296, 'jade', 160),
      ],
      checkpoints: [{ id: `c${n}_rf_cp`, x: 1580, y: 540, activated: false, beatIndex: 3, label: 'Refinement Chamber' }],
      prompts: [
        { id: `c${n}_rf_pr`, x: ritualX, y: 415, keyLabel: 'E', actionLabel: 'REFINE GU IN APERTURE', targetType: 'ritual', targetId: 'gu_refinement' },
        ...(hasGuardian
          ? []
          : [{ id: `c${n}_rf_exit`, x: exitX, y: 430, keyLabel: 'E', actionLabel: 'COMPLETE CHAPTER', targetType: 'exit' as const }]),
      ],
      ambushes,
      initialEnemies: hasSparring ? [{ kind: 'puppet', x: 2040, y: 540, patrolSpan: 30 }] : [],
      npcs,
      ritualSpot: {
        id: `c${n}_rf_ritual`,
        x: ritualX,
        y: 540,
        kind: 'gu_refinement',
        label: `Refine Gu (${chapter.title.slice(0, 28)})`,
        completed: false,
      },
      exitX: hasGuardian ? undefined : exitX,
      isPeaceful: !hasGuardian,
      triggers: [
        {
          id: `c${n}_rf_t1`,
          x: 150,
          barkKey: '',
          inlineSpeaker: beat0.speaker,
          inlineSpeakerName: beat0.speakerName,
          inlineSpeakerTitle: beat0.speakerTitle,
          inlineText: beat0.text,
          beatIndex: 1,
          fired: false,
        },
        {
          id: `c${n}_rf_t2`,
          x: 1560,
          barkKey: '',
          inlineSpeaker: beat2.speaker,
          inlineSpeakerName: beat2.speakerName,
          inlineSpeakerTitle: beat2.speakerTitle,
          inlineText: beat2.text,
          beatIndex: 3,
          fired: false,
        },
      ],
      spawn: { x: 140, y: 540 },
      worldWidth: worldW,
      bossArenaMinX: 1720,
      bossArenaMaxX: 2540,
    };
  }

  // =========================================================================
  // 4. CARAVAN_GAMBLE: Caravan Stalls, Fossil Dissection & Rival Clash
  // =========================================================================
  if (chapter.archetype === 'caravan_gamble') {
    const worldW = 3100;
    const ritualX = 1480;
    const exitX = 2780;
    const platforms: Platform[] = [
      { id: `c${n}_cg_road`, x: -80, y: 540, w: worldW + 160, h: 340, kind: 'bridge', hasLanterns: true },
      { id: `c${n}_cg_awning1`, x: 540, y: 350, w: 320, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true },
      { id: `c${n}_cg_awning2`, x: 1180, y: 350, w: 280, h: 28, kind: 'pagoda', oneWay: true },
      { id: `c${n}_cg_awning3`, x: 1780, y: 350, w: 320, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true },
    ];
    const props: Prop[] = [
      { id: `c${n}_gr1`, x: 760, y: 486, w: 48, h: 54, kind: 'gamble_rock', hp: 2, drop: 'stone', broken: false, interactable: true },
      { id: `c${n}_gr2`, x: 1120, y: 486, w: 48, h: 54, kind: 'gamble_rock', hp: 2, drop: 'stone', broken: false, interactable: true },
      { id: `c${n}_gr3`, x: 1860, y: 486, w: 48, h: 54, kind: 'gamble_rock', hp: 2, drop: 'jade', broken: false, interactable: true },
      {
        id: `c${n}_cg_clue`,
        x: 680,
        y: 296,
        w: 44,
        h: 54,
        kind: 'story_clue',
        hp: 1,
        drop: 'stone',
        broken: false,
        interactable: true,
        label: 'CARAVAN LEDGER',
        storyText: beat1.text,
        storySpeaker: beat1.speaker,
        storySpeakerName: beat1.speakerName,
        storySpeakerTitle: beat1.speakerTitle,
      },
      { id: `c${n}_cg_jar`, x: 430, y: 488, w: 34, h: 52, kind: 'winejar', hp: 1, drop: 'heal', broken: false },
    ];

    const hasCaravanFoe = n >= 44;
    const ambushes: AmbushZone[] = hasCaravanFoe
      ? [
          {
            id: `c${n}_cg_amb`,
            triggerX: 2120,
            minX: 1980,
            maxX: 2940,
            beatIndex: 4,
            isBoss: true,
            cutsceneBefore: 'chapter_boss',
            currentWave: 0,
            active: false,
            cleared: false,
            waves: [[{ kind: 'boss', x: 2660, y: 540 }]],
          },
        ]
      : [];

    return {
      platforms,
      updrafts: [],
      hazards: [],
      props,
      pickups: [
        mkPickup(620, 296, 'stone', 5),
        mkPickup(1910, 296, 'jade', 180),
      ],
      checkpoints: [{ id: `c${n}_cg_cp`, x: 1680, y: 540, activated: false, beatIndex: 3, label: 'Rock Dissection Pavilion' }],
      prompts: [
        { id: `c${n}_cg_p`, x: ritualX, y: 415, keyLabel: 'E', actionLabel: 'DISSECT PURPLE GOLD ROCK', targetType: 'ritual', targetId: 'rock_dissection' },
        ...(hasCaravanFoe
          ? []
          : [{ id: `c${n}_cg_ex`, x: exitX, y: 430, keyLabel: 'E', actionLabel: 'LEAVE MARKET', targetType: 'exit' as const }]),
      ],
      ambushes,
      initialEnemies: hasCaravanFoe ? [{ kind: 'guard', x: 2220, y: 540, patrolSpan: 60 }] : [],
      npcs: (chapter.npcs.length > 0
        ? chapter.npcs
        : [{ id: 'caravan_merchant', name: 'Caravan Master', role: 'Purple Gold Stall', x: 960, style: 'merchant_amber', lines: [chapter.epigraph] }]
      ).map((npc, idx) => ({ ...npc, x: 560 + idx * 460 })),
      ritualSpot: {
        id: `c${n}_cg_ritual`,
        x: ritualX,
        y: 540,
        kind: 'rock_dissection',
        label: 'Dissect Purple Gold Rocks',
        completed: false,
      },
      exitX: hasCaravanFoe ? undefined : exitX,
      isPeaceful: !hasCaravanFoe,
      triggers: [
        {
          id: `c${n}_cg_t1`,
          x: 150,
          barkKey: '',
          inlineSpeaker: beat0.speaker,
          inlineSpeakerName: beat0.speakerName,
          inlineSpeakerTitle: beat0.speakerTitle,
          inlineText: beat0.text,
          beatIndex: 1,
          fired: false,
        },
      ],
      spawn: { x: 140, y: 540 },
      worldWidth: worldW,
      bossArenaMinX: 1980,
      bossArenaMaxX: 2940,
    };
  }

  // =========================================================================
  // 5. ACADEMY_DUEL: Courtyard Arena, Spectators & Battle Stage Showdown
  // =========================================================================
  if (chapter.archetype === 'academy_duel') {
    const worldW = 3260;
    const platforms: Platform[] = [
      { id: `c${n}_ad_floor`, x: -80, y: 540, w: worldW + 160, h: 340, kind: 'cliff', hasLanterns: true, hasPine: true },
      { id: `c${n}_ad_e1`, x: 500, y: 350, w: 300, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true },
      { id: `c${n}_ad_e2`, x: 1220, y: 350, w: 280, h: 28, kind: 'pagoda', oneWay: true },
      { id: `c${n}_ad_e3`, x: 2180, y: 350, w: 240, h: 28, kind: 'pagoda', oneWay: true },
      { id: `c${n}_ad_e4`, x: 2660, y: 350, w: 240, h: 28, kind: 'pagoda', oneWay: true },
    ];
    const props: Prop[] = [
      {
        id: `c${n}_ad_clue`,
        x: 630,
        y: 296,
        w: 44,
        h: 54,
        kind: 'story_clue',
        hp: 1,
        drop: 'essence',
        broken: false,
        interactable: true,
        label: 'ARENA RULES',
        storyText: beat1.text,
        storySpeaker: beat1.speaker,
        storySpeakerName: beat1.speakerName,
        storySpeakerTitle: beat1.speakerTitle,
      },
      { id: `c${n}_ad_pup1`, x: 860, y: 400, w: 50, h: 140, kind: 'urn', hp: 2, drop: 'essence', broken: false },
      { id: `c${n}_ad_pup2`, x: 1020, y: 400, w: 50, h: 140, kind: 'lantern', hp: 2, drop: 'blade', broken: false },
      { id: `c${n}_ad_jar`, x: 1620, y: 488, w: 34, h: 52, kind: 'winejar', hp: 1, drop: 'heal', broken: false },
    ];

    const arenaMin = 2000;
    const arenaMax = 3100;
    const ambushes: AmbushZone[] = [
      {
        id: `c${n}_ad_w1`,
        triggerX: 1180,
        minX: 1000,
        maxX: 1800,
        beatIndex: 2,
        currentWave: 0,
        active: false,
        cleared: false,
        waves: [
          [
            { kind: 'puppet', x: 1460, y: 540 },
            { kind: pickRoster(), x: 1660, y: 540 },
          ],
        ],
      },
      {
        id: `c${n}_ad_boss`,
        triggerX: 2160,
        minX: arenaMin,
        maxX: arenaMax,
        beatIndex: 4,
        isBoss: true,
        cutsceneBefore: 'chapter_boss',
        currentWave: 0,
        active: false,
        cleared: false,
        waves: [[{ kind: 'boss', x: 2820, y: 540 }]],
      },
    ];

    return {
      platforms,
      updrafts: [],
      hazards: [],
      props,
      pickups: [
        mkPickup(1340, 296, 'essence', 35),
        mkPickup(1880, 488, 'heal', 55),
        mkPickup(1940, 488, 'blade', 5),
      ],
      checkpoints: [
        { id: `c${n}_ad_cp1`, x: 930, y: 540, activated: false, beatIndex: 2, label: 'Training Yard' },
        { id: `c${n}_ad_cp2`, x: 1960, y: 540, activated: false, beatIndex: 4, label: 'Duel Stage' },
      ],
      prompts: [],
      ambushes,
      initialEnemies: [{ kind: 'puppet', x: 740, y: 540, patrolSpan: 20 }],
      npcs: chapter.npcs.slice(0, 3).map((npc, idx) => ({ ...npc, x: 400 + idx * 450 })),
      triggers: [
        {
          id: `c${n}_ad_t1`,
          x: 130,
          barkKey: '',
          inlineSpeaker: beat0.speaker,
          inlineSpeakerName: beat0.speakerName,
          inlineSpeakerTitle: beat0.speakerTitle,
          inlineText: beat0.text,
          beatIndex: 1,
          fired: false,
        },
        {
          id: `c${n}_ad_tboss`,
          x: 2000,
          barkKey: '',
          inlineSpeaker: 'rival_npc',
          inlineSpeakerName: chapter.boss.name,
          inlineSpeakerTitle: 'Duel Challenger',
          inlineText: chapter.boss.phase2Quote || `${chapter.boss.name} steps onto the stage!`,
          beatIndex: 4,
          section: { eyebrow: 'DUEL CHALLENGE', title: chapter.boss.name.toUpperCase() },
          fired: false,
        },
      ],
      spawn: { x: 140, y: 540 },
      worldWidth: worldW,
      bossArenaMinX: arenaMin,
      bossArenaMaxX: arenaMax,
    };
  }

  // =========================================================================
  // 6 / 7 / 8. WILDERNESS_HUNT, BEAST_TIDE & SIEGE_BOSS (5 Terrain Layouts!)
  // =========================================================================
  const isWilderness = chapter.archetype === 'wilderness_hunt';
  const isBeastTide = chapter.archetype === 'beast_tide';
  const layoutVariant = (n + (isBeastTide ? 2 : isWilderness ? 1 : 0)) % 5;

  const platforms: Platform[] = [];
  const updrafts: Updraft[] = [];
  const hazards: Hazard[] = [];
  const props: Prop[] = [];
  const pickups: Pickup[] = [];
  const checkpoints: Checkpoint[] = [];
  const prompts: WorldPrompt[] = [];
  const initialEnemies: EnemySpawnDef[] = [];
  const triggers: TriggerBark[] = [];

  let cursor = -80;
  platforms.push({
    id: `c${n}_p1`,
    x: cursor,
    y: 540,
    w: 520,
    h: 340,
    kind: 'cliff',
    hasPine: true,
    hasLanterns: true,
  });
  triggers.push({
    id: `c${n}_t1`,
    x: 120,
    barkKey: '',
    inlineSpeaker: beat0.speaker,
    inlineSpeakerName: beat0.speakerName,
    inlineSpeakerTitle: beat0.speakerTitle,
    inlineText: beat0.text,
    beatIndex: 1,
    fired: false,
  });
  cursor += 520;

  // --- ZONE 1 VARIED GEOMETRY (5 distinct silhouettes) ---
  if (layoutVariant === 0) {
    // Terraced Ascending Ridge
    platforms.push({ id: `c${n}_p2`, x: cursor + 90, y: 495, w: 420, h: 385, kind: 'cliff', hasPine: true });
    initialEnemies.push({ kind: pickRoster(), x: cursor + 290, y: 495, patrolSpan: 90 });
    pickups.push(mkPickup(cursor + 45, 430, 'blade', 2));
    cursor += 90 + 420;
    platforms.push({ id: `c${n}_p3`, x: cursor + 110, y: 435, w: 340, h: 45, kind: 'pagoda', hasLanterns: true });
    initialEnemies.push({ kind: pickRoster(), x: cursor + 270, y: 435, patrolSpan: 65 });
    cursor += 110 + 340;
  } else if (layoutVariant === 1) {
    // Twin-Tier Rooftop & Street (High pagoda eaves over lower street)
    platforms.push({ id: `c${n}_p2_low`, x: cursor + 40, y: 540, w: 860, h: 340, kind: 'bridge', hasLanterns: true });
    platforms.push({ id: `c${n}_p2_hi1`, x: cursor + 130, y: 350, w: 280, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true });
    platforms.push({ id: `c${n}_p2_hi2`, x: cursor + 510, y: 325, w: 280, h: 28, kind: 'pagoda', oneWay: true });
    initialEnemies.push({ kind: pickRoster(), x: cursor + 340, y: 540, patrolSpan: 110 });
    initialEnemies.push({ kind: 'acolyte', x: cursor + 650, y: 325, patrolSpan: 40 });
    pickups.push(mkPickup(cursor + 260, 295, 'jade', 150));
    pickups.push(mkPickup(cursor + 630, 270, 'essence', 30));
    cursor += 40 + 860;
  } else if (layoutVariant === 2) {
    // Grotto Pillars & Updraft Chasm
    platforms.push({ id: `c${n}_p2_a`, x: cursor + 105, y: 505, w: 185, h: 375, kind: 'pillar', hasLanterns: true });
    pickups.push(mkPickup(cursor + 52, 440, 'blade', 2));
    cursor += 105 + 185;
    updrafts.push({ id: `c${n}_up_early`, x: cursor + 45, y: 260, w: 120, h: 360, strength: 480 });
    platforms.push({ id: `c${n}_p2_b`, x: cursor + 210, y: 420, w: 280, h: 42, kind: 'crumble', crumbleState: 'solid', crumbleTimer: 0 });
    pickups.push(mkPickup(cursor + 340, 365, 'essence', 28));
    cursor += 210 + 280;
  } else if (layoutVariant === 3) {
    // Fortified Gate Towers
    platforms.push({ id: `c${n}_p2_gate`, x: cursor + 80, y: 530, w: 720, h: 350, kind: 'cliff', hasLanterns: true });
    platforms.push({ id: `c${n}_p2_twr`, x: cursor + 270, y: 342, w: 260, h: 28, kind: 'pillar', oneWay: true });
    initialEnemies.push({ kind: 'shield', x: cursor + 460, y: 530, patrolSpan: 70 });
    props.push({ id: `c${n}_pr_twr`, x: cursor + 380, y: 288, w: 34, h: 54, kind: 'winejar', hp: 1, drop: 'heal', broken: false });
    cursor += 80 + 720;
  } else {
    // Windswept Descending Gorge
    platforms.push({ id: `c${n}_p2_down`, x: cursor + 95, y: 565, w: 460, h: 315, kind: 'cliff', hasPine: true });
    initialEnemies.push({ kind: pickRoster(), x: cursor + 310, y: 565, patrolSpan: 100 });
    cursor += 95 + 460;
    platforms.push({ id: `c${n}_p3_span`, x: cursor + 115, y: 485, w: 320, h: 38, kind: 'bridge', hasLanterns: true });
    initialEnemies.push({ kind: pickRoster(), x: cursor + 280, y: 485, patrolSpan: 70 });
    cursor += 115 + 320;
  }

  // Updraft glide crossing into Main Zone 2
  const glideGap = rInt(260, 305);
  updrafts.push({ id: `c${n}_u1`, x: cursor + glideGap * 0.3, y: 310, w: 125, h: 360, strength: 420 });
  pickups.push(mkPickup(cursor + glideGap * 0.35, 390, 'blade', 2));
  pickups.push(mkPickup(cursor + glideGap * 0.65, 375, 'essence', 24));
  cursor += glideGap;

  // --- ZONE 2: MAIN AMBUSH & INTERACTIVE STORY CLUE ---
  const p4Start = cursor;
  const p4w = 1040;
  const p4y = 540;
  platforms.push({
    id: `c${n}_p4`,
    x: p4Start,
    y: p4y,
    w: p4w,
    h: 340,
    kind: layoutVariant % 2 === 0 ? 'bridge' : 'cliff',
    hasLanterns: true,
    hasPine: isWilderness,
  });
  platforms.push({ id: `c${n}_p4_eave`, x: p4Start + 355, y: 348, w: 320, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true });
  pickups.push(mkPickup(p4Start + 430, 295, 'essence', 28));
  pickups.push(mkPickup(p4Start + 505, 295, 'heal', 35));
  pickups.push(mkPickup(p4Start + 580, 295, 'blade', 4));

  props.push({
    id: `c${n}_clue_mid`,
    x: p4Start + 490,
    y: 294,
    w: 44,
    h: 54,
    kind: 'story_clue',
    hp: 1,
    drop: 'stone',
    broken: false,
    interactable: true,
    label: 'CHRONICLE TRACE',
    storyText: beat1.text,
    storySpeaker: beat1.speaker,
    storySpeakerName: beat1.speakerName,
    storySpeakerTitle: beat1.speakerTitle,
  });

  checkpoints.push({
    id: `c${n}_cp1`,
    x: p4Start + 125,
    y: p4y,
    activated: false,
    beatIndex: 2,
    label: chapter.location,
  });
  props.push({
    id: `c${n}_pr3`,
    x: p4Start + 245,
    y: p4y - 52,
    w: 36,
    h: 52,
    kind: isWilderness ? 'herb' : 'winejar',
    hp: 1,
    drop: 'heal',
    broken: false,
  });
  if (!isWilderness && layoutVariant !== 1) {
    hazards.push({ id: `c${n}_hz1`, x: p4Start + 895, y: p4y - 8, w: 88, h: 16, kind: 'formation_pool', phase: rand() * 3 });
  }

  const amb1Min = p4Start + 200;
  const amb1Max = p4Start + 860;
  const amb1Waves: EnemySpawnDef[][] = [
    [
      { kind: pickRoster(), x: amb1Max - 140, y: p4y },
      { kind: pickRoster(), x: amb1Max - 55, y: p4y },
    ],
    [
      { kind: pickRoster(), x: amb1Min + 95, y: p4y },
      { kind: pickRoster(), x: amb1Max - 80, y: p4y },
      { kind: pickRoster(), x: p4Start + 510, y: 348 },
    ],
  ];
  cursor = p4Start + p4w;

  // --- ZONE 3: BRIDGE / SECRET CACHE TO BOSS ARENA ---
  cursor += 120;
  platforms.push({ id: `c${n}_cr_1`, x: cursor, y: 515, w: 175, h: 36, kind: 'crumble', crumbleState: 'solid', crumbleTimer: 0 });
  pickups.push(mkPickup(cursor + 88, 460, 'jade'));
  cursor += 175 + 120;
  platforms.push({ id: `c${n}_pil`, x: cursor, y: 520, w: 185, h: 340, kind: 'pillar', hasLanterns: true });
  updrafts.push({ id: `c${n}_u2`, x: cursor + 24, y: 205, w: 130, h: 318, strength: 560 });
  platforms.push({ id: `c${n}_secret`, x: cursor + 195, y: 300, w: 280, h: 28, kind: 'pagoda', oneWay: true, hasLanterns: true });
  pickups.push(mkPickup(cursor + 255, 248, 'jade', 260));
  pickups.push(mkPickup(cursor + 335, 248, 'heal', 50));
  pickups.push(mkPickup(cursor + 415, 248, 'stone', 5));
  cursor += 185 + 125;

  // --- ZONE 4: BOSS ARENA ---
  const bossStart = cursor;
  const bossW = 940;
  platforms.push({ id: `c${n}_summit`, x: bossStart, y: 540, w: bossW, h: 340, kind: 'cliff', hasLanterns: true, hasPine: true });
  platforms.push({ id: `c${n}_bl`, x: bossStart + 120, y: 350, w: 185, h: 26, kind: 'pillar', oneWay: true });
  platforms.push({ id: `c${n}_br`, x: bossStart + bossW - 305, y: 350, w: 185, h: 26, kind: 'pillar', oneWay: true });
  checkpoints.push({
    id: `c${n}_cp3`,
    x: bossStart + 55,
    y: 540,
    activated: false,
    beatIndex: 4,
    label: chapter.boss.name,
  });
  pickups.push(mkPickup(bossStart + 80, 488, 'heal', 65));
  pickups.push(mkPickup(bossStart + 125, 488, 'blade', 6));
  triggers.push({
    id: `c${n}_t_boss`,
    x: bossStart - 130,
    barkKey: '',
    inlineSpeaker: beat2.speaker,
    inlineSpeakerName: beat2.speakerName || chapter.boss.name,
    inlineSpeakerTitle: beat2.speakerTitle || chapter.boss.title,
    inlineText: chapter.boss.phase2Quote || beat2.text,
    beatIndex: 4,
    section: { eyebrow: `CHAPTER ${n}`, title: chapter.boss.name.toUpperCase() },
    fired: false,
  });

  const bossArenaMinX = bossStart + 20;
  const bossArenaMaxX = bossStart + bossW - 45;

  const ambushes: AmbushZone[] = [
    {
      id: `c${n}_amb1`,
      triggerX: amb1Min + 135,
      minX: amb1Min,
      maxX: amb1Max,
      beatIndex: 2,
      cutsceneBefore: 'chapter_mid',
      barkOnClear: 'gate_clear',
      currentWave: 0,
      active: false,
      cleared: false,
      waves: amb1Waves,
    },
    {
      id: `c${n}_boss`,
      triggerX: bossStart + 185,
      minX: bossArenaMinX,
      maxX: bossArenaMaxX,
      beatIndex: 4,
      isBoss: true,
      cutsceneBefore: 'chapter_boss',
      currentWave: 0,
      active: false,
      cleared: false,
      waves: [[{ kind: 'boss', x: bossStart + bossW - 220, y: 540 }]],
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
    npcs: chapter.npcs.slice(0, 2).map((npc, idx) => ({ ...npc, x: 300 + idx * 140 })),
    triggers,
    spawn: { x: 140, y: 540 },
    worldWidth: bossStart + bossW + 240,
    bossArenaMinX,
    bossArenaMaxX,
  };
}
