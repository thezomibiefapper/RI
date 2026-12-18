import {
  ArrowBigRight,
  BookOpen,
  CheckCircle2,
  Gem,
  HelpCircle,
  Mic,
  MicOff,
  Pause,
  ScrollText,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getHeroPortrait } from '../game/assets';
import type { HudSnapshot, SkillId } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  onTogglePause: () => void;
  onToggleVoice: () => void;
  onToggleSfx: () => void;
  onToggleControls: () => void;
  onOpenChapters: () => void;
  onOpenChronicle: () => void;
  onSkill: (skill: SkillId) => void;
  onInteract: () => void;
  onMiniGameAction: () => void;
  onCloseMiniGame: () => void;
  onVirtualInput: (key: 'left' | 'right' | 'up' | 'down' | 'jump', pressed: boolean) => void;
}

const COMBO_RANKS = [
  { min: 18, label: 'SOVEREIGN', color: '#6ee7b7' },
  { min: 12, label: 'DEMONIC', color: '#fde047' },
  { min: 7, label: 'RUTHLESS', color: '#fb923c' },
  { min: 3, label: 'MERCILESS', color: '#f87171' },
];

export function GameHud({
  hud,
  onTogglePause,
  onToggleVoice,
  onToggleSfx,
  onToggleControls,
  onOpenChapters,
  onOpenChronicle,
  onSkill,
  onInteract,
  onMiniGameAction,
  onCloseMiniGame,
  onVirtualInput,
}: GameHudProps) {
  const isPlaying = hud.mode === 'playing';
  const isRiver = hud.mode === 'river';
  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const essPct = Math.max(0, Math.min(100, (hud.essence / hud.maxEssence) * 100));
  const comboRank = COMBO_RANKS.find((r) => hud.combo >= r.min);
  const portraitSrc = getHeroPortrait(hud.chapter, hud.heroForm);

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {/* === TOP BAR (Clean Single-Hierarchy Corners + Optional Top-Center Boss/River) === */}
      <div className="flex items-start justify-between gap-2 p-2.5 sm:p-4">
        {/* Top-Left: Cohesive Fang Yuan Status Module */}
        {isPlaying ? (
          <div className="rounded-md border border-amber-400/35 bg-[#0f060a]/88 px-2.5 py-2 shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded border-2 border-red-500/80 shadow-[0_0_12px_rgba(220,38,38,0.4)] sm:h-13 sm:w-13">
                <img src={portraitSrc} alt="Fang Yuan" className="h-full w-full object-cover" />
              </div>

              <div className="flex w-44 flex-col gap-1 sm:w-52">
                <div className="flex items-center justify-between text-[10px] font-bold tracking-wider uppercase">
                  <span className="font-display text-amber-100">Fang Yuan</span>
                  <div className="flex items-center gap-1" title="Remaining Apertures (Lives)">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <span
                        key={i}
                        className={`h-2 w-2 rotate-45 border ${
                          i < hud.lives
                            ? 'border-amber-200 bg-red-500'
                            : 'border-white/20 bg-white/5'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Vitality Bar */}
                <div className="relative h-3 overflow-hidden rounded-sm border border-red-900/90 bg-black/80">
                  <div
                    className="absolute inset-y-0 left-0 bg-amber-200/80 transition-[width] duration-500 ease-out"
                    style={{ width: `${hpPct}%` }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-800 via-red-600 to-rose-400 transition-[width] duration-100"
                    style={{ width: `${hpPct}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-white tabular-nums drop-shadow">
                    {hud.hp}/{hud.maxHp}
                  </span>
                </div>

                {/* Primeval Essence Bar (when awakened) */}
                {hud.guKit.hasAperture ? (
                  <div className="relative h-2 overflow-hidden rounded-sm border border-emerald-950 bg-black/80">
                    <div
                      className={`h-full transition-[width] duration-150 ${
                        hud.tempestReady
                          ? 'mmo-bar-shimmer'
                          : 'bg-gradient-to-r from-emerald-700 via-emerald-400 to-amber-300'
                      }`}
                      style={{ width: `${essPct}%` }}
                    />
                  </div>
                ) : (
                  <div className="text-[9px] font-semibold tracking-wider text-stone-400 uppercase">
                    Mortal · Awakening Ch. 5
                  </div>
                )}

                <div className="mt-0.5 flex items-center justify-between text-[11px] font-bold tabular-nums">
                  <div className="flex items-center gap-2.5">
                    {hud.guKit.canBlade ? (
                      <div className="flex items-center gap-1 text-rose-300" title={hud.guKit.bladeLabel}>
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19 12a9 9 0 0 1-11.8 8.55A7 7 0 0 0 7.2 3.45 9 9 0 0 1 19 12Z" />
                        </svg>
                        <span>×{hud.blades}</span>
                      </div>
                    ) : (
                      <span className="text-[9px] tracking-wider text-stone-400 uppercase">
                        {hud.guKit.bladeLabel}
                      </span>
                    )}
                    <div className="flex items-center gap-1 text-amber-300" title="Primeval Stones">
                      <Gem className="h-3 w-3" />
                      <span>{hud.primevalStones}</span>
                    </div>
                  </div>
                  {hud.tempestReady && hud.guKit.canTempest && (
                    <span className="text-[9px] font-extrabold tracking-widest text-emerald-300 uppercase">
                      Tempest [Q]
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Integrated Hairline Objective Row */}
            {hud.sideQuest && (
              <div className="mt-2 hidden max-w-[17rem] border-t border-white/10 pt-1.5 sm:block">
                <div className="flex items-center justify-between gap-2 text-[9px] font-bold tracking-[0.14em] uppercase">
                  <span className="flex items-center gap-1 truncate text-emerald-300">
                    {hud.sideQuest.completed && <CheckCircle2 className="h-3 w-3 shrink-0" />}
                    {hud.sideQuest.title}
                  </span>
                  <span className="shrink-0 text-amber-200 tabular-nums">
                    {hud.sideQuest.progress}/{hud.sideQuest.target}
                  </span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded border border-amber-300/30 bg-black/75 px-3 py-1.5 backdrop-blur-sm">
            <span className="font-display text-[11px] font-bold tracking-[0.16em] text-amber-100 uppercase">
              Ch. {hud.chapter}/{hud.totalChapters} · {hud.chapterTitle}
            </span>
          </div>
        )}

        {/* Top-Center: Boss Bar OR River of Time Chronometer (Never stacks with Section Banner) */}
        <div className="hidden flex-1 justify-center px-3 md:flex">
          {isPlaying && hud.boss && (
            <div className="w-full max-w-md rounded-md border border-amber-400/65 bg-[#120709]/90 px-4 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.8)] backdrop-blur-md animate-fade-up">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-xs font-extrabold tracking-[0.16em] text-amber-200 uppercase">
                  {hud.boss.name}
                </span>
                <span className="text-[10px] font-bold tracking-wider text-amber-400/90 uppercase">
                  Phase {hud.boss.phase === 1 ? 'I' : 'II'}
                </span>
              </div>
              <div className="mt-1.5 h-3 overflow-hidden rounded-sm border border-amber-500/50 bg-black/85">
                <div
                  className={`h-full transition-[width] duration-150 ${
                    hud.boss.phase === 2
                      ? 'bg-gradient-to-r from-red-700 via-amber-500 to-yellow-200'
                      : 'bg-gradient-to-r from-amber-700 via-amber-500 to-amber-300'
                  }`}
                  style={{ width: `${Math.max(0, (hud.boss.hp / hud.boss.maxHp) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {isRiver && hud.river && (
            <div className="flex w-full max-w-md flex-col items-center rounded-md border border-emerald-300/55 bg-[#06181a]/88 px-5 py-2 shadow-[0_0_32px_rgba(16,185,129,0.35)] backdrop-blur-md">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-[10px] font-bold tracking-[0.22em] text-emerald-200/80 uppercase">
                  Rewinding
                </span>
                <span className="font-display text-2xl font-black tracking-wider text-amber-200 tabular-nums">
                  {hud.river.year === 0 ? 'YEAR 0' : `-${500 - hud.river.year} YRS`}
                </span>
                <span className="text-[10px] font-bold text-amber-300/85 tabular-nums">
                  · {hud.river.gatesPassed}/{hud.river.gatesTotal} MEMORIES
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-sm border border-emerald-400/45 bg-black/80">
                <div
                  className="mmo-bar-shimmer h-full transition-[width] duration-100"
                  style={{ width: `${(hud.river.willpower / hud.river.maxWillpower) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Top-Right: Score + Single Utility Toolbar */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          {isPlaying && (
            <div className="mr-1 hidden rounded border border-amber-300/30 bg-black/75 px-2.5 py-1 text-right sm:block">
              <div className="text-[9px] font-bold tracking-[0.18em] text-amber-300/75 uppercase">Score</div>
              <div className="font-display text-sm leading-none font-extrabold text-amber-100 tabular-nums">
                {hud.score.toLocaleString()}
              </div>
            </div>
          )}

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleVoice();
            }}
            title={hud.mutedVoice ? 'Enable English Voiceover' : 'Mute English Voiceover'}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded border backdrop-blur-md transition ${
              hud.mutedVoice
                ? 'border-white/15 bg-black/70 text-stone-400 hover:text-white'
                : 'border-emerald-400/50 bg-emerald-950/75 text-emerald-200 hover:border-emerald-300'
            }`}
          >
            {hud.mutedVoice ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleSfx();
            }}
            title={hud.mutedSfx ? 'Enable Sound Effects' : 'Mute Sound Effects'}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded border backdrop-blur-md transition ${
              hud.mutedSfx
                ? 'border-white/15 bg-black/70 text-stone-400 hover:text-white'
                : 'border-amber-300/40 bg-black/75 text-amber-100 hover:border-amber-300'
            }`}
          >
            {hud.mutedSfx ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenChronicle();
            }}
            title="Chronicle & Quotes [C]"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-amber-300/40 bg-black/75 text-amber-100 backdrop-blur-md transition hover:border-amber-300"
          >
            <ScrollText className="h-4 w-4" />
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenChapters();
            }}
            title={`All ${hud.totalChapters} Chapters [M]`}
            className="flex h-8 cursor-pointer items-center gap-1 rounded border border-amber-300/45 bg-black/75 px-2 text-[10px] font-bold tracking-wider text-amber-100 uppercase tabular-nums backdrop-blur-md transition hover:border-amber-300"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">Ch. {hud.chapter}/{hud.totalChapters}</span>
          </button>

          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleControls();
            }}
            title="Controls"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-amber-300/40 bg-black/75 text-amber-100 backdrop-blur-md transition hover:border-amber-300"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {(isPlaying || isRiver) && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.currentTarget.blur();
                onTogglePause();
              }}
              title="Pause [Esc]"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-amber-300/40 bg-black/75 text-amber-100 backdrop-blur-md transition hover:border-amber-300"
            >
              <Pause className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Boss Bar / River Bar */}
      {isPlaying && hud.boss && (
        <div className="mx-auto mt-0.5 w-[88vw] max-w-sm rounded border border-amber-400/60 bg-black/82 px-3 py-1.5 md:hidden">
          <div className="flex justify-between text-[10px] font-bold text-amber-200 uppercase">
            <span className="font-display">{hud.boss.name}</span>
            <span>P{hud.boss.phase}</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-sm bg-black">
            <div
              className="h-full bg-gradient-to-r from-amber-600 to-yellow-300"
              style={{ width: `${Math.max(0, (hud.boss.hp / hud.boss.maxHp) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {isRiver && hud.river && (
        <div className="mx-auto mt-0.5 w-[86vw] max-w-xs rounded border border-emerald-300/50 bg-black/78 px-3 py-1.5 text-center md:hidden">
          <div className="font-display text-sm font-black text-amber-200 tabular-nums">
            -{500 - hud.river.year} YRS · {hud.river.gatesPassed}/{hud.river.gatesTotal}
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-sm bg-black">
            <div
              className="mmo-bar-shimmer h-full"
              style={{ width: `${(hud.river.willpower / hud.river.maxWillpower) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* === TRANSIENT SECTION BANNER (Top Center Sky Band) === */}
      {hud.sectionBanner && (
        <div
          key={hud.sectionBanner.id}
          className="fixed top-20 left-1/2 -translate-x-1/2 text-center animate-banner sm:top-20"
        >
          <div className="font-display text-[11px] font-bold tracking-[0.34em] text-amber-300 uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
            {hud.sectionBanner.eyebrow}
          </div>
          <div className="font-display text-metallic mt-1 text-2xl font-black tracking-[0.22em] whitespace-nowrap uppercase drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] sm:text-4xl">
            {hud.sectionBanner.title}
          </div>
          <div className="mx-auto mt-1.5 h-px w-48 bg-gradient-to-r from-transparent via-amber-300/80 to-transparent" />
        </div>
      )}

      {/* === COMBO COUNTER === */}
      {isPlaying && hud.combo >= 2 && (
        <div className="fixed top-20 right-4 text-right sm:right-6">
          <div
            className="font-display text-4xl leading-none font-black italic tabular-nums drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)] sm:text-5xl"
            style={{ color: comboRank?.color ?? '#fde68a' }}
          >
            {hud.combo}
            <span className="ml-1 text-lg not-italic">HIT</span>
          </div>
          {comboRank && (
            <div className="font-display mt-0.5 text-[11px] font-extrabold tracking-[0.28em] text-white uppercase drop-shadow">
              {comboRank.label}
            </div>
          )}
        </div>
      )}

      {/* === GO -> ARROW AFTER AMBUSH === */}
      {hud.goArrow && (
        <div className="fixed top-1/3 right-5 flex items-center gap-1 rounded border-2 border-amber-300 bg-gradient-to-r from-red-800/95 to-amber-600/95 px-4 py-2 shadow-[0_0_28px_rgba(245,158,11,0.7)] animate-go-arrow sm:right-10">
          <span className="font-display text-2xl font-black tracking-widest text-amber-100 drop-shadow">
            GO
          </span>
          <ArrowBigRight className="h-8 w-8 fill-amber-200 text-amber-100" />
        </div>
      )}

      {/* === INTERACTIVE PLOT MINI-GAME OVERLAY === */}
      {isPlaying && hud.miniGame && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="mmo-panel w-full max-w-md rounded-lg border border-amber-300/70 p-6 shadow-2xl animate-fade-up">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.22em] text-emerald-300 uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Story Trial · Ch. {hud.chapter}</span>
                </div>
                <h3 className="font-display text-metallic mt-0.5 text-xl font-black uppercase">
                  {hud.miniGame.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onCloseMiniGame}
                className="cursor-pointer rounded border border-white/15 p-1 text-stone-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1 text-xs text-stone-300">{hud.miniGame.subtitle}</p>

            {hud.miniGame.kind === 'rock_dissection' && (
              <div className="mt-4 space-y-3">
                <div className="flex justify-between text-xs font-bold text-amber-200 tabular-nums">
                  <span>Rock {hud.miniGame.rockIndex} / {hud.miniGame.totalRocks}</span>
                  <span className="text-emerald-300">Extracted Gu: {hud.miniGame.foundGu}</span>
                </div>
                <div className="relative h-7 overflow-hidden rounded border border-amber-400/50 bg-black/80">
                  <div
                    className="absolute inset-y-0 border-x-2 border-emerald-300 bg-emerald-500/35"
                    style={{
                      left: `${hud.miniGame.targetMin * 100}%`,
                      width: `${(hud.miniGame.targetMax - hud.miniGame.targetMin) * 100}%`,
                    }}
                  />
                  <div
                    className="absolute inset-y-0 w-1.5 -translate-x-1/2 bg-amber-200 shadow-[0_0_12px_#fde047]"
                    style={{ left: `${hud.miniGame.cursor * 100}%` }}
                  />
                </div>
              </div>
            )}

            {hud.miniGame.kind === 'gu_refinement' && (
              <div className="mt-4 space-y-3">
                <div className="flex justify-between text-xs font-bold tabular-nums">
                  <span className="text-amber-200">Refinement Progress</span>
                  <span className="text-emerald-300">{Math.round(hud.miniGame.progress)}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-sm border border-emerald-400/45 bg-black/80">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-600 to-amber-300 transition-[width]"
                    style={{ width: `${hud.miniGame.progress}%` }}
                  />
                </div>
                <div className="text-[11px] font-bold text-amber-100/80 uppercase">
                  Green-Copper Sea Heat
                </div>
                <div className="relative h-6 overflow-hidden rounded border border-white/20 bg-black/80">
                  <div
                    className="absolute inset-y-0 border-x border-emerald-300 bg-emerald-500/30"
                    style={{
                      left: `${hud.miniGame.sweetMin * 100}%`,
                      width: `${(hud.miniGame.sweetMax - hud.miniGame.sweetMin) * 100}%`,
                    }}
                  />
                  <div
                    className="h-full bg-amber-400/75 transition-[width] duration-75"
                    style={{ width: `${hud.miniGame.heat * 100}%` }}
                  />
                </div>
              </div>
            )}

            {hud.miniGame.kind === 'awakening_walk' && (
              <div className="mt-4 space-y-3">
                <div className="flex justify-between text-xs font-bold tabular-nums">
                  <span className="text-emerald-300">
                    Step {hud.miniGame.step} / {hud.miniGame.maxSteps}
                  </span>
                  <span className="text-amber-200">Spring Pressure: {Math.round(hud.miniGame.pressure)}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-sm border border-emerald-400/45 bg-black/80">
                  <div
                    className="h-full bg-gradient-to-r from-teal-500 to-emerald-300 transition-[width]"
                    style={{ width: `${(hud.miniGame.step / hud.miniGame.maxSteps) * 100}%` }}
                  />
                </div>
              </div>
            )}

            <p className="font-story mt-3 rounded border border-white/10 bg-black/50 p-2.5 text-sm italic text-amber-100">
              {hud.miniGame.lastMessage}
            </p>

            <button
              type="button"
              onClick={onMiniGameAction}
              className="font-display mt-4 w-full cursor-pointer rounded border border-amber-300/80 bg-gradient-to-r from-red-800 via-red-700 to-amber-700 py-2.5 text-xs font-extrabold tracking-[0.2em] text-amber-50 uppercase shadow-lg transition hover:brightness-110"
            >
              {hud.miniGame.status === 'done'
                ? 'Claim Reward [E]'
                : hud.miniGame.kind === 'rock_dissection'
                  ? hud.miniGame.status === 'result'
                    ? 'Next Fossil Rock [SPACE / E]'
                    : 'Slice Rock [SPACE / E]'
                  : hud.miniGame.kind === 'gu_refinement'
                    ? 'Channel Essence [SPACE / E]'
                    : 'Take Step Forward [SPACE / E]'}
            </button>
          </div>
        </div>
      )}

      {/* === RIVER OF TIME BRIEF STEERING HINT === */}
      {isRiver && hud.river && hud.river.progress < 0.22 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded border border-emerald-300/40 bg-black/75 px-4 py-1 text-[11px] font-bold tracking-[0.16em] text-emerald-100 uppercase">
          ↑ / ↓ or Drag to Steer the Cicada
        </div>
      )}

      {/* === BOTTOM UNIFIED SKILL + INTERACT BAR (Zero Vertical Pile-Ups!) === */}
      {isPlaying && (
        <div className="pointer-events-auto fixed bottom-[4.5rem] left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-md border border-amber-400/40 bg-[#0d0609]/90 px-2 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.82)] backdrop-blur-md md:bottom-3">
          <SkillSlot
            hotkey="A"
            label={hud.guKit.canBlade ? 'Blade' : 'Locked'}
            sub={hud.guKit.canBlade ? `×${hud.blades}` : 'Ch. 22'}
            disabled={!hud.guKit.canBlade || hud.blades <= 0}
            active={hud.skillFlash?.id === 'blade'}
            tone="red"
            onClick={() => onSkill('blade')}
          />
          <SkillSlot
            hotkey="S"
            label={hud.guKit.canPalm ? 'Palm' : 'Fist'}
            sub={hud.guKit.canPalm ? 'Combo' : 'Mortal'}
            active={hud.skillFlash?.id === 'palm'}
            tone="amber"
            onClick={() => onSkill('palm')}
          />
          <SkillSlot
            hotkey="D"
            label={hud.guKit.canKick ? 'Kick' : 'Locked'}
            sub={hud.guKit.canKick ? 'Break' : 'Ch. 24'}
            disabled={!hud.guKit.canKick}
            active={hud.skillFlash?.id === 'kick'}
            tone="rose"
            onClick={() => onSkill('kick')}
          />
          <SkillSlot
            hotkey="SHIFT"
            label="Dash"
            sub={hud.dashReady ? 'Ready' : '...'}
            disabled={!hud.dashReady || !hud.guKit.canDash}
            active={hud.skillFlash?.id === 'dash'}
            tone="slate"
            onClick={() => onSkill('dash')}
          />
          <SkillSlot
            hotkey="Q"
            label={hud.guKit.canTempest ? 'Tempest' : 'Locked'}
            sub={!hud.guKit.canTempest ? 'Ch. 100' : hud.tempestReady ? 'MAX' : `${hud.essence}%`}
            disabled={!hud.guKit.canTempest || !hud.tempestReady}
            glow={hud.guKit.canTempest && hud.tempestReady}
            active={hud.skillFlash?.id === 'tempest'}
            tone="emerald"
            onClick={() => onSkill('tempest')}
          />

          {hud.activePrompt && !hud.miniGame && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.currentTarget.blur();
                onInteract();
              }}
              className="ml-1 flex h-11 cursor-pointer flex-col items-center justify-center rounded border border-amber-300/80 bg-amber-950/80 px-2.5 text-amber-100 shadow-[0_0_14px_rgba(245,158,11,0.45)] transition hover:brightness-110 sm:h-13"
            >
              <span className="text-[8px] font-black tracking-wider text-amber-300 uppercase">
                [{hud.activePrompt.keyLabel}] Interact
              </span>
              <span className="font-display max-w-[7.5rem] truncate text-[10px] font-extrabold tracking-wide uppercase">
                {hud.activePrompt.actionLabel}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Compact Touch D-Pad (shown only on small screens) */}
      {isPlaying && (
        <>
          <div className="pointer-events-auto fixed bottom-3 left-3 flex items-center gap-1.5 md:hidden">
            <TouchBtn label="◀" onChange={(v) => onVirtualInput('left', v)} />
            <TouchBtn label="▼" onChange={(v) => onVirtualInput('down', v)} />
            <TouchBtn label="▶" onChange={(v) => onVirtualInput('right', v)} />
          </div>
          <div className="pointer-events-auto fixed right-3 bottom-3 md:hidden">
            <TouchBtn label="JUMP" wide onChange={(v) => onVirtualInput('jump', v)} />
          </div>
        </>
      )}
    </div>
  );
}

