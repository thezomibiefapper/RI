import {
  BookOpen,
  ChevronRight,
  HelpCircle,
  Play,
  RotateCcw,
  ScrollText,
  Sparkles,
  Swords,
  Volume2,
  X,
} from 'lucide-react';
import { ASSETS, getHeroPortrait } from '../game/assets';
import { getChapterMetaSync } from '../game/sagaData';
import type { HudSnapshot } from '../game/types';

export function TitleOverlay({
  onStart,
  onOpenChapters,
  onBossDuel,
  onOpenChronicle,
  onOpenControls,
  unlockedChapter,
  clearedCount,
  totalChapters,
  speechAvailable,
}: {
  onStart: () => void;
  onOpenChapters: () => void;
  onBossDuel: () => void;
  onOpenChronicle: () => void;
  onOpenControls: () => void;
  unlockedChapter: number;
  clearedCount: number;
  totalChapters: number;
  speechAvailable: boolean;
}) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6 sm:p-12 lg:p-16">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.28em] text-amber-200/85 uppercase">
          <span className="h-px w-8 bg-red-500" />
          <span>Reverend Insanity · Complete Novel Adaptation</span>
        </div>
        {speechAvailable && (
          <div className="hidden items-center gap-1.5 rounded border border-emerald-300/35 bg-black/55 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-emerald-200 uppercase backdrop-blur-sm sm:flex">
            <Volume2 className="h-3.5 w-3.5" />
            English Voice Enabled
          </div>
        )}
      </div>

      <div className="max-w-xl animate-fade-up">
        <div className="font-display text-xs font-bold tracking-[0.34em] text-rose-400 uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-sm">
          {totalChapters.toLocaleString()}-Chapter Chronicle · {clearedCount}/{totalChapters} Cleared
        </div>
        <h1 className="font-display text-metallic mt-2 text-5xl leading-[0.95] font-black tracking-[0.1em] uppercase drop-shadow-[0_8px_28px_rgba(0,0,0,0.95)] sm:text-7xl">
          Spring
          <br />
          Autumn
        </h1>
        <div className="mt-4 h-0.5 w-44 bg-gradient-to-r from-red-500 via-amber-300 to-emerald-400" />
        <p className="font-story mt-4 max-w-md text-lg leading-snug text-amber-50/88 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] sm:text-xl">
          “The sun sets above the blue mountain, the autumn moon with the wind of spring.”
        </p>

        <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="group font-display flex cursor-pointer items-center gap-2.5 rounded-md border border-amber-300/80 bg-gradient-to-r from-red-800 via-red-700 to-amber-700 px-6 py-3.5 text-sm font-extrabold tracking-[0.18em] text-amber-50 uppercase shadow-[0_10px_34px_rgba(185,28,28,0.65)] transition hover:scale-[1.02] hover:brightness-110 active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-amber-200 text-amber-200 transition-transform group-hover:translate-x-0.5" />
            {unlockedChapter > 1 ? `Continue Ch. ${unlockedChapter}` : 'Begin Chapter 1'}
          </button>

          <button
            type="button"
            onClick={onOpenChapters}
            className="font-display flex cursor-pointer items-center gap-2 rounded-md border border-emerald-300/55 bg-emerald-950/65 px-5 py-3.5 text-xs font-bold tracking-[0.18em] text-emerald-100 uppercase backdrop-blur-sm transition hover:border-emerald-300 hover:bg-emerald-900/75"
          >
            <BookOpen className="h-4 w-4 text-emerald-300" />
            {totalChapters.toLocaleString()} Chapters
          </button>

          <button
            type="button"
            onClick={onBossDuel}
            className="font-display flex cursor-pointer items-center gap-2 rounded-md border border-amber-300/45 bg-black/65 px-4 py-3.5 text-xs font-bold tracking-[0.16em] text-amber-100 uppercase backdrop-blur-sm transition hover:border-amber-300 hover:bg-black/80"
          >
            <Swords className="h-4 w-4 text-amber-300" />
            Duel
          </button>

          <button
            type="button"
            onClick={onOpenChronicle}
            className="font-display flex cursor-pointer items-center gap-1.5 rounded-md border border-white/20 bg-black/55 px-4 py-3.5 text-xs font-bold tracking-[0.14em] text-amber-100/90 uppercase backdrop-blur-sm transition hover:border-amber-300/55 hover:text-white"
          >
            <ScrollText className="h-4 w-4 text-amber-300" />
            Quotes
          </button>

          <button
            type="button"
            onClick={onOpenControls}
            className="font-display flex cursor-pointer items-center gap-1.5 rounded-md border border-white/20 bg-black/55 px-3.5 py-3.5 text-xs font-bold tracking-[0.14em] text-stone-200 uppercase backdrop-blur-sm transition hover:border-white/45 hover:text-white"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold tracking-wider text-amber-100/70 uppercase">
        <span><kbd className="rounded border border-white/25 bg-black/60 px-1.5 py-0.5 text-amber-200">← →</kbd> Move</span>
        <span><kbd className="rounded border border-white/25 bg-black/60 px-1.5 py-0.5 text-amber-200">SPACE</kbd> Jump / Glide</span>
        <span><kbd className="rounded border border-white/25 bg-black/60 px-1.5 py-0.5 text-amber-200">A / S / D</kbd> Blade · Palm · Kick</span>
        <span><kbd className="rounded border border-white/25 bg-black/60 px-1.5 py-0.5 text-amber-200">E</kbd> Talk · Mini-Game · Exit</span>
        <span><kbd className="rounded border border-white/25 bg-black/60 px-1.5 py-0.5 text-amber-200">M</kbd> Chapters</span>
      </div>
    </div>
  );
}

