import { AudioEngine } from './audio';
import { BIOMES } from './biomes';
import { BARKS, CHAPTER_BEATS, CUTSCENES } from './chapter1Script';
import { renderCutscene } from './cutscenes';
import { createChapter1Level, PHYSICS, PIT_Y, VIRTUAL_HEIGHT, type LevelData } from './level1';
import { buildChapterLevel } from './levelGen';
import { renderGameWorld, renderRiverOfTime, renderTitleScene } from './renderer';
import {
  buildChapterCutscene,
  deriveGuKitForChapter,
  getChapterMetaSync,
  getChapterMusicTheme,
  loadChapterDetail,
  pickRandom,
  preloadChapterDetail,
  toChapterMeta,
  TOTAL_CHAPTERS,
  type ChapterMeta,
} from './sagaData';
import type {
  Afterimage,
  AmbushZone,
  BarkMessage,
  ChapterGuKit,
  ChapterRecord,
  ChronicleEntry,
  CompiledChapter,
  CutsceneId,
  DialogueLine,
  Enemy,
  EnemyKind,
  EnemySpawnDef,
  FloatingText,
  GameMode,
  HudSnapshot,
  MiniGameState,
  NpcEntity,
  Particle,
  Player,
  Projectile,
  Prop,
  RibbonNode,
  RiverState,
  SideQuestState,
  SkillId,
  SkySeal,
  SlashArc,
  SpeakerId,
  WorldPrompt,
} from './types';
import { VoiceEngine } from './voice';

