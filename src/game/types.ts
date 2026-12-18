export type GameMode =
  | 'title'
  | 'cutscene'
  | 'playing'
  | 'river'
  | 'paused'
  | 'gameover'
  | 'victory';

export type SpeakerId =
  | 'fang_yuan'
  | 'elder_zhao'
  | 'envoy'
  | 'fang_yuan_young'
  | 'cicada'
  | 'narrator'
  | 'rival_npc'
  | 'ally_npc';

export type BiomeId =
  | 'crimson_dusk'
  | 'spring_rain'
  | 'wolf_storm'
  | 'bone_mist'
  | 'shang_amber'
  | 'san_cha_ember'
  | 'hu_jade'
  | 'northern_blizzard';

export type HeroForm =
  | 'demon_ch1'
  | 'youth_gu_yue'
  | 'wanderer_south'
  | 'wolf_king'
  | 'immortal_zombie'
  | 'sovereign_venerable';

export type PlotArchetype =
  | 'hub_scheme'
  | 'awakening_trial'
  | 'refinement_ritual'
  | 'academy_duel'
  | 'caravan_gamble'
  | 'wilderness_hunt'
  | 'beast_tide'
  | 'siege_boss';

export type MusicThemeId =
  | 'crimson_siege'
  | 'qing_mao_rain'
  | 'hidden_cavern'
  | 'caravan_bustle'
  | 'academy_duel'
  | 'beast_tide'
  | 'reverse_flow'
  | 'river_time';

export type CutsceneId =
  | 'intro_standoff'
  | 'mid_vanguard'
  | 'boss_summit'
  | 'climax_cicada'
  | 'epilogue_awakening'
  | 'chapter_intro'
  | 'chapter_mid'
  | 'chapter_boss'
  | 'chapter_outro';

export interface ChapterRecord {
  cleared: boolean;
  bestScore: number;
  grade: 'S' | 'A' | 'B' | 'C' | null;
}

export interface ChronicleEntry {
  id: number;
  chapter: number;
  speaker: SpeakerId;
  speakerName?: string;
  speakerTitle?: string;
  text: string;
  tag: 'story' | 'quote' | 'battle' | 'boss';
}

export interface BossMeta {
  name: string;
  title: string;
  hp: number;
  phase2Quote: string;
  haloColor?: string;
}

export interface ChapterGuKit {
  hasAperture: boolean;
  canPalm: boolean;
  canKick: boolean;
  canBlade: boolean;
  canDash: boolean;
  canTempest: boolean;
  bladeLabel: string;
  ownedGu: string[];
}

export type SideQuestKind =
  | 'talk'
  | 'hope'
  | 'refine'
  | 'gamble'
  | 'duel'
  | 'hunt'
  | 'props';

export interface SideQuestDef {
  id: string;
  title: string;
  objective: string;
  rewardLabel: string;
  kind: SideQuestKind;
  target: number;
}

export interface SideQuestState extends SideQuestDef {
  progress: number;
  completed: boolean;
}

export interface NpcDef {
  id: string;
  name: string;
  role: string;
  x: number;
  style: string;
  lines: string[];
}

export interface NpcEntity {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  w: number;
  h: number;
  facing: 1 | -1;
  style: string;
  lines: string[];
  lineIndex: number;
  talked: boolean;
  animTime: number;
}

export type AudioCue =
  | 'none'
  | 'gong'
  | 'thunder'
  | 'cicada'
  | 'wind'
  | 'shatter'
  | 'rain'
  | 'blade';

export interface DialogueLine {
  id: string;
  speaker: SpeakerId;
  speakerName?: string;
  speakerTitle?: string;
  introNote?: string;
  text: string;
  cue?: AudioCue;
  /** When set, pauses auto-advance until the player holds/clicks the dramatic trigger. */
  interactivePrompt?: string;
}

export interface ChapterBeat {
  id: string;
  label: string;
  short: string;
}

export interface BarkMessage {
  id: number;
  speaker: SpeakerId;
  speakerName?: string;
  speakerTitle?: string;
  introNote?: string;
  text: string;
  duration: number;
}

export type PlatformKind = 'cliff' | 'pagoda' | 'bridge' | 'crumble' | 'pillar';

export interface Platform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind;
  oneWay?: boolean;
  /** For crumbling slabs */
  crumbleState?: 'solid' | 'shaking' | 'gone';
  crumbleTimer?: number;
  hasLanterns?: boolean;
  hasPine?: boolean;
}

export interface Updraft {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  strength: number;
}

export interface Hazard {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'formation_pool';
  phase: number;
}

export type PropKind =
  | 'lantern'
  | 'urn'
  | 'boulder'
  | 'winejar'
  | 'gamble_rock'
  | 'hope_orb'
  | 'herb'
  | 'story_clue';