function SkillSlot({
  hotkey,
  label,
  sub,
  disabled,
  glow,
  active,
  tone,
  onClick,
}: {
  hotkey: string;
  label: string;
  sub: string;
  disabled?: boolean;
  glow?: boolean;
  active?: boolean;
  tone: 'red' | 'amber' | 'rose' | 'slate' | 'emerald';
  onClick: () => void;
}) {
  const toneRing: Record<typeof tone, string> = {
    red: 'border-red-500/65 text-red-200',
    amber: 'border-amber-400/65 text-amber-100',
    rose: 'border-rose-400/65 text-rose-100',
    slate: 'border-stone-400/50 text-stone-200',
    emerald: 'border-emerald-400/80 text-emerald-100',
  };

  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => {
        e.currentTarget.blur();
        onClick();
      }}
      className={`relative flex h-11 w-11 cursor-pointer flex-col items-center justify-center rounded border bg-black/80 transition active:scale-95 sm:h-13 sm:w-14 ${
        disabled ? 'border-white/10 opacity-45' : toneRing[tone]
      } ${glow ? 'shadow-[0_0_18px_rgba(16,185,129,0.85)] ring-1 ring-amber-200' : ''} ${
        active ? 'scale-95 brightness-125' : ''
      }`}
    >
      <span className="absolute top-0.5 left-1 text-[8px] font-extrabold text-amber-300/90">
        {hotkey}
      </span>
      <span className="font-display mt-1 text-[10px] font-extrabold tracking-wide uppercase sm:text-[11px]">
        {label}
      </span>
      <span className="text-[8px] font-semibold tracking-wider text-stone-300/85 uppercase tabular-nums">
        {sub}
      </span>
    </button>
  );
}

function TouchBtn({
  label,
  wide,
  onChange,
}: {
  label: string;
  wide?: boolean;
  onChange: (pressed: boolean) => void;
}) {
  return (
    <button
      type="button"
      onPointerDown={() => onChange(true)}
      onPointerUp={() => onChange(false)}
      onPointerLeave={() => onChange(false)}
      onPointerCancel={() => onChange(false)}
      className={`flex h-12 items-center justify-center rounded border border-amber-300/45 bg-black/75 text-xs font-extrabold text-amber-100 backdrop-blur-sm active:bg-red-800/70 ${
        wide ? 'px-4' : 'w-11'
      }`}
    >
      {label}
    </button>
  );
}