const STORAGE_KEY = 'ri_spring_autumn_progress_v2';

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function aabb(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function makeRibbon(x: number, y: number, count: number): RibbonNode[] {
  return Array.from({ length: count }, (_, i) => ({ x: x - i * 10, y: y + i * 3 }));
}

function updateRibbon(nodes: RibbonNode[], anchorX: number, anchorY: number, segLen: number, windX: number, windY: number, dt: number) {
  if (nodes.length === 0) return;
  nodes[0].x = anchorX;
  nodes[0].y = anchorY;
  for (let i = 1; i < nodes.length; i++) {
    const prev = nodes[i - 1];
    const cur = nodes[i];
    cur.x += windX * dt;
    cur.y += windY * dt;
    const dx = cur.x - prev.x;
    const dy = cur.y - prev.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    if (dist > segLen) {
      cur.x = prev.x + (dx / dist) * segLen;
      cur.y = prev.y + (dy / dist) * segLen;
    }
  }
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHud: (snap: HudSnapshot) => void;
  private audio = new AudioEngine();
  private voice: VoiceEngine;

  private rafId: number | null = null;
  private lastTs = 0;
  private accumulator = 0;
  private readonly fixedDt = 1 / 60;
  private hudTimer = 0;

  private viewW = 1280;
  private viewH = VIRTUAL_HEIGHT;
  private time = 0;
  private mode: GameMode = 'title';
  private pausedFrom: GameMode = 'playing';

  private level: LevelData = createChapter1Level();
  private player: Player;
  private enemies: Enemy[] = [];
  private npcs: NpcEntity[] = [];
  private projectiles: Projectile[] = [];
  private skySeals: SkySeal[] = [];
  private particles: Particle[] = [];
  private slashArcs: SlashArc[] = [];
  private afterimages: Afterimage[] = [];
  private floatingTexts: FloatingText[] = [];

  private nextId = 100;
  private cameraX = 0;
  private cameraY = 0;
  private lookOffsetY = 0;
  private shakeMag = 0;
  private hitstop = 0;
  private screenFlash = { color: '#ffffff', alpha: 0 };

  private score = 0;
  private primevalStones = 0;
  private combo = 0;
  private comboTimer = 0;
  private maxCombo = 0;
  private foesDefeated = 0;
  private elapsedSec = 0;
  private chapterBeat = 0;
  private goArrowTimer = 0;
  private sectionBanner: { id: number; eyebrow: string; title: string; timer: number } | null = null;
  private bannerSeq = 1;
  private bark: (BarkMessage & { timer: number }) | null = null;
  private storyQueue: Array<{
    speaker: SpeakerId;
    speakerName?: string;
    speakerTitle?: string;
    introNote?: string;
    text: string;
    tag: ChronicleEntry['tag'];
    duration: number;
  }> = [];
  private introducedCharacters = new Set<string>();
  private barkSeq = 1;
  private currentChapter = 1;
  private chapterLoadSeq = 0;
  private chapterMeta: ChapterMeta = getChapterMetaSync(1);
  private chapterDetail: CompiledChapter | null = null;
  private guKit: ChapterGuKit = deriveGuKitForChapter(1);
  private sideQuest: SideQuestState | null = null;
  private activePrompt: WorldPrompt | null = null;
  private miniGame: MiniGameState | null = null;

  private unlockedChapter = 1;
  private records: Record<number, ChapterRecord> = {};
  private chronicle: ChronicleEntry[] = [];
  private chronicleSeq = 1;
  private quoteWhisper: { id: number; text: string; speaker: string; timer: number } | null = null;
  private exploreQuoteTimer = 14;
  private waterWalkProgress = 0;

  private checkpoint = { x: 140, y: 540, label: 'Crimson Sunset Summit', beatIndex: 1 };
  private skillFlash: { id: SkillId; seq: number } | null = null;
  private skillSeq = 1;

  // Cutscene state
  private cutsceneId: CutsceneId = 'intro_standoff';
  private activeCutsceneLines: DialogueLine[] = [];
  private cutsceneIndex = 0;
  private cutsceneSceneTime = 0;
  private cutsceneLineTime = 0;
  private cutsceneNextAction: () => void = () => {};
  private promptCharge = 0;
  private holdingCicadaBtn = false;
  private autoAdvance = true;
  private autoAdvancePending: number | null = null;
  private dropThroughTimer = 0;
  private bossDefeatTimer = 0;
  private quickClimaxMode = false;

  // River of Time finale state
  private river: RiverState = this.createFreshRiver();
  private riverPointerY: number | null = null;

  // Input state
  private keys = new Set<string>();
  private virtualKeys = { left: false, right: false, up: false, down: false, jump: false };

  constructor(canvas: HTMLCanvasElement, onHud: (snap: HudSnapshot) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D rendering context');
    this.ctx = ctx;
    this.onHud = onHud;

    this.voice = new VoiceEngine((speaking) => {
      this.audio.setVoiceDuck(speaking);
      this.emitHud();
    });

    this.loadProgress();
    this.player = this.createPlayer(this.level.spawn.x, this.level.spawn.y);
    this.spawnInitialEnemies();
    this.handleResize();

    // Warm Chapter 1 pack in background
    void loadChapterDetail(1).then((detail) => {
      if (!this.chapterDetail && this.currentChapter === 1) {
        this.chapterDetail = detail;
        this.chapterMeta = toChapterMeta(detail);
        this.guKit = detail.guKit;
        this.emitHud();
      }
    });

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);

    this.emitHud();
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private createPlayer(x: number, groundY: number): Player {
    // 1.9x larger Cobblebot-Caper hero proportions (~148px tall)
    const h = 148;
    const w = 54;
    const py = groundY - h;
    return {
      x,
      y: py,
      vx: 0,
      vy: 0,
      w,
      h,
      facing: 1,
      hp: 100,
      maxHp: 100,
      essence: this.guKit.hasAperture ? 35 : 0,
      maxEssence: 100,
      blades: this.guKit.canBlade ? 10 : 0,
      maxBlades: 18,
      lives: 4,
      grounded: false,
      ducking: false,
      gliding: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      action: 'none',
      actionTimer: 0,
      actionDuration: 0,
      actionHitIds: [],
      comboStep: 0,
      comboResetTimer: 0,
      queuedAttack: null,
      dashCooldown: 0,
      invulnTimer: 0,
      hurtFlash: 0,
      animTime: 0,
      bladeRegenTimer: 0,
      hairNodes: makeRibbon(x + 24, py + 20, 6),
      capeNodesL: makeRibbon(x + 20, py + 42, 6),
      capeNodesR: makeRibbon(x + 20, py + 48, 5),
      sashNodes: makeRibbon(x + 20, py + 86, 5),
    };
  }

  private createFreshRiver(): RiverState {
    return {
      active: false,
      playerY: VIRTUAL_HEIGHT * 0.48,
      playerVy: 0,
      elapsed: 0,
      duration: 21,
      willpower: 100,
      maxWillpower: 100,
      invuln: 0,
      gatesPassed: 0,
      gatesTotal: 5,
      gates: [],
      obstacles: [],
      spawnTimer: 0.7,
      gateSpawnIndex: 0,
      wingPhase: 0,
      flash: 0.85,
    };
  }

  private handleResize = () => {
    const parent = this.canvas.parentElement;
    const cw = parent ? parent.clientWidth : window.innerWidth;
    const ch = parent ? parent.clientHeight : window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(cw * dpr));
    this.canvas.height = Math.max(1, Math.floor(ch * dpr));
    this.canvas.style.width = `${cw}px`;
    this.canvas.style.height = `${ch}px`;
    const aspect = cw / Math.max(1, ch);
    this.viewH = VIRTUAL_HEIGHT;
    this.viewW = clamp(VIRTUAL_HEIGHT * aspect, 820, 1760);
  };

  private handleBlur = () => {
    this.keys.clear();
    this.holdingCicadaBtn = false;
    this.virtualKeys = { left: false, right: false, up: false, down: false, jump: false };
    if (this.mode === 'playing' || this.mode === 'river') {
      this.togglePause();
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (this.mode !== 'river') return;
    if (e.buttons > 0 || e.pointerType === 'touch') {
      const rect = this.canvas.getBoundingClientRect();
      this.riverPointerY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * this.viewH;
    }
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.audio.unlock();
    this.voice.unlock();
    if (this.mode === 'river') {
      const rect = this.canvas.getBoundingClientRect();
      this.riverPointerY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * this.viewH;
    }
  };

  private handlePointerUp = () => {
    this.riverPointerY = null;
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (
      [
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'Space',
        'KeyA',
        'KeyS',
        'KeyD',
        'KeyJ',
        'KeyK',
        'KeyL',
        'KeyQ',
        'KeyF',
        'KeyE',
        'Enter',
        'Tab',
      ].includes(code)
    ) {
      e.preventDefault();
    }

    const wasDown = this.keys.has(code);
    this.keys.add(code);
    this.audio.unlock();
    this.voice.unlock();

    if (wasDown) return;

    if (code === 'Tab' && (this.mode === 'playing' || this.mode === 'river')) {
      this.advanceBark();
      return;
    }

    if (code === 'Escape' || code === 'KeyP') {
      if (this.miniGame) {
        this.closeMiniGame();
        return;
      }
      if (this.mode === 'playing' || this.mode === 'river' || this.mode === 'paused') {
        this.togglePause();
      }
      return;
    }

    if (this.mode === 'title' && (code === 'Enter' || code === 'Space')) {
      this.startGame();
      return;
    }

    if (this.mode === 'cutscene') {
      if (code === 'KeyE' || code === 'Enter' || code === 'Space') {
        const line = this.activeCutsceneLines[this.cutsceneIndex];
        if (!line?.interactivePrompt) {
          this.advanceDialogue();
        }
      }
      return;
    }

    if (this.mode === 'playing') {
      if (this.miniGame) {
        if (code === 'KeyE' || code === 'Space' || code === 'Enter' || code === 'ArrowRight') {
          this.miniGameAction();
        }
        return;
      }

      if (code === 'KeyE') {
        this.interact();
      } else if (code === 'Space') {
        if (this.isDownHeld() && this.player.grounded && this.isOnOneWayPlatform()) {
          this.dropThroughTimer = 0.24;
          this.player.y += 4;
          this.player.grounded = false;
        } else {
          this.player.jumpBuffer = PHYSICS.jumpBuffer;
        }
      } else if (code === 'KeyA' || code === 'KeyJ') {
        this.triggerSkill('blade');
      } else if (code === 'KeyS' || code === 'KeyK') {
        this.triggerSkill('palm');
      } else if (code === 'KeyD' || code === 'KeyL') {
        this.triggerSkill('kick');
      } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
        this.triggerSkill('dash');
      } else if (code === 'KeyQ' || code === 'KeyF') {
        this.triggerSkill('tempest');
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  // === PUBLIC UI API ===

  public unlockAudio() {
    this.audio.unlock();
    this.voice.unlock();
  }

  private loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('ri_spring_autumn_progress_v1');
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        unlockedChapter?: number;
        records?: Record<number, ChapterRecord>;
        primevalStones?: number;
      };
      if (typeof parsed.unlockedChapter === 'number') {
        this.unlockedChapter = clamp(parsed.unlockedChapter, 1, TOTAL_CHAPTERS);
      }
      if (parsed.records && typeof parsed.records === 'object') {
        this.records = parsed.records;
      }
      if (typeof parsed.primevalStones === 'number') {
        this.primevalStones = Math.max(0, parsed.primevalStones);
      }
    } catch {
      // Ignore storage errors
    }
  }

  private saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          unlockedChapter: this.unlockedChapter,
          records: this.records,
          primevalStones: this.primevalStones,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  public getChapterRecords(): Record<number, ChapterRecord> {
    return this.records;
  }

  public speakCustomQuote(speaker: SpeakerId, text: string) {
    this.unlockAudio();
    this.voice.speak(speaker, text, 'bark');
  }

  public startGame() {
    void this.startChapter(1);
  }

  public async startChapter(chapterNumber: number) {
    this.unlockAudio();
    const clamped = clamp(Math.floor(chapterNumber), 1, TOTAL_CHAPTERS);
    const seq = ++this.chapterLoadSeq;
    this.currentChapter = clamped;
    this.chapterMeta = getChapterMetaSync(clamped);
    this.guKit = deriveGuKitForChapter(clamped);
    this.quickClimaxMode = false;

    const detail = await loadChapterDetail(clamped);
    if (seq !== this.chapterLoadSeq) return;

    preloadChapterDetail(clamped + 1);
    this.resetWorldState(detail);
    this.chapterBeat = 0;
    this.audio.setTheme(getChapterMusicTheme(this.chapterMeta));

    const introCut: CutsceneId = clamped === 1 ? 'intro_standoff' : 'chapter_intro';
    this.playCutscene(introCut, () => {
      this.mode = 'playing';
      this.audio.setTheme(getChapterMusicTheme(this.chapterMeta));
      this.audio.setMood(BIOMES[this.chapterMeta.biome].mood);
      this.chapterBeat = 1;
      this.showSectionBanner(`CHAPTER ${clamped} · ${this.chapterMeta.realm}`, this.chapterMeta.title.toUpperCase());
      this.emitHud();
    });
  }

  public nextChapter() {
    const next = this.currentChapter < TOTAL_CHAPTERS ? this.currentChapter + 1 : 1;
    void this.startChapter(next);
  }

  public async jumpToBoss(chapterNumber?: number) {
    this.unlockAudio();
    const ch = chapterNumber ? clamp(Math.floor(chapterNumber), 1, TOTAL_CHAPTERS) : this.currentChapter || 1;
    const seq = ++this.chapterLoadSeq;
    const detail = await loadChapterDetail(ch);
    if (seq !== this.chapterLoadSeq) return;

    this.quickClimaxMode = false;
    this.resetWorldState(detail);
    for (const amb of this.level.ambushes) {
      if (!amb.isBoss) amb.cleared = true;
    }
    for (const tr of this.level.triggers) tr.fired = true;
    this.enemies = [];

    const bossAmb = this.level.ambushes.find((a) => a.isBoss);
    const spawnX = bossAmb ? this.level.bossArenaMinX + 45 : Math.max(140, (this.level.exitX ?? 1200) - 260);
    this.checkpoint = { x: spawnX, y: 540, label: this.chapterMeta.boss.name, beatIndex: 4 };
    this.player = this.createPlayer(spawnX, 540);
    this.player.blades = this.guKit.canBlade ? 14 : 0;
    this.player.essence = this.guKit.hasAperture ? 75 : 0;
    this.cameraX = Math.max(0, spawnX - 180);
    this.chapterBeat = 4;
    this.mode = 'playing';
    this.audio.setTheme(getChapterMusicTheme(this.chapterMeta));
    this.audio.setMood(BIOMES[this.chapterMeta.biome].mood);
    this.showSectionBanner(`CHAPTER ${ch} · ${this.chapterMeta.arc.toUpperCase()}`, this.chapterMeta.boss.name.toUpperCase());
    if (bossAmb) this.triggerAmbush(bossAmb);
    this.emitHud();
  }

  public replayClimax() {
    this.unlockAudio();
    this.quickClimaxMode = true;
    this.chapterBeat = 5;
    this.audio.setTheme('crimson_siege');
    this.playCutscene('climax_cicada', () => {
      this.startRiverOfTime();
    });
  }

  public returnToTitle() {
    this.clearAutoAdvance();
    this.voice.stop();
    this.miniGame = null;
    this.mode = 'title';
    this.audio.setMood('silent');
    this.emitHud();
  }

  public restartFromCheckpoint() {
    this.unlockAudio();
    this.voice.stop();
    this.miniGame = null;
    if (this.mode === 'gameover' && this.quickClimaxMode) {
      this.startRiverOfTime();
      return;
    }
    const keepScore = Math.max(0, this.score - 200);
    const keepFoes = this.foesDefeated;
    const keepMaxCombo = this.maxCombo;
    const keepBeat = this.checkpoint.beatIndex;
    const cp = { ...this.checkpoint };

    this.player = this.createPlayer(cp.x, cp.y);
    this.player.hp = this.player.maxHp;
    this.player.blades = this.guKit.canBlade ? Math.max(10, this.player.blades) : 0;
    this.player.essence = this.guKit.hasAperture ? 50 : 0;
    this.score = keepScore;
    this.foesDefeated = keepFoes;
    this.maxCombo = keepMaxCombo;
    this.chapterBeat = keepBeat;
    this.combo = 0;
    this.projectiles = [];
    this.skySeals = [];
    this.particles = [];
    this.slashArcs = [];
    this.afterimages = [];

    for (const amb of this.level.ambushes) {
      if (amb.active && !amb.cleared) {
        this.enemies = this.enemies.filter((e) => e.ambushId !== amb.id);
        amb.active = false;
        amb.currentWave = 0;
      }
    }
    for (const p of this.level.platforms) {
      if (p.kind === 'crumble') {
        p.crumbleState = 'solid';
        p.crumbleTimer = 0;
      }
    }

    this.mode = 'playing';
    this.audio.setTheme(getChapterMusicTheme(this.chapterMeta));
    this.audio.setMood(BIOMES[this.chapterMeta.biome].mood);
    this.cameraX = clamp(this.player.x - this.viewW * 0.3, 0, Math.max(0, this.level.worldWidth - this.viewW));
    this.emitHud();
  }

  public togglePause() {
    if (this.mode === 'paused') {
      this.mode = this.pausedFrom;
      this.emitHud();
    } else if (this.mode === 'playing' || this.mode === 'river') {
      this.pausedFrom = this.mode;
      this.mode = 'paused';
      this.emitHud();
    }
  }

  public toggleMuteVoice() {
    this.voice.setMuted(!this.voice.isMuted());
    this.emitHud();
  }

  public toggleMuteSfx() {
    this.audio.setMuted(!this.audio.isMuted());
    this.emitHud();
  }

  public toggleAutoAdvance() {
    this.autoAdvance = !this.autoAdvance;
    if (!this.autoAdvance) this.clearAutoAdvance();
    this.emitHud();
  }

  public replayCurrentLine() {
    if (this.mode !== 'cutscene') return;
    this.unlockAudio();
    const line = this.activeCutsceneLines[this.cutsceneIndex];
    if (!line) return;
    this.speakCutsceneLine(line.speaker, line.text, !!line.interactivePrompt);
  }

  public setCicadaHold(active: boolean) {
    this.holdingCicadaBtn = active;
    if (active) {
      this.unlockAudio();
      if (this.promptCharge < 0.05) this.audio.cicadaHum();
    }
  }

  public advanceDialogue() {
    if (this.mode !== 'cutscene') return;
    const lines = this.activeCutsceneLines;
    if (!lines || lines.length === 0) return;
    const cur = lines[this.cutsceneIndex];
    if (cur?.interactivePrompt) {
      this.promptCharge = clamp(this.promptCharge + 0.36, 0, 1);
      this.audio.cicadaHum();
      if (this.promptCharge >= 1) {
        this.completeInteractivePrompt();
      }
      this.emitHud();
      return;
    }

    this.clearAutoAdvance();
    this.cutsceneIndex++;
    if (this.cutsceneIndex >= lines.length) {
      this.voice.stop();
      const next = this.cutsceneNextAction;
      next();
    } else {
      this.cutsceneLineTime = 0;
      this.promptCharge = 0;
      this.holdingCicadaBtn = false;
      this.startCurrentCutsceneLine();
    }
    this.emitHud();
  }

  public skipCutscene() {
    if (this.mode !== 'cutscene') return;
    this.clearAutoAdvance();
    this.voice.stop();
    this.holdingCicadaBtn = false;
    this.promptCharge = 0;
    const next = this.cutsceneNextAction;
    next();
    this.emitHud();
  }

  public setVirtualInput(key: 'left' | 'right' | 'up' | 'down' | 'jump', pressed: boolean) {
    this.unlockAudio();
    const prev = this.virtualKeys[key];
    this.virtualKeys[key] = pressed;
    if (key === 'jump' && pressed && !prev && this.mode === 'playing') {
      if (this.miniGame) {
        this.miniGameAction();
      } else {
        this.player.jumpBuffer = PHYSICS.jumpBuffer;
      }
    }
  }

  // === INTERACTION, SIDE QUESTS & PLOT MINI-GAMES ===

  public interact() {
    if (this.mode !== 'playing') return;
    this.unlockAudio();
    if (this.miniGame) {
      this.miniGameAction();
      return;
    }
    if (!this.activePrompt) return;

    const pt = this.activePrompt;
    if (pt.targetType === 'npc' && pt.targetId) {
      const npc = this.npcs.find((n) => n.id === pt.targetId);
      if (npc) {
        const line = npc.lines[npc.lineIndex % Math.max(1, npc.lines.length)] || this.chapterMeta.epigraph;
        npc.lineIndex++;
        const spk: SpeakerId = npc.id.includes('fang_zheng') || npc.id.includes('chi') ? 'rival_npc' : 'ally_npc';
        const isFirstMeet = !npc.talked;
        if (isFirstMeet) {
          npc.talked = true;
          this.advanceSideQuest('talk', 1);
          this.score += 140;
          this.spawnFloatingText(npc.x + npc.w * 0.5, npc.y - 18, `MET ${npc.name.toUpperCase()}`, '#6ee7b7', 0.92);
        }
        this.enqueueStoryLine({
          speaker: spk,
          speakerName: npc.name,
          speakerTitle: npc.role,
          introNote: isFirstMeet ? `Character Introduced · ${npc.role}` : undefined,
          text: line,
          tag: 'story',
          duration: 5.8,
          priority: 'user',
        });
      }
      return;
    }

    if (pt.targetType === 'prop' && pt.targetId) {
      const pr = this.level.props.find((p) => p.id === pt.targetId && !p.broken);
      if (pr) {
        if (pr.kind === 'gamble_rock') {
          this.openMiniGame('rock_dissection');
          pr.broken = true;
        } else if (pr.kind === 'hope_orb') {
          pr.broken = true;
          this.audio.pickup('jade');
          this.spawnBurst(pr.x + 18, pr.y + 24, '#6ee7b7', 16, 260);
          this.advanceSideQuest('hope', 1);
          this.score += 180;
          this.spawnFloatingText(pr.x + 18, pr.y - 12, '+HOPE GU', '#a7f3d0', 1.05);
        } else if (pr.kind === 'story_clue') {
          pr.broken = true;
          this.audio.checkpoint();
          this.spawnBurst(pr.x + pr.w * 0.5, pr.y + pr.h * 0.5, '#fde68a', 12, 200);
          this.score += 150;
          this.advanceSideQuest('props', 1);
          this.advanceSideQuest('talk', 1);
          this.spawnFloatingText(pr.x + pr.w * 0.5, pr.y - 16, pr.label || 'CLUE DISCOVERED', '#fde68a', 0.92);
          if (pr.storyText) {
            this.enqueueStoryLine({
              speaker: pr.storySpeaker || this.chapterMeta.heroSpeaker,
              speakerName: pr.storySpeakerName || 'Fang Yuan',
              speakerTitle: pr.storySpeakerTitle || pr.label || this.chapterMeta.location,
              text: pr.storyText,
              tag: 'story',
              duration: 5.5,
              priority: 'user',
            });
          }
        }
        this.emitHud();
      }
      return;
    }

    if (pt.targetType === 'ritual' && this.level.ritualSpot) {
      this.openMiniGame(this.level.ritualSpot.kind);
      return;
    }

    if (pt.targetType === 'exit') {
      this.completePeacefulChapter();
    }
  }

  public closeMiniGame() {
    this.miniGame = null;
    this.emitHud();
  }

  public miniGameAction() {
    const mg = this.miniGame;
    if (!mg) return;
    this.unlockAudio();

    if (mg.kind === 'rock_dissection') {
      if (mg.status === 'done') {
        this.finishMiniGame(true);
        return;
      }
      if (mg.status === 'result') {
        if (mg.rockIndex >= mg.totalRocks) {
          mg.status = 'done';
          mg.lastMessage = `Dissection complete! Extracted ${mg.foundGu} hidden Gu / Stones.`;
        } else {
          mg.rockIndex++;
          mg.status = 'aiming';
          mg.cursor = 0.08;
          mg.dir = 1;
          mg.speed = 1.05 + mg.rockIndex * 0.25;
          mg.targetMin = 0.34 + (mg.rockIndex % 2) * 0.14;
          mg.targetMax = mg.targetMin + 0.18;
          mg.lastMessage = `Rock ${mg.rockIndex}/${mg.totalRocks}: Strike along the purple-gold grain!`;
        }
        this.emitHud();
        return;
      }
      const inZone = mg.cursor >= mg.targetMin && mg.cursor <= mg.targetMax;
      if (inZone) {
        mg.foundGu++;
        this.audio.pickup('jade');
        this.primevalStones += 12;
        this.score += 350;
        mg.lastMessage = `Clean slice! A slumbering Gu & +12 Primeval Stones shine inside!`;
        this.advanceSideQuest('gamble', 1);
      } else {
        this.audio.breakProp();
        this.primevalStones += 2;
        mg.lastMessage = `Chipped too deep — gravel & +2 Primeval Stones recovered.`;
      }
      mg.status = mg.rockIndex >= mg.totalRocks ? 'done' : 'result';
      this.emitHud();
      return;
    }

    if (mg.kind === 'gu_refinement') {
      if (mg.status === 'done') {
        this.finishMiniGame(true);
        return;
      }
      // Pulse green-copper primeval sea upward into sweet zone
      mg.heat = clamp(mg.heat + 0.16, 0, 1);
      const inSweet = mg.heat >= mg.sweetMin && mg.heat <= mg.sweetMax;
      mg.progress = clamp(mg.progress + (inSweet ? 22 : 9), 0, 100);
      this.audio.pickup('essence');
      mg.lastMessage = inSweet
        ? `Harmonized! Green Copper primeval sea wraps the Gu (${Math.round(mg.progress)}%).`
        : mg.heat > mg.sweetMax
          ? 'Heat spiking! Let it settle slightly before channeling again.'
          : 'Pour more primeval essence into the sweet ring!';
      if (mg.progress >= 100) {
        mg.status = 'done';
        mg.lastMessage = `${mg.guName} refined! Your Aperture settles smoothly.`;
      }
      this.emitHud();
      return;
    }

    if (mg.kind === 'awakening_walk') {
      if (mg.status === 'done') {
        this.finishMiniGame(true);
        return;
      }
      mg.step = Math.min(mg.maxSteps, mg.step + 3);
      mg.pressure = clamp(mg.pressure + 16, 0, 100);
      this.audio.checkpoint();
      if (mg.step >= mg.maxSteps) {
        mg.status = 'done';
        mg.lastMessage = 'Step 27! Hope Gu shatters the wall — C-Grade 44% Aperture Awakened!';
      } else {
        mg.lastMessage = `Step ${mg.step} of ${mg.maxSteps} across the Spirit Spring...`;
      }
      this.emitHud();
    }
  }

  private openMiniGame(kind: MiniGameState['kind']) {
    if (kind === 'rock_dissection') {
      this.miniGame = {
        kind: 'rock_dissection',
        title: 'Purple Gold Rock Dissection',
        subtitle: 'Toad Caravan Gamble · Press [SPACE] or [E] inside the emerald line',
        rockIndex: 1,
        totalRocks: 3,
        foundGu: 0,
        cursor: 0.1,
        dir: 1,
        speed: 1.15,
        targetMin: 0.38,
        targetMax: 0.56,
        status: 'aiming',
        lastMessage: 'Slice carefully so you do not crush the sleeping Mudskin Toad Gu!',
      };
    } else if (kind === 'gu_refinement') {
      this.miniGame = {
        kind: 'gu_refinement',
        title: 'Aperture Gu Refinement',
        subtitle: 'Tap [SPACE] / [E] to hold essence heat inside the Jade Sweet Ring',
        guName: this.chapterMeta.title.slice(0, 32),
        progress: 10,
        heat: 0.42,
        sweetMin: 0.34,
        sweetMax: 0.78,
        status: 'channeling',
        lastMessage: 'Channel primeval essence evenly to break the Gu’s wild resistance.',
      };
    } else {
      this.miniGame = {
        kind: 'awakening_walk',
        title: 'Spirit Spring Awakening Walk',
        subtitle: 'Tap [SPACE] / [E] to endure the river pressure up to Step 27',
        step: 3,
        maxSteps: 27,
        pressure: 18,
        status: 'walking',
        lastMessage: '“Fang Yuan walked 27 steps?” — Endure the icy river current!',
      };
    }
    this.emitHud();
  }

  private stepMiniGame(dt: number) {
    const mg = this.miniGame;
    if (!mg) return;
    if (mg.kind === 'rock_dissection' && mg.status === 'aiming') {
      mg.cursor += mg.dir * mg.speed * dt;
      if (mg.cursor >= 1) {
        mg.cursor = 1;
        mg.dir = -1;
      } else if (mg.cursor <= 0) {
        mg.cursor = 0;
        mg.dir = 1;
      }
    } else if (mg.kind === 'gu_refinement' && mg.status === 'channeling') {
      mg.heat = clamp(mg.heat - 0.14 * dt, 0, 1);
      if (mg.heat >= mg.sweetMin && mg.heat <= mg.sweetMax) {
        mg.progress = clamp(mg.progress + 11 * dt, 0, 100);
        if (mg.progress >= 100) {
          mg.status = 'done';
          mg.lastMessage = `${mg.guName} refined!`;
        }
      }
    } else if (mg.kind === 'awakening_walk' && mg.status === 'walking') {
      mg.pressure = clamp(mg.pressure - 12 * dt, 0, 100);
    }
  }

  private finishMiniGame(success: boolean) {
    const mg = this.miniGame;
    this.miniGame = null;
    if (success && mg) {
      if (this.level.ritualSpot) {
        this.level.ritualSpot.completed = true;
      }
      this.audio.gong();
      this.score += 800;
      this.primevalStones += 18;
      this.saveProgress();
      this.spawnRing(this.player.x + this.player.w * 0.5, this.player.y + 60, '#6ee7b7', 135, 0.55);
      this.advanceSideQuest(
        mg.kind === 'awakening_walk' ? 'hope' : mg.kind === 'gu_refinement' ? 'refine' : 'gamble',
        99
      );
      this.showSectionBanner('RITUAL COMPLETE', '+18 PRIMEVAL STONES · +800 SCORE');
    }
    this.emitHud();
  }

  private advanceSideQuest(kind: SideQuestState['kind'], delta: number) {
    const sq = this.sideQuest;
    if (!sq || sq.completed) return;
    if (sq.kind !== kind && delta < 90) return;
    sq.progress = Math.min(sq.target, sq.progress + delta);
    if (sq.progress >= sq.target) {
      sq.completed = true;
      this.score += 450;
      this.primevalStones += 15;
      this.saveProgress();
      this.audio.checkpoint();
      this.showSectionBanner('SIDE QUEST COMPLETE', `${sq.title.toUpperCase()} · ${sq.rewardLabel}`);
    }
  }

  private completePeacefulChapter() {
    if (this.bossDefeatTimer > 0) return;
    this.audio.gong();
    this.score += 650;
    this.primevalStones += 10;
    this.chapterBeat = 5;
    this.recordChapterVictory();
    this.playCutscene('chapter_outro', () => {
      this.mode = 'victory';
      this.audio.setMood(BIOMES[this.chapterMeta.biome].mood);
      this.emitHud();
    });
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string, scale = 0.95) {
    this.floatingTexts.push({
      x,
      y,
      vy: -55,
      text,
      color,
      scale,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  public triggerSkill(skill: SkillId) {
    if (this.mode !== 'playing') return;
    if (this.miniGame) {
      this.miniGameAction();
      return;
    }
    this.unlockAudio();
    const p = this.player;
    if (p.action === 'hurt' || p.action === 'tempest') return;

    const flash = () => {
      this.skillFlash = { id: skill, seq: this.skillSeq++ };
      this.emitHud();
    };

    if (skill === 'dash') {
      if (p.dashCooldown > 0) return;
      p.action = 'dash';
      p.actionDuration = PHYSICS.dashDuration;
      p.actionTimer = PHYSICS.dashDuration;
      p.dashCooldown = PHYSICS.dashCooldown;
      p.invulnTimer = Math.max(p.invulnTimer, PHYSICS.dashDuration + 0.08);
      p.vx = p.facing * PHYSICS.dashSpeed;
      p.vy = 0;
      p.gliding = false;
      this.audio.dash();
      flash();
      return;
    }

    if (skill === 'tempest') {
      if (!this.guKit.canTempest) {
        this.spawnFloatingText(p.x + p.w * 0.5, p.y - 14, 'Tempest Unlocks Ch. 100', '#94a3b8', 0.88);
        return;
      }
      if (p.essence < p.maxEssence) return;
      p.essence = 0;
      p.action = 'tempest';
      p.actionDuration = 0.42;
      p.actionTimer = 0.42;
      p.invulnTimer = Math.max(p.invulnTimer, 0.55);
      p.vx *= 0.2;
      this.audio.tempest();
      this.shakeMag = Math.max(this.shakeMag, 14);
      this.hitstop = 0.09;
      this.screenFlash = { color: '#6ee7b7', alpha: 0.34 };
      this.spawnFloatingText(p.x + p.w * 0.5, p.y - 18, 'BLOOD-SEA TEMPEST!', '#6ee7b7', 1.15);
      this.spawnRing(p.x + p.w * 0.5, p.y + p.h * 0.5, '#ef4444', 140, 0.42);
      this.spawnRing(p.x + p.w * 0.5, p.y + p.h * 0.5, '#6ee7b7', 210, 0.5);
      this.spawnBurst(p.x + p.w * 0.5, p.y + p.h * 0.5, '#fde68a', 26, 480);
      this.projectiles = this.projectiles.filter((pr) => pr.fromPlayer);
      for (const e of this.enemies) {
        if (e.state === 'dead') continue;
        const d = Math.hypot(e.x + e.w * 0.5 - (p.x + p.w * 0.5), e.y + e.h * 0.5 - (p.y + p.h * 0.5));
        if (d < 360) {
          this.damageEnemy(e, 58, true, true, e.x > p.x ? 1 : -1);
        }
      }
      flash();
      return;
    }

    if (skill === 'blade' && !this.guKit.canBlade) {
      this.spawnFloatingText(p.x + p.w * 0.5, p.y - 14, this.guKit.bladeLabel, '#94a3b8', 0.88);
      return;
    }

    if (skill === 'kick' && !this.guKit.canKick) {
      this.spawnFloatingText(p.x + p.w * 0.5, p.y - 14, 'Heavy Kick Unlocks Ch. 24', '#94a3b8', 0.88);
      return;
    }

    if (p.action !== 'none' && p.action !== 'dash') {
      if (skill === 'palm') p.queuedAttack = 'punch';
      else if (skill === 'kick') p.queuedAttack = 'kick';
      else if (skill === 'blade') p.queuedAttack = 'throw';
      return;
    }

    if (skill === 'palm') {
      const step = p.comboResetTimer > 0 ? ((p.comboStep + 1) % 3) as 0 | 1 | 2 : 0;
      p.comboStep = step;
      p.comboResetTimer = 0.52;
      p.action = step === 0 ? 'punch1' : step === 1 ? 'punch2' : 'punch3';
      p.actionDuration = step === 2 ? 0.28 : 0.2;
      p.actionTimer = p.actionDuration;
      p.actionHitIds = [];
      p.vx = p.facing * (step === 2 ? 290 : 120);
      this.audio.punch(step);
      this.slashArcs.push({
        x: p.x + p.w * 0.5 + p.facing * 26,
        y: p.y + (p.ducking ? 96 : 62),
        facing: p.facing,
        radius: step === 2 ? 78 : 60,
        startAngle: step === 1 ? 0.95 : -1.05,
        endAngle: step === 1 ? -1.05 : 0.95,
        color: !this.guKit.canPalm ? '#94a3b8' : step === 2 ? '#f59e0b' : '#dc2626',
        coreColor: !this.guKit.canPalm ? '#e2e8f0' : step === 2 ? '#fef9c3' : '#ffe4e6',
        life: 0.16,
        maxLife: 0.16,
        thickness: step === 2 ? 17 : 12,
      });
      flash();
    } else if (skill === 'kick') {
      const isAir = !p.grounded;
      p.action = isAir ? 'airkick' : 'kick';
      p.actionDuration = isAir ? 0.34 : 0.28;
      p.actionTimer = p.actionDuration;
      p.actionHitIds = [];
      p.gliding = false;
      p.vx = p.facing * (isAir ? 420 : 240);
      if (isAir) p.vy = Math.max(p.vy, 340);
      this.audio.kick();
      this.slashArcs.push({
        x: p.x + p.w * 0.5 + p.facing * 26,
        y: p.y + 78,
        facing: p.facing,
        radius: isAir ? 82 : 90,
        startAngle: -1.15,
        endAngle: 1.05,
        color: '#ef4444',
        coreColor: '#fef08a',
        life: 0.2,
        maxLife: 0.2,
        thickness: 19,
      });
      flash();
    } else if (skill === 'blade') {
      if (p.blades <= 0) return;
      p.blades--;
      p.action = 'throw';
      p.actionDuration = 0.16;
      p.actionTimer = 0.16;
      this.audio.throwBlade();
      this.projectiles.push({
        id: this.nextId++,
        x: p.x + p.w * 0.5 + p.facing * 32,
        y: p.y + (p.ducking ? 96 : 62),
        vx: p.facing * 780,
        vy: 0,
        r: 15,
        fromPlayer: true,
        kind: 'moonblade',
        damage: this.currentChapter >= 157 ? 26 : 20,
        life: 1.25,
        angle: 0,
        spin: p.facing * 22,
        pierce: 1,
        hitIds: [],
      });
      flash();
    }
  }

  // === INTERNAL STATE MANAGEMENT ===

  private resetWorldState(detail: CompiledChapter) {
    this.clearAutoAdvance();
    this.voice.stop();
    this.currentChapter = detail.n;
    this.chapterDetail = detail;
    this.chapterMeta = toChapterMeta(detail);
    this.guKit = detail.guKit;
    this.level = buildChapterLevel(detail);
    this.checkpoint = {
      x: this.level.spawn.x,
      y: this.level.spawn.y,
      label: this.chapterMeta.location,
      beatIndex: 1,
    };
    this.player = this.createPlayer(this.level.spawn.x, this.level.spawn.y);
    this.enemies = [];
    this.npcs = (this.level.npcs || []).map((npc) => ({
      id: npc.id,
      name: npc.name,
      role: npc.role,
      x: npc.x,
      y: 540 - 146,
      w: 52,
      h: 146,
      facing: -1,
      style: npc.style,
      lines: npc.lines,
      lineIndex: 0,
      talked: false,
      animTime: Math.random() * 4,
    }));
    this.sideQuest = detail.sideQuest
      ? { ...detail.sideQuest, progress: 0, completed: false }
      : null;
    this.activePrompt = null;
    this.miniGame = null;
    this.projectiles = [];
    this.skySeals = [];
    this.particles = [];
    this.slashArcs = [];
    this.afterimages = [];
    this.floatingTexts = [];
    this.spawnInitialEnemies();
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.maxCombo = 0;
    this.foesDefeated = 0;
    this.elapsedSec = 0;
    this.chapterBeat = 0;
    this.goArrowTimer = 0;
    this.sectionBanner = null;
    this.quoteWhisper = null;
    this.bark = null;
    this.storyQueue = [];
    this.waterWalkProgress = 0;
    this.exploreQuoteTimer = 14;
    this.cameraX = 0;
    this.cameraY = 0;
    this.hitstop = 0;
    this.shakeMag = 0;
    this.bossDefeatTimer = 0;
    this.river = this.createFreshRiver();
  }

  private spawnInitialEnemies() {
    for (const def of this.level.initialEnemies) {
      this.enemies.push(this.createEnemy(def));
    }
  }

  private createEnemy(def: EnemySpawnDef, ambushId?: string): Enemy {
    const diff = this.chapterMeta.difficulty;
    const scale = Math.min(2.4, diff * 0.92 + 0.08);
    const specs: Record<EnemyKind, { w: number; h: number; hp: number; score: number }> = {
      swordsman: { w: 56, h: 146, hp: Math.round(52 * scale), score: 150 },
      acolyte: { w: 56, h: 148, hp: Math.round(42 * scale), score: 175 },
      warden: { w: 56, h: 146, hp: Math.round(64 * scale), score: 225 },
      shield: { w: 76, h: 162, hp: Math.round(88 * scale), score: 275 },
      boar: { w: 92, h: 108, hp: Math.round(78 * scale), score: 240 },
      wolf: { w: 88, h: 96, hp: Math.round(58 * scale), score: 210 },
      puppet: { w: 54, h: 144, hp: Math.round(45 * scale), score: 130 },
      guard: { w: 60, h: 152, hp: Math.round(62 * scale), score: 190 },
      assassin: { w: 54, h: 144, hp: Math.round(60 * scale), score: 250 },
      boss: { w: 98, h: 218, hp: this.chapterMeta.boss.hp, score: 1500 + this.currentChapter * 15 },
    };
    const s = specs[def.kind] ?? specs.swordsman;
    return {
      id: this.nextId++,
      kind: def.kind,
      x: def.x - s.w * 0.5,
      y: def.y - s.h,
      vx: 0,
      vy: 0,
      w: s.w,
      h: s.h,
      facing: -1,
      hp: s.hp,
      maxHp: s.hp,
      state: 'idle',
      stateTimer: 0.35 + Math.random() * 0.3,
      attackCooldown: 0.7 + Math.random() * 0.5,
      attackType: 'slash',
      attackHitApplied: false,
      homeX: def.x,
      patrolSpan: def.patrolSpan ?? 120,
      grounded: true,
      hurtFlash: 0,
      animTime: Math.random() * 5,
      shielded: def.kind === 'shield',
      phase: 1,
      scoreValue: s.score,
      ambushId,
    };
  }

  private resolveCutsceneLines(id: CutsceneId): DialogueLine[] {
    if (
      id === 'chapter_intro' ||
      id === 'chapter_mid' ||
      id === 'chapter_boss' ||
      id === 'chapter_outro'
    ) {
      if (this.chapterDetail) {
        return buildChapterCutscene(this.chapterDetail, id);
      }
      return [
        {
          id: `c${this.currentChapter}_fallback`,
          speaker: 'narrator',
          text: `Chapter ${this.currentChapter}: ${this.chapterMeta.title}`,
          cue: 'gong',
        },
      ];
    }
    return CUTSCENES[id] ?? [];
  }

  private playCutscene(id: CutsceneId, onDone: () => void) {
    this.clearAutoAdvance();
    this.mode = 'cutscene';
    this.cutsceneId = id;
    this.activeCutsceneLines = this.resolveCutsceneLines(id);
    this.cutsceneIndex = 0;
    this.cutsceneSceneTime = 0;
    this.cutsceneLineTime = 0;
    this.cutsceneNextAction = onDone;
    this.promptCharge = 0;
    this.holdingCicadaBtn = false;
    this.bark = null;
    this.audio.setTheme(getChapterMusicTheme(this.chapterMeta));
    if (id === 'epilogue_awakening') {
      this.audio.setMood('rain');
    } else if (id === 'climax_cicada' || id === 'chapter_boss') {
      this.audio.setMood('boss');
    } else {
      this.audio.setMood(BIOMES[this.chapterMeta.biome].mood);
    }
    this.startCurrentCutsceneLine();
    this.emitHud();
  }

  private startCurrentCutsceneLine() {
    const line = this.activeCutsceneLines[this.cutsceneIndex];
    if (!line) return;
    if (
      !line.introNote &&
      line.speakerName &&
      line.speaker !== 'narrator' &&
      !line.speakerName.startsWith('Fang Yuan') &&
      !line.speakerName.startsWith('Chapter') &&
      !this.introducedCharacters.has(line.speakerName)
    ) {
      this.introducedCharacters.add(line.speakerName);
      line.introNote = 'Character Introduced';
    }
    this.recordChronicle(
      line.speaker,
      line.text,
      this.cutsceneId.includes('boss') ? 'boss' : 'story',
      line.speakerName,
      line.speakerTitle
    );
    this.audio.playCue(line.cue);
    this.speakCutsceneLine(line.speaker, line.text, !!line.interactivePrompt);
  }

  private recordChronicle(
    speaker: SpeakerId,
    text: string,
    tag: ChronicleEntry['tag'],
    speakerName?: string,
    speakerTitle?: string
  ) {
    if (this.chronicle.length > 0 && this.chronicle[0].text === text) return;
    this.chronicle.unshift({
      id: this.chronicleSeq++,
      chapter: this.currentChapter,
      speaker,
      speakerName,
      speakerTitle,
      text,
      tag,
    });
    if (this.chronicle.length > 80) {
      this.chronicle.pop();
    }
  }

  public advanceBark() {
    this.voice.stop();
    this.shiftNextBark();
  }

  private shiftNextBark() {
    const next = this.storyQueue.shift();
    if (!next) {
      this.bark = null;
      this.emitHud();
      return;
    }
    this.activateStoryItem(next);
  }

  private activateStoryItem(item: {
    speaker: SpeakerId;
    speakerName?: string;
    speakerTitle?: string;
    introNote?: string;
    text: string;
    tag: ChronicleEntry['tag'];
    duration: number;
  }) {
    this.bark = {
      id: this.barkSeq++,
      speaker: item.speaker,
      speakerName: item.speakerName,
      speakerTitle: item.speakerTitle,
      introNote: item.introNote,
      text: item.text,
      duration: item.duration,
      timer: item.duration,
    };
    this.recordChronicle(item.speaker, item.text, item.tag, item.speakerName, item.speakerTitle);
    this.voice.speak(item.speaker, item.text, 'bark');
    this.emitHud();
  }

  private enqueueStoryLine(opts: {
    speaker: SpeakerId;
    speakerName?: string;
    speakerTitle?: string;
    introNote?: string;
    text: string;
    tag?: ChronicleEntry['tag'];
    duration?: number;
    priority?: 'queue' | 'front' | 'user';
  }) {
    const clean = opts.text.trim();
    if (!clean) return;
    if (this.bark && this.bark.text === clean && opts.priority !== 'user') return;
    if (this.storyQueue.some((q) => q.text === clean)) return;

    let introNote = opts.introNote;
    if (
      !introNote &&
      opts.speakerName &&
      opts.speaker !== 'narrator' &&
      !opts.speakerName.startsWith('Fang Yuan') &&
      !this.introducedCharacters.has(opts.speakerName)
    ) {
      this.introducedCharacters.add(opts.speakerName);
      introNote = `Character Introduced`;
    }

    const duration = Math.max(opts.duration ?? 4.8, Math.min(12.0, 2.8 + clean.length * 0.048));
    const item = {
      speaker: opts.speaker,
      speakerName: opts.speakerName,
      speakerTitle: opts.speakerTitle,
      introNote,
      text: clean,
      tag: opts.tag ?? ('story' as ChronicleEntry['tag']),
      duration,
    };

    if (opts.priority === 'user' || !this.bark) {
      if (opts.priority === 'user' && this.bark) {
        this.voice.stop();
      }
      this.activateStoryItem(item);
      return;
    }

    if (this.storyQueue.length >= 6) return;
    if (opts.priority === 'front') {
      this.storyQueue.unshift(item);
    } else {
      this.storyQueue.push(item);
    }
    this.emitHud();
  }

  private speakCutsceneLine(speaker: BarkMessage['speaker'], text: string, isInteractive: boolean) {
    this.clearAutoAdvance();
    this.voice.speak(speaker, text, 'cutscene', () => {
      if (this.mode !== 'cutscene' || !this.autoAdvance || isInteractive) return;
      this.autoAdvancePending = window.setTimeout(() => {
        if (this.mode === 'cutscene') this.advanceDialogue();
      }, 620);
    });
  }

  private clearAutoAdvance() {
    if (this.autoAdvancePending !== null) {
      window.clearTimeout(this.autoAdvancePending);
      this.autoAdvancePending = null;
    }
  }

  private completeInteractivePrompt() {
    this.holdingCicadaBtn = false;
    this.promptCharge = 0;
    this.audio.shatter();
    this.audio.setTheme('river_time');
    this.audio.setMood('river');
    this.cutsceneIndex++;
    this.cutsceneLineTime = 0;
    this.startCurrentCutsceneLine();
    this.emitHud();
  }

  private startRiverOfTime() {
    this.mode = 'river';
    this.chapterBeat = 6;
    this.river = this.createFreshRiver();
    this.river.active = true;
    this.riverPointerY = null;
    this.audio.setTheme('river_time');
    this.audio.setMood('river');
    this.audio.cicadaHum();
    this.showSectionBanner('FIVE HUNDRED YEARS PRIOR', 'THE RIVER OF TIME');
    this.showBark('river_start', 4.6);
    this.emitHud();
  }

  private showBark(key: string, duration = 4.6) {
    const def = BARKS[key];
    if (!def) return;
    this.enqueueStoryLine({
      speaker: def.speaker,
      speakerName: def.speakerName,
      speakerTitle: def.speakerTitle,
      text: def.text,
      tag: 'story',
      duration,
    });
  }

  private showSectionBanner(eyebrow: string, title: string) {
    this.sectionBanner = { id: this.bannerSeq++, eyebrow, title, timer: 2.8 };
    this.emitHud();
  }

  // === INPUT HELPERS ===

  private isLeftHeld() {
    return this.keys.has('ArrowLeft') || this.virtualKeys.left;
  }
  private isRightHeld() {
    return this.keys.has('ArrowRight') || this.virtualKeys.right;
  }
  private isUpHeld() {
    return this.keys.has('ArrowUp') || this.virtualKeys.up;
  }
  private isDownHeld() {
    return this.keys.has('ArrowDown') || this.virtualKeys.down;
  }
  private isJumpHeld() {
    return this.keys.has('Space') || this.virtualKeys.jump;
  }
  private isOnOneWayPlatform(): boolean {
    const p = this.player;
    const bottom = p.y + p.h;
    return this.level.platforms.some(
      (pl) =>
        pl.oneWay &&
        p.x + p.w > pl.x + 2 &&
        p.x < pl.x + pl.w - 2 &&
        Math.abs(bottom - pl.y) <= 4
    );
  }

  // === MAIN LOOP ===

  private loop = (ts: number) => {
    const rawDt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    const dt = clamp(rawDt, 0, 0.05);

    this.accumulator += dt;
    while (this.accumulator >= this.fixedDt) {
      this.step(this.fixedDt);
      this.accumulator -= this.fixedDt;
    }

    this.render();

    this.hudTimer += dt;
    if (this.hudTimer >= 0.06) {
      this.hudTimer = 0;
      this.emitHud();
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private step(dt: number) {
    if (this.mode === 'paused') return;
    this.time += dt;

    if (this.sectionBanner) {
      this.sectionBanner.timer -= dt;
      if (this.sectionBanner.timer <= 0) this.sectionBanner = null;
    }
    if (this.quoteWhisper) {
      this.quoteWhisper.timer -= dt;
      if (this.quoteWhisper.timer <= 0) this.quoteWhisper = null;
    }
    if (this.bark) {
      const waitingOnVoice = !this.voice.isMuted() && this.voice.isSpeaking();
      if (!waitingOnVoice) {
        this.bark.timer -= dt;
      }
      if (this.bark.timer <= 0) {
        this.shiftNextBark();
      }
    }
    if (this.screenFlash.alpha > 0) {
      this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - dt * 1.4);
    }

    if (this.mode === 'cutscene') {
      this.cutsceneSceneTime += dt;
      this.cutsceneLineTime += dt;
      const line = this.activeCutsceneLines[this.cutsceneIndex];
      if (line?.interactivePrompt) {
        const charging =
          this.holdingCicadaBtn ||
          this.keys.has('KeyE') ||
          this.keys.has('Space') ||
          this.keys.has('Enter');
        if (charging) {
          this.promptCharge = clamp(this.promptCharge + dt * 0.92, 0, 1);
          if (this.promptCharge >= 1) {
            this.completeInteractivePrompt();
          }
        } else {
          this.promptCharge = Math.max(0, this.promptCharge - dt * 0.32);
        }
      }
      return;
    }

    if (this.mode === 'river') {
      this.elapsedSec += dt;
      this.stepRiver(dt);
      return;
    }

    if (this.mode !== 'playing') return;

    this.elapsedSec += dt;
    if (this.miniGame) {
      this.stepMiniGame(dt);
      this.updateVfx(dt);
      return;
    }

    if (this.goArrowTimer > 0) this.goArrowTimer -= dt;
    if (this.dropThroughTimer > 0) this.dropThroughTimer -= dt;
    if (this.bossDefeatTimer > 0) {
      this.bossDefeatTimer -= dt;
      if (this.bossDefeatTimer <= 0) {
        if (this.chapterMeta.hasRiverFinale) {
          this.playCutscene('climax_cicada', () => {
            this.startRiverOfTime();
          });
        } else {
          this.recordChapterVictory();
          this.playCutscene('chapter_outro', () => {
            this.mode = 'victory';
            this.audio.setMood(BIOMES[this.chapterMeta.biome].mood);
            this.emitHud();
          });
        }
        return;
      }
    }

    // Chapter-specific verbatim barks during calm exploration (never clobbers active narration)
    if (!this.bark && this.storyQueue.length === 0) {
      this.exploreQuoteTimer -= dt;
      if (this.exploreQuoteTimer <= 0) {
        this.exploreQuoteTimer = 18 + Math.random() * 10;
        const chBarks = this.chapterDetail?.barks;
        if (chBarks && chBarks.length > 0) {
          const picked = pickRandom(chBarks);
          this.enqueueStoryLine({
            speaker: picked.speaker,
            speakerName: picked.speakerName,
            speakerTitle: picked.speakerTitle,
            text: picked.text,
            tag: 'quote',
            duration: 5.2,
          });
        }
      }
    }

    if (this.hitstop > 0) {
      this.hitstop -= dt;
      this.shakeMag = Math.max(0, this.shakeMag - dt * 28);
      return;
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    this.updatePlatforms(dt);
    this.updatePlayer(dt);
    this.updateNpcs(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateSkySeals(dt);
    this.updatePickups();
    this.updateCheckpoints();
    this.updatePrompts();
    this.updateTriggersAndAmbushes();
    this.updateVfx(dt);
    this.updateCamera(dt);
  }

  private updateNpcs(dt: number) {
    const pcx = this.player.x + this.player.w * 0.5;
    for (const npc of this.npcs) {
      npc.animTime += dt;
      npc.facing = pcx >= npc.x + npc.w * 0.5 ? 1 : -1;
    }
  }

  private updatePrompts() {
    const pcx = this.player.x + this.player.w * 0.5;
    const pcy = this.player.y + this.player.h;

    // 1. Ritual spot takes priority when nearby
    if (this.level.ritualSpot && !this.level.ritualSpot.completed) {
      const r = this.level.ritualSpot;
      if (Math.abs(pcx - r.x) < 95 && Math.abs(pcy - r.y) < 120) {
        this.activePrompt = {
          id: r.id,
          x: r.x,
          y: r.y - 115,
          keyLabel: 'E',
          actionLabel: r.label,
          targetType: 'ritual',
          targetId: r.kind,
        };
        return;
      }
    }

    // 2. Interactable props (Purple Gold Rocks / Hope Orbs / Story Clues)
    for (const pr of this.level.props) {
      if (pr.broken || !pr.interactable) continue;
      if (Math.abs(pcx - (pr.x + pr.w * 0.5)) < 85 && Math.abs(pcy - (pr.y + pr.h)) < 110) {
        this.activePrompt = {
          id: pr.id,
          x: pr.x + pr.w * 0.5,
          y: pr.y - 26,
          keyLabel: 'E',
          actionLabel:
            pr.label ||
            (pr.kind === 'gamble_rock'
              ? 'DISSECT ROCK'
              : pr.kind === 'hope_orb'
                ? 'ABSORB HOPE GU'
                : 'INSPECT'),
          targetType: 'prop',
          targetId: pr.id,
        };
        return;
      }
    }

    // 3. NPCs
    for (const npc of this.npcs) {
      if (Math.abs(pcx - (npc.x + npc.w * 0.5)) < 96 && Math.abs(pcy - (npc.y + npc.h)) < 120) {
        this.activePrompt = {
          id: `npc_${npc.id}`,
          x: npc.x + npc.w * 0.5,
          y: npc.y - 22,
          keyLabel: 'E',
          actionLabel: `TALK · ${npc.name.toUpperCase()}`,
          targetType: 'npc',
          targetId: npc.id,
        };
        return;
      }
    }

    // 4. Peaceful / completed ritual exit
    if (this.level.exitX && Math.abs(pcx - this.level.exitX) < 105) {
      this.activePrompt = {
        id: 'chapter_exit',
        x: this.level.exitX,
        y: 390,
        keyLabel: 'E',
        actionLabel: 'ADVANCE CHAPTER',
        targetType: 'exit',
      };
      return;
    }

    this.activePrompt = null;
  }

  private updatePlatforms(dt: number) {
    for (const p of this.level.platforms) {
      if (p.kind !== 'crumble') continue;
      if (p.crumbleState === 'shaking') {
        p.crumbleTimer = (p.crumbleTimer ?? 0) - dt;
        if (Math.random() < 0.35) {
          this.particles.push({
            x: p.x + Math.random() * p.w,
            y: p.y + p.h,
            vx: (Math.random() - 0.5) * 40,
            vy: 30 + Math.random() * 60,
            size: 3 + Math.random() * 3,
            color: '#fbbf24',
            alpha: 0.85,
            life: 0.45,
            maxLife: 0.45,
            gravity: 600,
            shape: 'shard',
            angle: Math.random() * 6,
            spin: 5,
          });
        }
        if ((p.crumbleTimer ?? 0) <= 0) {
          p.crumbleState = 'gone';
          p.crumbleTimer = 2.6;
          this.spawnBurst(p.x + p.w * 0.5, p.y + 12, '#d97742', 12, 220);
        }
      } else if (p.crumbleState === 'gone') {
        p.crumbleTimer = (p.crumbleTimer ?? 0) - dt;
        if ((p.crumbleTimer ?? 0) <= 0) {
          p.crumbleState = 'solid';
        }
      }
    }
  }

  private updatePlayer(dt: number) {
    const p = this.player;
    p.animTime += dt;
    if (p.coyoteTimer > 0) p.coyoteTimer -= dt;
    if (p.jumpBuffer > 0) p.jumpBuffer -= dt;
    if (p.dashCooldown > 0) p.dashCooldown -= dt;
    if (p.invulnTimer > 0) p.invulnTimer -= dt;
    if (p.hurtFlash > 0) p.hurtFlash -= dt;
    if (p.comboResetTimer > 0) p.comboResetTimer -= dt;

    if (this.guKit.canBlade && p.blades < 3) {
      p.bladeRegenTimer += dt;
      if (p.bladeRegenTimer >= 4.2) {
        p.bladeRegenTimer = 0;
        p.blades++;
      }
    } else {
      p.bladeRegenTimer = 0;
    }

    const left = this.isLeftHeld();
    const right = this.isRightHeld();
    const moveDir = (right ? 1 : 0) - (left ? 1 : 0);

    if (p.action !== 'none') {
      p.actionTimer -= dt;
      if (p.action === 'dash') {
        p.vy = 0;
        if (Math.random() < 0.72) {
          this.afterimages.push({
            x: p.x + p.w * 0.5,
            y: p.y + p.h,
            facing: p.facing,
            life: 0.2,
            maxLife: 0.2,
            ducking: p.ducking,
            gliding: p.gliding,
          });
        }
      } else if (
        p.action === 'punch1' ||
        p.action === 'punch2' ||
        p.action === 'punch3' ||
        p.action === 'kick' ||
        p.action === 'airkick'
      ) {
        const elapsed = p.actionDuration - p.actionTimer;
        if (elapsed >= 0.03 && elapsed <= p.actionDuration * 0.72) {
          this.checkPlayerMeleeHits();
        }
        p.vx *= Math.pow(0.08, dt);
      } else if (p.action === 'hurt' || p.action === 'tempest' || p.action === 'throw') {
        p.vx *= Math.pow(0.15, dt);
      }

      if (p.actionTimer <= 0) {
        const queued = p.queuedAttack;
        p.action = 'none';
        p.queuedAttack = null;
        if (queued) {
          if (queued === 'punch') this.triggerSkill('palm');
          else if (queued === 'kick') this.triggerSkill('kick');
          else if (queued === 'throw') this.triggerSkill('blade');
        }
      }
    } else {
      p.ducking = p.grounded && this.isDownHeld();
      if (moveDir !== 0 && !p.ducking) {
        p.facing = moveDir as 1 | -1;
        const topSpeed = p.gliding ? PHYSICS.glideSpeed : PHYSICS.runSpeed;
        const accel = p.grounded ? PHYSICS.groundAccel : PHYSICS.airAccel;
        p.vx += moveDir * accel * dt;
        p.vx = clamp(p.vx, -topSpeed, topSpeed);
      } else {
        const fric = p.grounded ? PHYSICS.groundFriction : PHYSICS.airAccel * 0.45;
        if (Math.abs(p.vx) <= fric * dt) p.vx = 0;
        else p.vx -= Math.sign(p.vx) * fric * dt;
      }
    }

    if (p.jumpBuffer > 0 && p.coyoteTimer > 0 && p.action !== 'hurt') {
      p.vy = PHYSICS.jumpVel;
      p.grounded = false;
      p.coyoteTimer = 0;
      p.jumpBuffer = 0;
      p.ducking = false;
      this.audio.jump();
      this.spawnBurst(p.x + p.w * 0.5, p.y + p.h, '#f5d0c5', 6, 130);
    }

    const wantsGlide = !p.grounded && this.isJumpHeld() && p.vy > 30 && p.action === 'none' && !this.isDownHeld();
    p.gliding = wantsGlide;

    if (p.action !== 'dash') {
      let grav = PHYSICS.gravity;
      if (!p.grounded && !this.isJumpHeld() && p.vy < -180) {
        grav *= 1.55;
      }
      if (!p.grounded && this.isDownHeld()) {
        grav += PHYSICS.fastFallBonus;
      }
      p.vy += grav * dt;

      if (p.gliding && p.vy > PHYSICS.glideMaxFall) {
        p.vy = PHYSICS.glideMaxFall;
      }

      for (const u of this.level.updrafts) {
        if (aabb(p.x, p.y, p.w, p.h, u.x, u.y, u.w, u.h)) {
          if (p.gliding || this.isJumpHeld()) {
            p.vy -= (u.strength + PHYSICS.gravity * 0.62) * dt;
            p.vy = Math.max(p.vy, -560);
          }
        }
      }
      p.vy = clamp(p.vy, -950, 980);
    }

    const prevBottom = p.y + p.h;
    const wasGrounded = p.grounded;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Water zone river current & Spirit Spring wading physics
    if (this.level.waterZones) {
      for (const wz of this.level.waterZones) {
        if (p.x + p.w > wz.x && p.x < wz.x + wz.w && p.y + p.h > wz.y) {
          p.x += wz.currentVx * dt;
          if (p.vx > 20) {
            this.waterWalkProgress += p.vx * dt;
            if (Math.random() < 0.25) {
              this.spawnBurst(p.x + p.w * 0.5, p.y + p.h - 4, '#6ee7b7', 2, 95);
            }
            if (wz.maxSteps && this.sideQuest && this.sideQuest.kind === 'hope') {
              const targetPct = Math.min(this.sideQuest.target, Math.floor(this.waterWalkProgress / 160));
              if (targetPct > this.sideQuest.progress) {
                this.advanceSideQuest('hope', targetPct - this.sideQuest.progress);
              }
            }
          }
          break;
        }
      }
    }

    let minBoundX = 8;
    let maxBoundX = this.level.worldWidth - p.w - 140;
    for (const amb of this.level.ambushes) {
      if (amb.active) {
        minBoundX = Math.max(minBoundX, amb.minX + 6);
        maxBoundX = Math.min(maxBoundX, amb.maxX - p.w - 6);
      }
    }
    p.x = clamp(p.x, minBoundX, maxBoundX);

    p.grounded = false;
    for (const pl of this.level.platforms) {
      if (pl.kind === 'crumble' && pl.crumbleState === 'gone') continue;
      if (p.x + p.w <= pl.x + 2 || p.x >= pl.x + pl.w - 2) continue;

      if (pl.oneWay && this.dropThroughTimer > 0) continue;

      const nextBottom = p.y + p.h;
      if (p.vy >= 0 && prevBottom <= pl.y + 18 && nextBottom >= pl.y) {
        p.y = pl.y - p.h;
        if (!wasGrounded && p.vy > 360) {
          this.audio.land();
          this.spawnBurst(p.x + p.w * 0.5, pl.y, '#e7c5b8', 5, 110);
        }
        p.vy = 0;
        p.grounded = true;
        p.gliding = false;
        p.coyoteTimer = PHYSICS.coyoteTime;
        if (pl.kind === 'crumble' && pl.crumbleState === 'solid') {
          pl.crumbleState = 'shaking';
          pl.crumbleTimer = 0.68;
        }
        break;
      }
    }

    if (p.invulnTimer <= 0) {
      const hurtY = p.ducking ? p.y + 66 : p.y;
      const hurtH = p.ducking ? p.h - 66 : p.h;
      for (const hz of this.level.hazards) {
        if (aabb(p.x + 8, hurtY + 6, p.w - 16, hurtH - 6, hz.x + 8, hz.y, hz.w - 16, hz.h)) {
          this.damagePlayer(14, -p.facing as 1 | -1);
          p.vy = -460;
          break;
        }
      }
    }

    if (p.y > PIT_Y) {
      this.handlePlayerFall();
    }

    const windBase = -p.facing * (p.gliding ? 190 : 120) - p.vx * 0.55;
    const flutter = Math.sin(this.time * 13) * 65;
    const duckOff = p.ducking ? 50 : 0;
    const cx = p.x + p.w * 0.5;
    updateRibbon(p.hairNodes, cx - p.facing * 6, p.y + 20 + duckOff, 13, windBase - 35, flutter * 0.6 + 40, dt);
    updateRibbon(p.capeNodesL, cx - p.facing * 12, p.y + 42 + duckOff, 16, windBase - 50, flutter + (p.gliding ? -80 : 140), dt);
    updateRibbon(p.capeNodesR, cx - p.facing * 4, p.y + 48 + duckOff, 14, windBase - 20, -flutter + 150, dt);
    updateRibbon(p.sashNodes, cx - p.facing * 10, p.y + 84 + duckOff * 0.6, 12, windBase - 25, flutter * 0.8 + 110, dt);
  }

  private checkPlayerMeleeHits() {
    const p = this.player;
    const isHeavy = p.action === 'kick' || p.action === 'airkick' || p.action === 'punch3';
    const hasBoar = this.guKit.ownedGu.includes('White Boar Gu');
    const reach = isHeavy ? 124 : 98;
    const baseDmg = !this.guKit.canPalm
      ? 9
      : p.action === 'punch3'
        ? 28
        : p.action === 'kick'
          ? 26
          : p.action === 'airkick'
            ? 30
            : 16;
    const dmg = hasBoar ? Math.round(baseDmg * 1.4) : baseDmg;
    const hx = p.facing === 1 ? p.x + p.w * 0.45 : p.x + p.w * 0.55 - reach;
    const hy = p.y + (p.ducking ? 66 : 16);
    const hh = p.ducking ? 78 : 114;

    for (const e of this.enemies) {
      if (e.state === 'dead' || p.actionHitIds.includes(e.id)) continue;
      if (aabb(hx, hy, reach, hh, e.x, e.y, e.w, e.h)) {
        p.actionHitIds.push(e.id);
        this.damageEnemy(e, dmg, isHeavy, p.action === 'kick' || p.action === 'airkick' || hasBoar, p.facing);
        if (p.action === 'airkick') {
          p.vy = -440;
          p.action = 'none';
        }
      }
    }

    for (const pr of this.level.props) {
      if (pr.broken) continue;
      if (aabb(hx, hy, reach, hh, pr.x, pr.y, pr.w, pr.h)) {
        if (pr.kind === 'boulder' && !isHeavy && !hasBoar) {
          pr.hp = Math.max(0, pr.hp - 1);
          this.audio.shieldClang();
          this.spawnBurst(pr.x + pr.w * 0.5, pr.y + pr.h * 0.5, '#94a3b8', 6, 140);
          if (pr.hp <= 0) this.breakProp(pr);
        } else {
          this.breakProp(pr);
        }
      }
    }
  }

  private breakProp(pr: Prop) {
    if (pr.interactable && pr.kind === 'gamble_rock') {
      pr.broken = true;
      this.openMiniGame('rock_dissection');
      return;
    }
    pr.broken = true;
    this.audio.breakProp();
    this.spawnBurst(pr.x + pr.w * 0.5, pr.y + pr.h * 0.5, '#fbbf24', 12, 240);
    if (pr.kind === 'hope_orb') {
      this.advanceSideQuest('hope', 1);
    } else {
      this.advanceSideQuest('props', 1);
    }
    this.level.pickups.push({
      id: this.nextId++,
      x: pr.x + pr.w * 0.5,
      y: pr.y + pr.h - 22,
      vy: -260,
      kind: pr.drop,
      amount: pr.drop === 'heal' ? 34 : pr.drop === 'blade' ? 4 : pr.drop === 'stone' ? 4 : 30,
      bobPhase: 0,
      collected: false,
      grounded: false,
    });
  }

  private damageEnemy(e: Enemy, amount: number, heavy: boolean, breaksGuard: boolean, dir: 1 | -1) {
    const hittingFront = e.facing === -dir;
    if (e.shielded && e.state !== 'guardBreak' && hittingFront && !breaksGuard) {
      this.audio.shieldClang();
      e.vx = dir * 110;
      this.spawnBurst(e.x + e.w * 0.5 + e.facing * 26, e.y + e.h * 0.45, '#fde68a', 8, 220);
      this.spawnFloatingText(e.x + e.w * 0.5, e.y - 12, 'BLOCKED', '#fde68a', 0.85);
      return;
    }

    if (e.shielded && e.state !== 'guardBreak' && breaksGuard) {
      e.shielded = false;
      e.state = 'guardBreak';
      e.stateTimer = 1.6;
      this.audio.guardBreak();
      this.spawnBurst(e.x + e.w * 0.5, e.y + e.h * 0.45, '#fef08a', 16, 320);
      this.spawnFloatingText(e.x + e.w * 0.5, e.y - 24, 'GUARD BREAK!', '#fde047', 1.12);
    }

    e.hp -= amount;
    e.hurtFlash = 0.14;
    this.combo++;
    this.comboTimer = 2.6;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    if (this.guKit.hasAperture) {
      this.player.essence = Math.min(this.player.maxEssence, this.player.essence + (heavy ? 12 : 8));
    }
    this.score += amount * 5 + this.combo * 10;

    this.audio.hit(heavy, this.combo);
    this.hitstop = heavy ? 0.065 : 0.038;
    this.shakeMag = Math.max(this.shakeMag, heavy ? 8 : 4);
    this.spawnBurst(e.x + e.w * 0.5, e.y + e.h * 0.45, heavy ? '#fde047' : '#ef4444', heavy ? 12 : 7, heavy ? 320 : 210);
    this.spawnFloatingText(
      e.x + e.w * 0.5 + (Math.random() - 0.5) * 20,
      e.y + 8,
      `${amount}`,
      heavy ? '#fde68a' : '#ffffff',
      heavy ? 1.25 : 0.95
    );

    if (e.kind !== 'boss') {
      e.vx = dir * (heavy ? 280 : 140);
      if (e.state !== 'guardBreak') {
        e.state = 'hurt';
        e.stateTimer = heavy ? 0.34 : 0.2;
      }
    } else if (e.phase === 1 && e.hp <= e.maxHp * 0.54 && e.hp > 0) {
      e.phase = 2;
      e.attackCooldown = 0.4;
      this.audio.gong();
      this.shakeMag = 14;
      this.screenFlash = { color: '#fde68a', alpha: 0.32 };
      this.spawnRing(e.x + e.w * 0.5, e.y + e.h * 0.5, '#fbbf24', 165, 0.55);
      if (this.chapterMeta.boss.phase2Quote) {
        this.enqueueStoryLine({
          speaker: 'elder_zhao',
          speakerName: this.chapterMeta.boss.name,
          speakerTitle: 'Phase II',
          text: this.chapterMeta.boss.phase2Quote,
          tag: 'boss',
          duration: 4.8,
          priority: 'queue',
        });
      }
    }

    if (e.hp <= 0) {
      e.hp = 0;
      e.state = 'dead';
      this.foesDefeated++;
      this.score += e.scoreValue;
      this.audio.enemyDie();
      this.advanceSideQuest(e.kind === 'boar' || e.kind === 'wolf' ? 'hunt' : 'duel', 1);
      this.spawnBurst(e.x + e.w * 0.5, e.y + e.h * 0.5, e.kind === 'boss' ? '#fde68a' : '#f87171', e.kind === 'boss' ? 38 : 18, 360);
      if (e.kind === 'boss') {
        this.handleBossDefeated();
      } else if (Math.random() < 0.35) {
        this.level.pickups.push({
          id: this.nextId++,
          x: e.x + e.w * 0.5,
          y: e.y + e.h - 22,
          vy: -210,
          kind: this.player.hp < 65 ? 'heal' : this.guKit.canBlade ? 'blade' : 'stone',
          amount: this.player.hp < 65 ? 25 : 3,
          bobPhase: 0,
          collected: false,
          grounded: false,
        });
      }
    }
  }

  private damagePlayer(amount: number, knockDir: 1 | -1) {
    const p = this.player;
    if (p.invulnTimer > 0) return;
    const hasWhiteJade = this.guKit.ownedGu.includes('White Jade Gu (Defense)');
    const finalDmg = hasWhiteJade ? Math.max(4, Math.round(amount * 0.78)) : amount;
    p.hp = Math.max(0, p.hp - finalDmg);
    p.invulnTimer = 0.92;
    p.hurtFlash = 0.22;
    p.action = 'hurt';
    p.actionDuration = 0.24;
    p.actionTimer = 0.24;
    p.gliding = false;
    p.vx = knockDir * 240;
    p.vy = -210;
    this.combo = 0;
    this.audio.hurt();
    this.shakeMag = Math.max(this.shakeMag, 9);
    this.screenFlash = { color: hasWhiteJade ? '#cbd5e1' : '#991b1b', alpha: 0.26 };

    if (p.hp <= 0) {
      p.lives--;
      if (p.lives <= 0) {
        this.mode = 'gameover';
        this.audio.gong();
        this.emitHud();
      } else {
        this.respawnAtCheckpoint();
      }
    }
  }

  private handlePlayerFall() {
    const p = this.player;
    this.audio.hurt();
    p.lives--;
    if (p.lives <= 0) {
      this.mode = 'gameover';
      this.emitHud();
    } else {
      this.respawnAtCheckpoint();
    }
  }

  private respawnAtCheckpoint() {
    const p = this.player;
    p.x = this.checkpoint.x;
    p.y = this.checkpoint.y - p.h;
    p.vx = 0;
    p.vy = 0;
    p.hp = p.maxHp;
    p.blades = this.guKit.canBlade ? Math.max(8, p.blades) : 0;
    p.invulnTimer = 1.6;
    p.action = 'none';
    p.gliding = false;
    this.screenFlash = { color: '#10b981', alpha: 0.25 };
    this.spawnRing(p.x + p.w * 0.5, p.y + p.h * 0.5, '#6ee7b7', 110, 0.4);
    for (const pl of this.level.platforms) {
      if (pl.kind === 'crumble') {
        pl.crumbleState = 'solid';
        pl.crumbleTimer = 0;
      }
    }
  }

  private recordChapterVictory() {
    const grade: 'S' | 'A' | 'B' | 'C' =
      this.score >= 7000 ? 'S' : this.score >= 4200 ? 'A' : this.score >= 2200 ? 'B' : 'C';
    const prev = this.records[this.currentChapter];
    const rankWeight = { S: 4, A: 3, B: 2, C: 1 };
    const betterGrade =
      !prev?.grade || rankWeight[grade] > rankWeight[prev.grade] ? grade : prev.grade;
    this.records[this.currentChapter] = {
      cleared: true,
      bestScore: Math.max(prev?.bestScore ?? 0, this.score),
      grade: betterGrade,
    };
    if (this.currentChapter >= this.unlockedChapter && this.currentChapter < TOTAL_CHAPTERS) {
      this.unlockedChapter = this.currentChapter + 1;
    }
    this.saveProgress();
  }

  private handleBossDefeated() {
    this.hitstop = 0.22;
    this.shakeMag = 18;
    this.projectiles = [];
    this.skySeals = [];
    this.audio.gong();
    this.chapterBeat = 5;
    this.bossDefeatTimer = 0.75;
  }

  private updateEnemies(dt: number) {
    const p = this.player;
    const pcx = p.x + p.w * 0.5;
    const pcy = p.y + p.h * 0.5;

    for (const e of this.enemies) {
      if (e.state === 'dead') continue;
      e.animTime += dt;
      if (e.hurtFlash > 0) e.hurtFlash -= dt;
      if (e.attackCooldown > 0) e.attackCooldown -= dt;

      const ecx = e.x + e.w * 0.5;
      const ecy = e.y + e.h * 0.5;
      const dx = pcx - ecx;
      const dy = pcy - ecy;
      const distX = Math.abs(dx);
      const dirToPlayer: 1 | -1 = dx >= 0 ? 1 : -1;

      if (e.state === 'hurt' || e.state === 'guardBreak') {
        e.stateTimer -= dt;
        e.vx *= Math.pow(0.06, dt);
        if (e.stateTimer <= 0) e.state = 'chase';
      } else if (e.kind === 'boss') {
        this.updateBossAI(e, dx, distX, dirToPlayer, dt);
      } else if (e.kind === 'acolyte') {
        e.vx *= Math.pow(0.08, dt);
        if (distX < 620) e.facing = dirToPlayer;
        if (e.state === 'windup') {
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            e.state = 'recover';
            e.stateTimer = 0.45;
            e.attackCooldown = 1.85;
            // Bolt sits at y = ground - 102 so ducking (height 82) passes cleanly underneath!
            this.projectiles.push({
              id: this.nextId++,
              x: ecx + e.facing * 28,
              y: e.y + e.h - 102,
              vx: e.facing * 400,
              vy: 0,
              r: 12,
              fromPlayer: false,
              kind: 'bolt',
              damage: 14,
              life: 2.2,
              angle: e.facing === 1 ? 0 : Math.PI,
              spin: 0,
              pierce: 0,
              hitIds: [],
            });
          }
        } else if (e.state === 'recover') {
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) e.state = 'idle';
        } else if (distX < 560 && Math.abs(dy) < 220 && e.attackCooldown <= 0) {
          e.state = 'windup';
          e.stateTimer = 0.52;
          this.audio.telegraph();
        }
      } else {
        const speed =
          e.kind === 'wolf' || e.kind === 'assassin'
            ? 245
            : e.kind === 'warden'
              ? 215
              : e.kind === 'boar'
                ? 200
                : e.kind === 'shield'
                  ? 115
                  : e.kind === 'puppet'
                    ? 40
                    : 165;
        const range =
          e.kind === 'warden' || e.kind === 'assassin'
            ? 220
            : e.kind === 'shield' || e.kind === 'boar'
              ? 88
              : 80;

        if (e.state === 'windup') {
          e.vx *= 0.85;
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            e.state = 'attack';
            e.attackHitApplied = false;
            if ((e.kind === 'warden' || e.kind === 'assassin') && e.attackType === 'fan') {
              e.stateTimer = 0.25;
              this.projectiles.push({
                id: this.nextId++,
                x: ecx + e.facing * 26,
                y: e.y + 58,
                vx: e.facing * 430,
                vy: (dy / Math.max(220, distX)) * 120,
                r: 13,
                fromPlayer: false,
                kind: 'fan',
                damage: 15,
                life: 1.9,
                angle: 0,
                spin: e.facing * 18,
                pierce: 0,
                hitIds: [],
              });
            } else {
              e.stateTimer = 0.22;
              e.vx = e.facing * (e.kind === 'boar' || e.kind === 'wolf' ? 320 : e.kind === 'shield' ? 260 : 210);
            }
          }
        } else if (e.state === 'attack') {
          e.stateTimer -= dt;
          if (!e.attackHitApplied && e.attackType !== 'fan') {
            const reach = e.kind === 'shield' || e.kind === 'boar' ? 88 : 76;
            const hx = e.facing === 1 ? e.x + e.w * 0.45 : e.x + e.w * 0.55 - reach;
            if (aabb(hx, e.y + 12, reach, e.h - 14, p.x, p.y, p.w, p.h)) {
              e.attackHitApplied = true;
              this.damagePlayer(e.kind === 'shield' || e.kind === 'boar' ? 18 : 13, e.facing);
            }
          }
          if (e.stateTimer <= 0) {
            e.state = 'recover';
            e.stateTimer = 0.44;
            e.attackCooldown = e.kind === 'warden' ? 1.15 : 1.05;
          }
        } else if (e.state === 'recover') {
          e.vx *= Math.pow(0.08, dt);
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) e.state = 'chase';
        } else {
          if (distX < 520 && Math.abs(dy) < 200) {
            e.facing = dirToPlayer;
            if (distX <= range && e.attackCooldown <= 0) {
              e.state = 'windup';
              e.stateTimer = e.kind === 'shield' ? 0.56 : 0.42;
              e.attackType = (e.kind === 'warden' || e.kind === 'assassin') && distX > 105 ? 'fan' : 'slash';
              this.audio.telegraph();
            } else if (distX > 66) {
              e.vx = e.facing * speed;
              e.state = 'chase';
            } else {
              e.vx = 0;
            }
          } else {
            e.state = 'patrol';
            e.vx = e.facing * speed * 0.45;
            if (Math.abs(ecx - e.homeX) > e.patrolSpan) {
              e.facing = ecx > e.homeX ? -1 : 1;
            }
          }
        }
      }

      e.vy += PHYSICS.gravity * dt;
      const prevBottom = e.y + e.h;
      e.x += e.vx * dt;
      e.y += e.vy * dt;

      if (e.ambushId) {
        const amb = this.level.ambushes.find((a) => a.id === e.ambushId);
        if (amb) e.x = clamp(e.x, amb.minX + 8, amb.maxX - e.w - 8);
      }

      e.grounded = false;
      for (const pl of this.level.platforms) {
        if (pl.kind === 'crumble' && pl.crumbleState === 'gone') continue;
        if (e.kind === 'boss' && pl.oneWay) continue;
        if (e.x + e.w <= pl.x + 2 || e.x >= pl.x + pl.w - 2) continue;
        if (e.vy >= 0 && prevBottom <= pl.y + 18 && e.y + e.h >= pl.y) {
          e.y = pl.y - e.h;
          e.vy = 0;
          e.grounded = true;
          if (e.kind !== 'boss' && e.state !== 'hurt') {
            if (e.x < pl.x + 6) {
              e.x = pl.x + 6;
              e.facing = 1;
            } else if (e.x + e.w > pl.x + pl.w - 6) {
              e.x = pl.x + pl.w - e.w - 6;
              e.facing = -1;
            }
          }
          break;
        }
      }

      if (e.y > PIT_Y + 60) {
        e.state = 'dead';
      }
    }
  }

  private updateBossAI(e: Enemy, _dx: number, distX: number, dir: 1 | -1, dt: number) {
    const p = this.player;
    const p2 = e.phase === 2;
    const ecx = e.x + e.w * 0.5;

    if (e.state === 'windup') {
      e.vx *= 0.85;
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'attack';
        e.attackHitApplied = false;
        if (e.attackType === 'cleave') {
          e.stateTimer = 0.28;
          e.vx = e.facing * 420;
          this.audio.kick();
          this.slashArcs.push({
            x: ecx + e.facing * 42,
            y: e.y + 98,
            facing: e.facing,
            radius: 145,
            startAngle: -1.3,
            endAngle: 1.0,
            color: '#f59e0b',
            coreColor: '#fffbeb',
            life: 0.24,
            maxLife: 0.24,
            thickness: 26,
          });
        } else if (e.attackType === 'wave') {
          e.stateTimer = 0.28;
          this.audio.bossSlam();
          this.shakeMag = 10;
          this.projectiles.push({
            id: this.nextId++,
            x: ecx + e.facing * 54,
            y: e.y + e.h - 26,
            vx: e.facing * (p2 ? 490 : 410),
            vy: 0,
            r: 24,
            fromPlayer: false,
            kind: 'wave',
            damage: 20,
            life: 2.4,
            angle: e.facing === 1 ? 0 : Math.PI,
            spin: 0,
            pierce: 0,
            hitIds: [],
          });
        } else if (e.attackType === 'skyseal') {
          e.stateTimer = 0.35;
          const count = p2 ? 3 : 2;
          for (let i = 0; i < count; i++) {
            const offset = i === 0 ? 0 : i === 1 ? -190 : 190;
            this.skySeals.push({
              id: this.nextId++,
              x: clamp(
                p.x + p.w * 0.5 + offset,
                this.level.bossArenaMinX + 40,
                this.level.bossArenaMaxX - 40
              ),
              y: 540,
              w: 72,
              timer: p2 ? 0.78 : 0.92,
              telegraph: p2 ? 0.78 : 0.92,
              erupted: false,
              damageApplied: false,
            });
          }
          this.audio.thunder();
        } else if (e.attackType === 'slam') {
          e.state = 'leap';
          e.vy = -780;
          e.vx = clamp((p.x - e.x) * 1.15, -460, 460);
          e.grounded = false;
        }
      }
    } else if (e.state === 'leap') {
      if (e.grounded) {
        this.audio.bossSlam();
        this.shakeMag = 15;
        this.spawnRing(ecx, e.y + e.h - 10, '#fbbf24', 140, 0.45);
        for (const sdir of [-1, 1] as const) {
          this.projectiles.push({
            id: this.nextId++,
            x: ecx + sdir * 42,
            y: e.y + e.h - 26,
            vx: sdir * 430,
            vy: 0,
            r: 24,
            fromPlayer: false,
            kind: 'wave',
            damage: 20,
            life: 2.2,
            angle: sdir === 1 ? 0 : Math.PI,
            spin: 0,
            pierce: 0,
            hitIds: [],
          });
        }
        e.state = 'recover';
        e.stateTimer = 0.75;
        e.attackCooldown = p2 ? 0.95 : 1.3;
      }
    } else if (e.state === 'attack') {
      e.stateTimer -= dt;
      e.vx *= Math.pow(0.08, dt);
      if (!e.attackHitApplied && e.attackType === 'cleave') {
        const reach = 148;
        const hx = e.facing === 1 ? ecx : ecx - reach;
        if (aabb(hx, e.y + 30, reach, e.h - 30, p.x, p.y, p.w, p.h)) {
          e.attackHitApplied = true;
          this.damagePlayer(22, e.facing);
        }
      }
      if (e.stateTimer <= 0) {
        e.state = 'recover';
        e.stateTimer = p2 ? 0.42 : 0.62;
        e.attackCooldown = p2 ? 0.85 : 1.2;
      }
    } else if (e.state === 'recover') {
      e.vx *= Math.pow(0.08, dt);
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) e.state = 'chase';
    } else {
      e.facing = dir;
      if (e.attackCooldown <= 0) {
        const roll = Math.random();
        if (distX < 205 && roll < 0.58) {
          e.attackType = 'cleave';
          e.stateTimer = p2 ? 0.46 : 0.58;
        } else if (p2 && roll > 0.74) {
          e.attackType = 'slam';
          e.stateTimer = 0.46;
        } else if (roll < 0.55) {
          e.attackType = 'wave';
          e.stateTimer = p2 ? 0.5 : 0.64;
        } else {
          e.attackType = 'skyseal';
          e.stateTimer = 0.54;
        }
        e.state = 'windup';
        this.audio.telegraph();
      } else {
        e.vx = distX > 155 ? dir * (p2 ? 210 : 155) : 0;
        e.state = 'chase';
      }
    }
  }

  private updateProjectiles(dt: number) {
    const p = this.player;
    const pHurtY = p.ducking ? p.y + 66 : p.y + 8;
    const pHurtH = p.ducking ? p.h - 66 : p.h - 8;

    for (const pr of this.projectiles) {
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.angle += pr.spin * dt;
      if (pr.life <= 0) continue;

      if (pr.fromPlayer) {
        for (const e of this.enemies) {
          if (e.state === 'dead' || pr.hitIds.includes(e.id)) continue;
          if (aabb(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, e.x, e.y, e.w, e.h)) {
            pr.hitIds.push(e.id);
            this.damageEnemy(e, pr.damage, false, false, pr.vx >= 0 ? 1 : -1);
            if (pr.pierce > 0) pr.pierce--;
            else pr.life = 0;
          }
        }
        for (const prop of this.level.props) {
          if (!prop.broken && aabb(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, prop.x, prop.y, prop.w, prop.h)) {
            this.breakProp(prop);
          }
        }
      } else if (aabb(pr.x - pr.r, pr.y - pr.r, pr.r * 2, pr.r * 2, p.x + 6, pHurtY, p.w - 12, pHurtH)) {
        this.damagePlayer(pr.damage, pr.vx >= 0 ? 1 : -1);
        pr.life = 0;
      }
    }
    this.projectiles = this.projectiles.filter((pr) => pr.life > 0);
  }

  private updateSkySeals(dt: number) {
    const p = this.player;
    for (const s of this.skySeals) {
      s.timer -= dt;
      if (!s.erupted && s.timer <= 0) {
        s.erupted = true;
        s.timer = 0.28;
        this.audio.bossSlam();
        this.shakeMag = Math.max(this.shakeMag, 8);
      } else if (s.erupted && !s.damageApplied) {
        if (Math.abs(p.x + p.w * 0.5 - s.x) < s.w * 0.52 && p.y + p.h > s.y - 420) {
          s.damageApplied = true;
          this.damagePlayer(20, p.x + p.w * 0.5 >= s.x ? 1 : -1);
        }
      }
    }
    this.skySeals = this.skySeals.filter((s) => !(s.erupted && s.timer <= 0));
  }

  private updatePickups() {
    const p = this.player;
    for (const pk of this.level.pickups) {
      if (pk.collected) continue;
      if (!pk.grounded) {
        pk.vy += 1200 * this.fixedDt;
        pk.y += pk.vy * this.fixedDt;
        for (const pl of this.level.platforms) {
          if (pk.x >= pl.x && pk.x <= pl.x + pl.w && pk.y >= pl.y - 18 && pk.vy > 0 && pk.y <= pl.y + 18) {
            pk.y = pl.y - 20;
            pk.vy = 0;
            pk.grounded = true;
          }
        }
      }

      if (Math.hypot(pk.x - (p.x + p.w * 0.5), pk.y - (p.y + p.h * 0.5)) < 54) {
        pk.collected = true;
        this.audio.pickup(pk.kind === 'stone' ? 'jade' : pk.kind);
        if (pk.kind === 'blade') {
          if (this.guKit.canBlade) p.blades = Math.min(p.maxBlades, p.blades + pk.amount);
          this.score += 50;
          this.spawnBurst(pk.x, pk.y, '#ef4444', 6, 140);
        } else if (pk.kind === 'heal') {
          p.hp = Math.min(p.maxHp, p.hp + pk.amount);
          this.spawnBurst(pk.x, pk.y, '#10b981', 10, 170);
          this.spawnFloatingText(pk.x, pk.y - 10, `+${pk.amount} HP`, '#6ee7b7', 0.9);
        } else if (pk.kind === 'essence') {
          if (this.guKit.hasAperture) p.essence = Math.min(p.maxEssence, p.essence + pk.amount);
          this.score += 75;
          this.spawnBurst(pk.x, pk.y, '#fde047', 8, 160);
        } else if (pk.kind === 'stone') {
          this.primevalStones += pk.amount;
          this.score += pk.amount * 20;
          this.saveProgress();
          this.spawnBurst(pk.x, pk.y, '#fde68a', 10, 180);
          this.spawnFloatingText(pk.x, pk.y - 10, `+${pk.amount} STONES`, '#fde68a', 0.95);
        } else {
          this.score += pk.amount;
          this.spawnBurst(pk.x, pk.y, '#6ee7b7', 10, 190);
          this.spawnFloatingText(pk.x, pk.y - 10, `+${pk.amount}`, '#fde68a', 1.0);
        }
      }
    }
  }

  private updateCheckpoints() {
    const px = this.player.x + this.player.w * 0.5;
    for (const cp of this.level.checkpoints) {
      if (!cp.activated && Math.abs(px - cp.x) < 70 && Math.abs(this.player.y + this.player.h - cp.y) < 140) {
        cp.activated = true;
        this.checkpoint = { x: cp.x, y: cp.y, label: cp.label, beatIndex: cp.beatIndex };
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
        this.audio.checkpoint();
        this.spawnRing(cp.x, cp.y - 84, '#6ee7b7', 110, 0.55);
        this.spawnFloatingText(cp.x, cp.y - 140, 'CHRONICLE ANCHORED', '#6ee7b7', 1.0);
        this.emitHud();
      }
    }
  }

  private updateTriggersAndAmbushes() {
    const px = this.player.x + this.player.w * 0.5;
    for (const tr of this.level.triggers) {
      if (!tr.fired && px >= tr.x) {
        tr.fired = true;
        if (tr.beatIndex !== undefined && tr.beatIndex > this.chapterBeat) {
          this.chapterBeat = tr.beatIndex;
        }
        if (tr.section) this.showSectionBanner(tr.section.eyebrow, tr.section.title);
        if (tr.inlineText) {
          this.enqueueStoryLine({
            speaker: tr.inlineSpeaker ?? 'narrator',
            speakerName: tr.inlineSpeakerName,
            speakerTitle: tr.inlineSpeakerTitle,
            text: tr.inlineText,
            tag: 'story',
            duration: 5.2,
          });
        } else if (tr.barkKey) {
          this.showBark(tr.barkKey);
        }
      }
    }

    for (const amb of this.level.ambushes) {
      if (amb.cleared) continue;
      if (!amb.active && px >= amb.triggerX) {
        this.triggerAmbush(amb);
        break;
      } else if (amb.active) {
        const remaining = this.enemies.some((e) => e.ambushId === amb.id && e.state !== 'dead');
        if (!remaining) {
          amb.currentWave++;
          if (amb.currentWave < amb.waves.length) {
            this.spawnAmbushWave(amb);
          } else {
            amb.active = false;
            amb.cleared = true;
            if (!amb.isBoss) {
              this.goArrowTimer = 3.8;
              this.audio.checkpoint();
              this.spawnRing(amb.maxX, 420, '#fde68a', 110, 0.5);
              if (amb.barkOnClear) this.showBark(amb.barkOnClear);
            }
          }
        }
      }
    }
  }

  private triggerAmbush(amb: AmbushZone) {
    amb.active = true;
    amb.currentWave = 0;
    if (amb.beatIndex > this.chapterBeat) this.chapterBeat = amb.beatIndex;
    const launch = () => {
      this.mode = 'playing';
      if (amb.isBoss) this.audio.setMood('boss');
      this.spawnAmbushWave(amb);
      this.emitHud();
    };
    if (amb.cutsceneBefore) {
      const cutId = amb.cutsceneBefore;
      amb.cutsceneBefore = undefined;
      this.playCutscene(cutId, launch);
    } else {
      launch();
    }
  }

  private spawnAmbushWave(amb: AmbushZone) {
    const wave = amb.waves[amb.currentWave];
    if (!wave) return;
    for (const def of wave) {
      this.enemies.push(this.createEnemy(def, amb.id));
      this.spawnRing(def.x, def.y - 60, amb.isBoss ? '#fbbf24' : '#5eead4', 90, 0.4);
    }
  }

  private updateVfx(dt: number) {
    this.shakeMag = Math.max(0, this.shakeMag - dt * 32);
    for (const pt of this.particles) {
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += pt.gravity * dt;
      pt.angle += pt.spin * dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
    for (const a of this.slashArcs) a.life -= dt;
    this.slashArcs = this.slashArcs.filter((a) => a.life > 0);
    for (const ai of this.afterimages) ai.life -= dt;
    this.afterimages = this.afterimages.filter((ai) => ai.life > 0);
    for (const ft of this.floatingTexts) {
      ft.life -= dt;
      ft.y += ft.vy * dt;
      ft.vy *= 0.94;
    }
    this.floatingTexts = this.floatingTexts.filter((ft) => ft.life > 0);
  }

  private updateCamera(dt: number) {
    const p = this.player;
    const activeAmbush = this.level.ambushes.find((a) => a.active);
    let targetX = p.x + p.facing * 125 - this.viewW * 0.36;
    if (activeAmbush) {
      const ambW = activeAmbush.maxX - activeAmbush.minX;
      if (ambW + 60 <= this.viewW) {
        targetX = (activeAmbush.minX + activeAmbush.maxX) * 0.5 - this.viewW * 0.5;
      } else {
        targetX = clamp(
          p.x - this.viewW * 0.45,
          activeAmbush.minX - 24,
          activeAmbush.maxX - this.viewW + 24
        );
      }
    }
    targetX = clamp(targetX, 0, Math.max(0, this.level.worldWidth - this.viewW));
    this.cameraX += (targetX - this.cameraX) * (1 - Math.exp(-7.5 * dt));

    const desiredLook = p.grounded && this.isUpHeld() ? -95 : 0;
    this.lookOffsetY += (desiredLook - this.lookOffsetY) * (1 - Math.exp(-7 * dt));
    const targetY = clamp(this.lookOffsetY + Math.min(0, p.y - 260) * 0.25, -135, 30);
    this.cameraY += (targetY - this.cameraY) * (1 - Math.exp(-6.5 * dt));
  }

  // === RIVER OF TIME FINALE ===

  private stepRiver(dt: number) {
    const r = this.river;
    r.elapsed += dt;
    r.wingPhase += dt * 18;
    if (r.invuln > 0) r.invuln -= dt;
    if (r.flash > 0) r.flash = Math.max(0, r.flash - dt * 1.4);

    const up = this.isUpHeld() || this.keys.has('KeyW') || this.keys.has('Space') || this.virtualKeys.up || this.virtualKeys.jump;
    const down = this.isDownHeld() || this.keys.has('KeyS') || this.virtualKeys.down;
    if (this.riverPointerY !== null) {
      const diff = this.riverPointerY - r.playerY;
      r.playerVy = clamp(diff * 8, -460, 460);
    } else if (up && !down) {
      r.playerVy = clamp(r.playerVy - 1900 * dt, -440, 440);
    } else if (down && !up) {
      r.playerVy = clamp(r.playerVy + 1900 * dt, -440, 440);
    } else {
      r.playerVy *= Math.pow(0.03, dt);
    }
    r.playerY = clamp(r.playerY + r.playerVy * dt, 118, this.viewH - 125);

    const gateTimes = [2.6, 6.2, 9.9, 13.6, 17.2];
    if (r.gateSpawnIndex < gateTimes.length && r.elapsed >= gateTimes[r.gateSpawnIndex]) {
      const idx = r.gateSpawnIndex++;
      const ys = [270, 460, 290, 440, 350];
      r.gates.push({
        id: this.nextId++,
        x: this.viewW + 100,
        y: ys[idx],
        r: 72,
        passed: false,
        barkKey: `river_gate_${idx + 1}`,
      });
    }

    r.spawnTimer -= dt;
    if (r.spawnTimer <= 0 && r.elapsed < r.duration - 2.2) {
      r.spawnTimer = Math.max(0.58, 0.95 - r.elapsed * 0.015);
      let oy = 140 + Math.random() * (this.viewH - 280);
      const nearbyGate = r.gates.find((g) => g.x > this.viewW - 260 && Math.abs(g.y - oy) < 105);
      if (nearbyGate) {
        oy = nearbyGate.y > this.viewH * 0.5 ? nearbyGate.y - 165 : nearbyGate.y + 165;
        oy = clamp(oy, 130, this.viewH - 140);
      }
      r.obstacles.push({
        id: this.nextId++,
        x: this.viewW + 80,
        y: oy,
        r: 22 + Math.random() * 14,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 4,
        hit: false,
      });
    }

    const px = 220;
    const speed = 470 + r.elapsed * 12;
    for (const g of r.gates) {
      g.x -= speed * dt;
      if (!g.passed && Math.abs(g.x - px) < 38 && Math.abs(g.y - r.playerY) < g.r + 16) {
        g.passed = true;
        r.gatesPassed++;
        r.willpower = Math.min(r.maxWillpower, r.willpower + 18);
        r.flash = 0.25;
        this.score += 300;
        this.audio.riverGate();
        if (g.barkKey) this.showBark(g.barkKey, 3.0);
      }
    }
    r.gates = r.gates.filter((g) => g.x > -120 && !g.passed);

    for (const ob of r.obstacles) {
      ob.x -= speed * 1.12 * dt;
      ob.angle += ob.spin * dt;
      if (!ob.hit && r.invuln <= 0 && Math.hypot(ob.x - px, ob.y - r.playerY) < ob.r + 20) {
        ob.hit = true;
        r.invuln = 0.95;
        r.willpower = Math.max(0, r.willpower - 22);
        this.audio.hurt();
        this.shakeMag = 10;
        if (r.willpower <= 0) {
          this.quickClimaxMode = true;
          this.mode = 'gameover';
          this.emitHud();
          return;
        }
      }
    }
    r.obstacles = r.obstacles.filter((ob) => ob.x > -120 && !ob.hit);

    if (r.elapsed >= r.duration) {
      this.chapterBeat = 7;
      this.score += 1000;
      this.recordChapterVictory();
      this.playCutscene('epilogue_awakening', () => {
        this.mode = 'victory';
        this.audio.setTheme('qing_mao_rain');
        this.audio.setMood('rain');
        this.emitHud();
      });
    }
  }

  // === VFX HELPERS ===

  private spawnBurst(x: number, y: number, color: string, count: number, speed: number) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.35 + Math.random() * 0.75);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        size: 3 + Math.random() * 4.5,
        color,
        alpha: 1,
        life: 0.25 + Math.random() * 0.28,
        maxLife: 0.52,
        gravity: 520,
        shape: i % 2 === 0 ? 'spark' : 'circle',
        angle: a,
        spin: (Math.random() - 0.5) * 8,
      });
    }
  }

  private spawnRing(x: number, y: number, color: string, size: number, life: number) {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: size * 0.35,
      color,
      alpha: 0.9,
      life,
      maxLife: life,
      gravity: 0,
      shape: 'ring',
      angle: 0,
      spin: 0,
    });
  }

  // === RENDER ===

  private render() {
    const ctx = this.ctx;
    const scaleX = this.canvas.width / this.viewW;
    const scaleY = this.canvas.height / this.viewH;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

    if (this.mode === 'title') {
      renderTitleScene(ctx, this.viewW, this.viewH, this.time);
      return;
    }

    const palette = BIOMES[this.chapterMeta.biome];

    if (this.mode === 'cutscene') {
      renderCutscene(
        ctx,
        this.viewW,
        this.viewH,
        this.cutsceneId,
        this.cutsceneIndex,
        this.cutsceneLineTime,
        this.cutsceneSceneTime,
        this.promptCharge,
        palette,
        this.chapterMeta.heroForm
      );
      return;
    }

    if (this.mode === 'river' || (this.mode === 'paused' && this.pausedFrom === 'river')) {
      renderRiverOfTime(ctx, this.viewW, this.viewH, this.river, this.time);
      return;
    }

    if (this.mode === 'victory') {
      renderCutscene(
        ctx,
        this.viewW,
        this.viewH,
        this.currentChapter === 1 ? 'epilogue_awakening' : 'chapter_outro',
        3,
        2,
        this.time,
        0,
        palette,
        this.chapterMeta.heroForm
      );
      return;
    }

    const sx = this.shakeMag > 0.2 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;
    const sy = this.shakeMag > 0.2 ? (Math.random() - 0.5) * this.shakeMag * 2 : 0;
    const lightning = Math.max(0, Math.pow(Math.sin(this.time * palette.lightningFreq + 2.1), 36));

    renderGameWorld(ctx, this.viewW, this.viewH, {
      time: this.time,
      cameraX: this.cameraX,
      cameraY: this.cameraY,
      shakeX: sx,
      shakeY: sy,
      lightning,
      player: this.player,
      heroForm: this.chapterMeta.heroForm,
      archetype: this.chapterMeta.archetype,
      platforms: this.level.platforms,
      updrafts: this.level.updrafts,
      hazards: this.level.hazards,
      props: this.level.props,
      pickups: this.level.pickups,
      checkpoints: this.level.checkpoints,
      prompts: this.activePrompt ? [...this.level.prompts, this.activePrompt] : this.level.prompts,
      ambushes: this.level.ambushes,
      waterZones: this.level.waterZones,
      npcs: this.npcs,
      ritualSpot: this.level.ritualSpot,
      exitX: this.level.exitX,
      enemies: this.enemies,
      projectiles: this.projectiles,
      skySeals: this.skySeals,
      particles: this.particles,
      slashArcs: this.slashArcs,
      afterimages: this.afterimages,
      floatingTexts: this.floatingTexts,
      screenFlash: this.screenFlash,
      palette,
    });
  }

  private emitHud() {
    const bossEntity = this.enemies.find((e) => e.kind === 'boss' && e.state !== 'dead');
    const lines = this.activeCutsceneLines;
    const line = lines?.[this.cutsceneIndex];
    const progress = clamp(this.river.elapsed / this.river.duration, 0, 1);
    const clearedCount = Object.values(this.records).filter((r) => r.cleared).length;

    this.onHud({
      mode: this.mode,
      chapter: this.currentChapter,
      totalChapters: TOTAL_CHAPTERS,
      bookId: this.chapterMeta.bookId,
      arcName: this.chapterMeta.arc,
      archetype: this.chapterMeta.archetype,
      heroForm: this.chapterMeta.heroForm,
      chapterTitle: this.chapterMeta.title,
      chapterVolume: this.chapterMeta.bookTitle,
      chapterLocation: this.chapterMeta.location,
      chapterRealm: this.chapterMeta.realm,
      chapterEpigraph: this.chapterMeta.epigraph,
      unlockedChapter: this.unlockedChapter,
      clearedCount,
      biome: this.chapterMeta.biome,
      hp: Math.ceil(this.player.hp),
      maxHp: this.player.maxHp,
      essence: Math.floor(this.player.essence),
      maxEssence: this.player.maxEssence,
      blades: this.player.blades,
      maxBlades: this.player.maxBlades,
      lives: this.player.lives,
      score: this.score,
      primevalStones: this.primevalStones,
      combo: this.combo,
      comboTimer: this.comboTimer,
      chapterBeat: this.chapterBeat,
      chapterBeats: CHAPTER_BEATS,
      guKit: this.guKit,
      sideQuest: this.sideQuest ? { ...this.sideQuest } : null,
      activePrompt: this.activePrompt,
      miniGame: this.miniGame ? { ...this.miniGame } : null,
      goArrow: this.goArrowTimer > 0 && this.mode === 'playing',
      sectionBanner: this.sectionBanner
        ? { id: this.sectionBanner.id, eyebrow: this.sectionBanner.eyebrow, title: this.sectionBanner.title }
        : null,
      quoteWhisper: this.quoteWhisper
        ? { id: this.quoteWhisper.id, text: this.quoteWhisper.text, speaker: this.quoteWhisper.speaker }
        : null,
      boss: bossEntity
        ? {
            name: this.chapterMeta.boss.name,
            title: this.chapterMeta.boss.title,
            hp: Math.ceil(bossEntity.hp),
            maxHp: bossEntity.maxHp,
            phase: bossEntity.phase,
          }
        : null,
      cutscene:
        this.mode === 'cutscene' && line
          ? {
              id: this.cutsceneId,
              index: this.cutsceneIndex,
              total: lines.length,
              line,
              promptCharge: this.promptCharge,
              waitingPrompt: !!line.interactivePrompt,
              lineElapsed: this.cutsceneLineTime,
            }
          : null,
      bark: this.bark
        ? {
            id: this.bark.id,
            speaker: this.bark.speaker,
            speakerName: this.bark.speakerName,
            speakerTitle: this.bark.speakerTitle,
            introNote: this.bark.introNote,
            text: this.bark.text,
            duration: this.bark.duration,
          }
        : null,
      storyQueueCount: this.storyQueue.length,
      chronicle: this.chronicle,
      river:
        this.mode === 'river'
          ? {
              year: Math.max(0, Math.round(500 * (1 - progress))),
              willpower: Math.ceil(this.river.willpower),
              maxWillpower: this.river.maxWillpower,
              progress,
              gatesPassed: this.river.gatesPassed,
              gatesTotal: this.river.gatesTotal,
            }
          : null,
      stats: {
        elapsedSec: Math.floor(this.elapsedSec),
        maxCombo: this.maxCombo,
        foesDefeated: this.foesDefeated,
        score: this.score,
      },
      mutedSfx: this.audio.isMuted(),
      mutedVoice: this.voice.isMuted(),
      autoAdvance: this.autoAdvance,
      isSpeaking: this.voice.isSpeaking(),
      speechAvailable: this.voice.isSupported(),
      dashReady: this.player.dashCooldown <= 0,
      tempestReady: this.guKit.canTempest && this.player.essence >= this.player.maxEssence,
      skillFlash: this.skillFlash,
      checkpointLabel: this.quickClimaxMode ? 'The River of Time' : this.checkpoint.label,
      canResumeFromPause: this.mode === 'paused',
    });
  }

  public destroy() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.clearAutoAdvance();
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.voice.destroy();
    this.audio.destroy();
  }
}