export interface Prop {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PropKind;
  hp: number;
  drop: 'blade' | 'heal' | 'essence' | 'jade' | 'stone';
  broken: boolean;
  interactable?: boolean;
  label?: string;
  storyText?: string;
  storySpeaker?: SpeakerId;
  storySpeakerName?: string;
  storySpeakerTitle?: string;
}

export interface WaterZone {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  currentVx: number;
  label: string;
  maxSteps?: number;
}

export interface Pickup {
  id: number;
  x: number;
  y: number;
  vy: number;
  kind: 'blade' | 'heal' | 'essence' | 'jade' | 'stone';
  amount: number;
  bobPhase: number;
  collected: boolean;
  grounded: boolean;
}

export interface Checkpoint {
  id: string;
  x: number;
  y: number;
  activated: boolean;
  beatIndex: number;
  label: string;
}

export interface WorldPrompt {
  id: string;
  x: number;
  y: number;
  keyLabel: string;
  actionLabel: string;
  targetType?: 'npc' | 'prop' | 'ritual' | 'exit';
  targetId?: string;
}

export type EnemyKind =
  | 'swordsman'
  | 'acolyte'
  | 'warden'
  | 'shield'
  | 'boar'
  | 'wolf'
  | 'puppet'
  | 'guard'
  | 'assassin'
  | 'boss';

export type EnemyState =
  | 'idle'
  | 'patrol'
  | 'chase'
  | 'windup'
  | 'attack'
  | 'recover'
  | 'hurt'
  | 'guardBreak'
  | 'leap'
  | 'dead';

export interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  state: EnemyState;
  stateTimer: number;
  attackCooldown: number;
  attackType: 'slash' | 'bolt' | 'fan' | 'cleave' | 'wave' | 'skyseal' | 'slam' | 'barrage';
  attackHitApplied: boolean;
  homeX: number;
  patrolSpan: number;
  grounded: boolean;
  hurtFlash: number;
  animTime: number;
  shielded: boolean;
  phase: 1 | 2;
  scoreValue: number;
  ambushId?: string;
}

export interface EnemySpawnDef {
  kind: EnemyKind;
  x: number;
  y: number;
  patrolSpan?: number;
}

export interface AmbushZone {
  id: string;
  triggerX: number;
  minX: number;
  maxX: number;
  beatIndex: number;
  waves: EnemySpawnDef[][];
  currentWave: number;
  active: boolean;
  cleared: boolean;
  isBoss?: boolean;
  cutsceneBefore?: CutsceneId;
  barkOnStart?: string;
  barkOnClear?: string;
}

export interface SkySeal {
  id: number;
  x: number;
  y: number;
  w: number;
  timer: number;
  telegraph: number;
  erupted: boolean;
  damageApplied: boolean;
}

export interface Projectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  fromPlayer: boolean;
  kind: 'moonblade' | 'bolt' | 'fan' | 'wave' | 'swordbeam';
  damage: number;
  life: number;
  angle: number;
  spin: number;
  pierce: number;
  hitIds: number[];
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  shape: 'circle' | 'spark' | 'shard' | 'leaf' | 'ring';
  angle: number;
  spin: number;
}

export interface SlashArc {
  x: number;
  y: number;
  facing: 1 | -1;
  radius: number;
  startAngle: number;
  endAngle: number;
  color: string;
  coreColor: string;
  life: number;
  maxLife: number;
  thickness: number;
}

export interface Afterimage {
  x: number;
  y: number;
  facing: 1 | -1;
  life: number;
  maxLife: number;
  ducking: boolean;
  gliding: boolean;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

export interface RibbonNode {
  x: number;
  y: number;
}

export type PlayerAction =
  | 'none'
  | 'punch1'
  | 'punch2'
  | 'punch3'
  | 'kick'
  | 'airkick'
  | 'throw'
  | 'dash'
  | 'tempest'
  | 'hurt';

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  essence: number;
  maxEssence: number;
  blades: number;
  maxBlades: number;
  lives: number;
  grounded: boolean;
  ducking: boolean;
  gliding: boolean;
  coyoteTimer: number;
  jumpBuffer: number;
  action: PlayerAction;
  actionTimer: number;
  actionDuration: number;
  actionHitIds: number[];
  comboStep: 0 | 1 | 2;
  comboResetTimer: number;
  queuedAttack: 'punch' | 'kick' | 'throw' | null;
  dashCooldown: number;
  invulnTimer: number;
  hurtFlash: number;
  animTime: number;
  bladeRegenTimer: number;
  hairNodes: RibbonNode[];
  capeNodesL: RibbonNode[];
  capeNodesR: RibbonNode[];
  sashNodes: RibbonNode[];
}