export function PauseOverlay({
  hud,
  onResume,
  onCheckpoint,
  onRestart,
  onOpenChapters,
  onTitle,
  onToggleVoice,
  onToggleSfx,
}: {
  hud: HudSnapshot;
  onResume: () => void;
  onCheckpoint: () => void;
  onRestart: () => void;
  onOpenChapters: () => void;
  onTitle: () => void;
  onToggleVoice: () => void;
  onToggleSfx: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="mmo-panel w-full max-w-sm rounded-lg border border-amber-400/55 p-6 text-center animate-fade-up">
        <h2 className="font-display text-metallic text-2xl font-black tracking-[0.22em] uppercase">
          Paused
        </h2>
        <div className="mt-1 text-xs font-semibold tracking-wider text-amber-200/80 uppercase">
          Ch. {hud.chapter}/{hud.totalChapters} · {hud.chapterTitle}
        </div>
        <p className="font-story mt-2.5 text-sm italic text-amber-100/72">
          “{hud.chapterEpigraph}”
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onResume}
            className="font-display cursor-pointer rounded border border-amber-300/70 bg-gradient-to-r from-red-800 to-amber-700 py-2.5 text-xs font-extrabold tracking-[0.2em] text-amber-50 uppercase transition hover:brightness-110"
          >
            Resume
          </button>
          <button
            type="button"
            onClick={onOpenChapters}
            className="font-display flex cursor-pointer items-center justify-center gap-1.5 rounded border border-emerald-400/45 bg-emerald-950/60 py-2.5 text-xs font-bold tracking-[0.16em] text-emerald-100 uppercase transition hover:border-emerald-300"
          >
            <BookOpen className="h-3.5 w-3.5" />
            All {hud.totalChapters.toLocaleString()} Chapters
          </button>
          <button
            type="button"
            onClick={onCheckpoint}
            className="font-display cursor-pointer rounded border border-white/20 bg-white/5 py-2 text-xs font-bold tracking-[0.14em] text-amber-100 uppercase transition hover:border-amber-300/60"
          >
            Retry Shrine ({hud.checkpointLabel})
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="font-display cursor-pointer rounded border border-white/20 bg-white/5 py-2 text-xs font-bold tracking-[0.14em] text-amber-100 uppercase transition hover:border-amber-300/60"
          >
            Restart Chapter {hud.chapter}
          </button>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onToggleVoice}
              className="cursor-pointer rounded border border-white/15 bg-black/50 py-2 text-[11px] font-bold text-amber-100 transition hover:border-emerald-300/50"
            >
              Voice: {hud.mutedVoice ? 'OFF' : 'ON'}
            </button>
            <button
              type="button"
              onClick={onToggleSfx}
              className="cursor-pointer rounded border border-white/15 bg-black/50 py-2 text-[11px] font-bold text-amber-100 transition hover:border-amber-300/50"
            >
              Audio: {hud.mutedSfx ? 'OFF' : 'ON'}
            </button>
          </div>
          <button
            type="button"
            onClick={onTitle}
            className="mt-1 cursor-pointer py-1.5 text-[11px] font-semibold tracking-wider text-stone-400 uppercase transition hover:text-amber-200"
          >
            Return to Title
          </button>
        </div>
      </div>
    </div>
  );
}

export function GameOverOverlay({
  checkpointLabel,
  onRetry,
  onRestart,
  onTitle,
}: {
  checkpointLabel: string;
  onRetry: () => void;
  onRestart: () => void;
  onTitle: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-4 backdrop-blur-sm">
      <div className="mmo-panel w-full max-w-md rounded-lg border border-red-500/70 p-7 text-center animate-fade-up">
        <div className="font-display text-[11px] font-bold tracking-[0.32em] text-red-400 uppercase">
          Five Hundred Years Lost
        </div>
        <h2 className="font-display mt-1 text-3xl font-black tracking-[0.18em] text-rose-100 uppercase">
          Aperture Shattered
        </h2>
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            className="font-display flex cursor-pointer items-center justify-center gap-2 rounded border border-amber-300/75 bg-gradient-to-r from-red-800 to-amber-700 py-3 text-xs font-extrabold tracking-[0.18em] text-amber-50 uppercase transition hover:brightness-110"
          >
            <RotateCcw className="h-4 w-4" />
            Rise at {checkpointLabel}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="font-display cursor-pointer rounded border border-white/20 bg-white/5 py-2.5 text-xs font-bold tracking-[0.16em] text-amber-100 uppercase transition hover:border-amber-300/50"
          >
            Restart Chapter
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="cursor-pointer py-1.5 text-[11px] font-semibold tracking-wider text-stone-400 uppercase hover:text-amber-200"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
}

export function VictoryOverlay({
  hud,
  onNextChapter,
  onReplay,
  onOpenChapters,
  onReplayClimax,
  onTitle,
}: {
  hud: HudSnapshot;
  onNextChapter: () => void;
  onReplay: () => void;
  onOpenChapters: () => void;
  onReplayClimax: () => void;
  onTitle: () => void;
}) {
  const { score, maxCombo, foesDefeated, elapsedSec } = hud.stats;
  const rank =
    score >= 9000
      ? { grade: 'S', title: 'Immortal Sovereign', color: '#6ee7b7' }
      : score >= 6200
        ? { grade: 'A', title: 'Blood-Wing Demon', color: '#fde047' }
        : score >= 3500
          ? { grade: 'B', title: 'Crimson Ascendant', color: '#fb923c' }
          : { grade: 'C', title: 'Lone Wanderer', color: '#e5e7eb' };

  const mins = Math.floor(elapsedSec / 60);
  const secs = String(elapsedSec % 60).padStart(2, '0');
  const hasNext = hud.chapter < hud.totalChapters;
  const nextMeta = hasNext ? getChapterMetaSync(hud.chapter + 1) : null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#040a10]/72 p-4 backdrop-blur-sm">
      <div className="mmo-panel w-full max-w-lg rounded-lg border border-emerald-400/55 p-6 text-center sm:p-8 animate-fade-up">
        <div className="flex items-center justify-center gap-4">
          <img
            src={ASSETS.portraitCicada}
            alt="Spring Autumn Cicada"
            className="h-14 w-14 rounded-full border-2 border-emerald-300/75 object-cover shadow-[0_0_20px_rgba(16,185,129,0.5)]"
          />
          <img
            src={getHeroPortrait(hud.chapter, hud.heroForm)}
            alt="Fang Yuan"
            className="h-18 w-18 rounded-md border-2 border-amber-300/75 object-cover shadow-2xl"
          />
        </div>

        <div className="font-display mt-3.5 text-[11px] font-bold tracking-[0.3em] text-emerald-300 uppercase">
          Chapter {hud.chapter} / {hud.totalChapters} Complete
        </div>
        <h2 className="font-display text-metallic mt-1 text-2xl font-black tracking-[0.12em] uppercase sm:text-3xl">
          {hud.chapterTitle}
        </h2>
        <p className="font-story mt-2 text-sm italic text-amber-100/80">
          “{hud.chapterEpigraph}”
        </p>

        <div className="mt-4 inline-flex items-center gap-3 rounded border border-amber-300/45 bg-black/65 px-5 py-1.5">
          <span className="font-display text-3xl font-black" style={{ color: rank.color }}>
            {rank.grade}
          </span>
          <span className="font-display text-xs font-bold tracking-[0.2em] text-amber-100 uppercase">
            {rank.title}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2 rounded border border-white/10 bg-black/45 p-3">
          <Stat label="Score" value={score.toLocaleString()} />
          <Stat label="Max Combo" value={`${maxCombo}`} />
          <Stat label="Foes" value={`${foesDefeated}`} />
          <Stat label="Time" value={`${mins}:${secs}`} />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {hasNext && nextMeta && (
            <button
              type="button"
              onClick={onNextChapter}
              className="font-display flex cursor-pointer items-center gap-1.5 rounded border border-amber-300/85 bg-gradient-to-r from-red-800 via-red-700 to-amber-700 px-5 py-2.5 text-xs font-extrabold tracking-[0.16em] text-amber-50 uppercase shadow-lg transition hover:brightness-110"
            >
              Ch. {nextMeta.number}: {nextMeta.title}
              <ChevronRight className="h-4 w-4 text-amber-200" />
            </button>
          )}
          <button
            type="button"
            onClick={onReplay}
            className="font-display flex cursor-pointer items-center gap-1.5 rounded border border-emerald-300/60 bg-emerald-950/70 px-4 py-2.5 text-xs font-bold tracking-[0.14em] text-emerald-100 uppercase transition hover:brightness-110"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={onOpenChapters}
            className="font-display flex cursor-pointer items-center gap-1.5 rounded border border-amber-300/45 bg-white/5 px-4 py-2.5 text-xs font-bold tracking-[0.14em] text-amber-100 uppercase transition hover:border-amber-300"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-300" />
            Chapters
          </button>
          {hud.chapter === 1 && (
            <button
              type="button"
              onClick={onReplayClimax}
              className="font-display flex cursor-pointer items-center gap-1.5 rounded border border-amber-300/45 bg-white/5 px-3.5 py-2.5 text-xs font-bold tracking-[0.14em] text-amber-100 uppercase transition hover:border-amber-300"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              River
            </button>
          )}
          <button
            type="button"
            onClick={onTitle}
            className="font-display cursor-pointer rounded border border-white/15 bg-black/45 px-3.5 py-2.5 text-xs font-bold tracking-[0.14em] text-stone-300 uppercase transition hover:text-white"
          >
            Title
          </button>
        </div>

        <p className="mt-4 text-[10px] font-semibold tracking-[0.22em] text-emerald-200/65 uppercase">
          Chronicle Progress: {hud.clearedCount} / {hud.totalChapters} Chapters Conquered
        </p>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[9px] font-bold tracking-wider text-stone-400 uppercase">{label}</div>
      <div className="font-display mt-0.5 text-base font-extrabold text-amber-100 tabular-nums">
        {value}
      </div>
    </div>
  );
}