export interface RiverGate {
  id: number;
  x: number;
  y: number;
  r: number;
  passed: boolean;
  barkKey?: string;
}

export interface RiverObstacle {
  id: number;
  x: number;
  y: number;
  r: number;
  angle: number;
  spin: number;
  hit: boolean;
}

export interface RiverState {
  active: boolean;
  playerY: number;
  playerVy: number;
  elapsed: number;
  duration: number;
  willpower: number;
  maxWillpower: number;
  invuln: number;
  gatesPassed: number;
  gatesTotal: number;
  gates: RiverGate[];
  obstacles: RiverObstacle[];
  spawnTimer: number;
  gateSpawnIndex: number;
  wingPhase: number;
  flash: number;
}

export type MiniGameState =
  | {
      kind: 'rock_dissection';
      title: string;
      subtitle: string;
      rockIndex: number;
      totalRocks: number;
      foundGu: number;
      cursor: number;
      dir: 1 | -1;
      speed: number;
      targetMin: number;
      targetMax: number;
      status: 'aiming' | 'result' | 'done';
      lastMessage: string;
    }
  | {
      kind: 'gu_refinement';
      title: string;
      subtitle: string;
      guName: string;
      progress: number;
      heat: number;
      sweetMin: number;
      sweetMax: number;
      status: 'channeling' | 'done';
      lastMessage: string;
    }
  | {
      kind: 'awakening_walk';
      title: string;
      subtitle: string;
      step: number;
      maxSteps: number;
      pressure: number;
      status: 'walking' | 'done';
      lastMessage: string;
    };

export interface CompiledChapter {
  n: number;
  title: string;
  bookId: number;
  bookTitle: string;
  arc: string;
  location: string;
  biome: BiomeId;
  archetype: PlotArchetype;
  heroForm: HeroForm;
  heroSpeaker: SpeakerId;
  guKit: ChapterGuKit;
  epigraph: string;
  premise: string;
  introLines: DialogueLine[];
  midLines: DialogueLine[];
  bossLines: DialogueLine[];
  outroLines: DialogueLine[];
  barks: { speaker: SpeakerId; speakerName?: string; speakerTitle?: string; text: string }[];
  npcs: NpcDef[];
  enemyRoster: EnemyKind[];
  sideQuest: SideQuestDef;
  boss: BossMeta;
  hasRiverFinale: boolean;
}

export type SkillId = 'blade' | 'palm' | 'kick' | 'dash' | 'tempest';

export interface HudSnapshot {
  mode: GameMode;
  chapter: number;
  totalChapters: number;
  bookId: number;
  arcName: string;
  archetype: PlotArchetype;
  heroForm: HeroForm;
  chapterTitle: string;
  chapterVolume: string;
  chapterLocation: string;
  chapterRealm: string;
  chapterEpigraph: string;
  unlockedChapter: number;
  clearedCount: number;
  biome: BiomeId;
  hp: number;
  maxHp: number;
  essence: number;
  maxEssence: number;
  blades: number;
  maxBlades: number;
  lives: number;
  score: number;
  primevalStones: number;
  combo: number;
  comboTimer: number;
  chapterBeat: number;
  chapterBeats: ChapterBeat[];
  guKit: ChapterGuKit;
  sideQuest: SideQuestState | null;
  activePrompt: WorldPrompt | null;
  miniGame: MiniGameState | null;
  goArrow: boolean;
  sectionBanner: { id: number; eyebrow: string; title: string } | null;
  quoteWhisper: { id: number; text: string; speaker: string } | null;
  boss: { name: string; title: string; hp: number; maxHp: number; phase: 1 | 2 } | null;
  cutscene: {
    id: CutsceneId;
    index: number;
    total: number;
    line: DialogueLine;
    promptCharge: number;
    waitingPrompt: boolean;
    lineElapsed: number;
  } | null;
  bark: BarkMessage | null;
  storyQueueCount: number;
  chronicle: ChronicleEntry[];
  river: {
    year: number;
    willpower: number;
    maxWillpower: number;
    progress: number;
    gatesPassed: number;
    gatesTotal: number;
  } | null;
  stats: {
    elapsedSec: number;
    maxCombo: number;
    foesDefeated: number;
    score: number;
  };
  mutedSfx: boolean;
  mutedVoice: boolean;
  autoAdvance: boolean;
  isSpeaking: boolean;
  speechAvailable: boolean;
  dashReady: boolean;
  tempestReady: boolean;
  skillFlash: { id: SkillId; seq: number } | null;
  checkpointLabel: string;
  canResumeFromPause: boolean;
}