export function ControlsModal({ onClose }: { onClose: () => void }) {
  const rows: Array<[string, string]> = [
    ['← / →', 'Run Left / Right'],
    ['↑', 'Look Up (Steer Up in River)'],
    ['↓', 'Duck Under Bolts · ↓ + Space Drop'],
    ['SPACE', 'Jump · Hold Mid-Air to Glide · Mini-Game Action'],
    ['A  (or J)', 'Throw Moonlight Blade (Unlocks Ch. 22)'],
    ['S  (or K)', '3-Hit Strike / Jade-Bone Palm'],
    ['D  (or L)', 'Whirlwind Kick (Unlocks Ch. 24 · Breaks Shields)'],
    ['SHIFT', 'Shadow-Step Dash (Evade)'],
    ['Q  (or F)', 'Blood-Sea Tempest (Unlocks Ch. 100 · Full Essence)'],
    ['E / ENTER', 'Talk to NPCs · Inspect Clues · Ritual · Exit Chapter'],
    ['TAB', 'Advance / Dismiss Active Narration'],
    ['C', 'Open Chronicle & Quotes Codex'],
    ['M', 'Open 2,063-Chapter Saga Map'],
    ['ESC / P', 'Pause'],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="mmo-panel w-full max-w-md rounded-lg border border-amber-400/55 p-6 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-metallic text-xl font-black tracking-[0.2em] uppercase">
            Controls
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-stone-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 divide-y divide-white/10 text-xs">
          {rows.map(([key, desc]) => (
            <div key={key} className="flex items-center justify-between gap-4 py-2">
              <kbd className="rounded border border-amber-300/55 bg-amber-400/15 px-2 py-0.5 font-bold whitespace-nowrap text-amber-200">
                {key}
              </kbd>
              <span className="text-right text-amber-50/90">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
