import { ChevronRight, FastForward, Pause as PauseIcon, Play, Volume2 } from 'lucide-react';
import { ASSETS, SPEAKER_META } from '../game/assets';
import type { BarkMessage, HudSnapshot } from '../game/types';

interface DialogueBoxProps {
  cutscene: NonNullable<HudSnapshot['cutscene']>;
  isSpeaking: boolean;
  mutedVoice: boolean;
  autoAdvance: boolean;
  onAdvance: () => void;
  onSkip: () => void;
  onReplayLine: () => void;
  onToggleAuto: () => void;
  onCicadaHold: (active: boolean) => void;
}

export function DialogueBox({
  cutscene,
  isSpeaking,
  mutedVoice,
  autoAdvance,
  onAdvance,
  onSkip,
  onReplayLine,
  onToggleAuto,
  onCicadaHold,
}: DialogueBoxProps) {
  const { line, index, total, promptCharge, waitingPrompt, lineElapsed } = cutscene;
  const meta = SPEAKER_META[line.speaker];
  const displayName = line.speakerName || meta.name;
  const displayTitle = line.speakerTitle || meta.title;
  const visibleChars = Math.min(line.text.length, Math.floor(lineElapsed * 68) + 2);
  const displayText = line.text.slice(0, visibleChars);
  const doneTyping = visibleChars >= line.text.length;

  const ringCircumference = 2 * Math.PI * 52;
  const ringOffset = ringCircumference * (1 - promptCharge);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center px-3 pb-3 sm:px-6 sm:pb-5">
      {/* Interactive dramatic Spring Autumn Cicada ignition ring */}
      {waitingPrompt && (
        <div className="pointer-events-auto mb-5 flex flex-col items-center animate-fade-up">
          <button
            type="button"
            onPointerDown={() => onCicadaHold(true)}
            onPointerUp={() => onCicadaHold(false)}
            onPointerLeave={() => onCicadaHold(false)}
            onPointerCancel={() => onCicadaHold(false)}
            onClick={onAdvance}
            className="group relative flex h-32 w-32 cursor-pointer items-center justify-center rounded-full bg-black/75 shadow-[0_0_50px_rgba(16,185,129,0.55)] backdrop-blur-sm transition-transform active:scale-95"
            aria-label={line.interactivePrompt}
          >
            <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="rgba(110, 231, 183, 0.25)"
                strokeWidth="6"
              />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="url(#cicadaGrad)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
              <defs>
                <linearGradient id="cicadaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="50%" stopColor="#fef08a" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>
            </svg>
            <img
              src={ASSETS.portraitCicada}
              alt="Spring Autumn Cicada"
              className="h-24 w-24 rounded-full object-cover ring-2 ring-emerald-300/60 transition-transform duration-200 group-hover:scale-105"
              style={{ transform: `scale(${1 + promptCharge * 0.14})` }}
            />
          </button>
          <div className="mt-2.5 flex items-center gap-2 rounded border border-emerald-300/60 bg-black/85 px-4 py-1 text-xs font-bold tracking-[0.18em] text-emerald-200 shadow-lg">
            <span className="rounded border border-amber-300/70 bg-amber-400/20 px-1.5 py-0.5 text-[10px] text-amber-200">
              HOLD E
            </span>
            <span className="font-display">{line.interactivePrompt}</span>
          </div>
        </div>
      )}

      {/* Main Ornate Bottom Dialogue Frame */}
      <div
        key={line.id}
        onClick={() => {
          if (!waitingPrompt) onAdvance();
        }}
        className="mmo-panel pointer-events-auto relative flex w-full max-w-4xl cursor-pointer items-stretch gap-3.5 rounded-lg border px-3.5 py-3 sm:gap-5 sm:px-5 sm:py-4 animate-fade-up"
        style={{
          borderColor: meta.border,
          boxShadow: `0 18px 50px rgba(0,0,0,0.82), 0 0 28px ${meta.glow}, inset 0 1px 0 rgba(255,235,190,0.22)`,
        }}
      >
        <span className="pointer-events-none absolute -top-px -left-px h-3 w-3 border-t-2 border-l-2 border-amber-300/80" />
        <span className="pointer-events-none absolute -top-px -right-px h-3 w-3 border-t-2 border-r-2 border-amber-300/80" />
        <span className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-amber-300/80" />
        <span className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-amber-300/80" />

        {/* Dynamic Speaker Portrait */}
        <div className="relative -mt-8 hidden shrink-0 sm:block">
          <div
            className="h-32 w-32 overflow-hidden rounded-md border-2 bg-black shadow-2xl"
            style={{
              borderColor: meta.border,
              boxShadow: isSpeaking ? `0 0 24px ${meta.accent}` : '0 10px 24px rgba(0,0,0,0.7)',
            }}
          >
            <img
              src={meta.portrait}
              alt={displayName}
              className="h-full w-full object-cover animate-portrait-breathe"
            />
          </div>
          {isSpeaking && !mutedVoice && (
            <div className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-end gap-0.5 rounded border border-amber-300/60 bg-black/90 px-2 py-1">
              <span className="h-2.5 w-0.5 origin-bottom bg-amber-300 animate-eq-1" />
              <span className="h-3 w-0.5 origin-bottom bg-emerald-300 animate-eq-2" />
              <span className="h-2.5 w-0.5 origin-bottom bg-amber-300 animate-eq-3" />
              <span className="h-3 w-0.5 origin-bottom bg-red-400 animate-eq-4" />
            </div>
          )}
        </div>

        {/* Compact portrait on narrow screens */}
        <div
          className="h-16 w-16 shrink-0 overflow-hidden rounded border sm:hidden"
          style={{ borderColor: meta.border }}
        >
          <img src={meta.portrait} alt={displayName} className="h-full w-full object-cover" />
        </div>

        {/* Dialogue Content */}
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                className="font-display text-sm font-extrabold tracking-[0.14em] uppercase sm:text-base"
                style={{ color: meta.accent }}
              >
                {displayName}
              </h3>
              {displayTitle && (
                <span
                  className="hidden rounded border border-white/10 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-amber-100/85 uppercase md:inline-block"
                  style={{ backgroundColor: meta.badgeBg }}
                >
                  {displayTitle}
                </span>
              )}
              {line.introNote && (
                <span className="rounded border border-emerald-400/50 bg-emerald-950/75 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-emerald-200 uppercase">
                  {line.introNote}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={onReplayLine}
                title="Replay spoken line"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-white/15 bg-white/5 text-amber-100/80 transition hover:border-amber-300/60 hover:text-amber-200"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onToggleAuto}
                title={autoAdvance ? 'Auto-advance voice ON' : 'Auto-advance voice OFF'}
                className={`flex h-7 cursor-pointer items-center gap-1 rounded border px-2 text-[10px] font-bold tracking-wider uppercase transition ${
                  autoAdvance
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                    : 'border-white/15 bg-white/5 text-stone-300 hover:border-white/30'
                }`}
              >
                {autoAdvance ? <PauseIcon className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
                Auto
              </button>
              <button
                type="button"
                onClick={onSkip}
                title="Skip cutscene"
                className="flex h-7 cursor-pointer items-center gap-1 rounded border border-white/15 bg-white/5 px-2 text-[10px] font-bold tracking-wider text-amber-100/75 uppercase transition hover:border-amber-300/60 hover:text-amber-200"
              >
                Skip
                <FastForward className="h-2.5 w-2.5" />
              </button>
            </div>
          </div>

          <p className="font-story mt-1.5 min-h-[3.2rem] text-base leading-snug font-medium text-[#f8f0df] sm:min-h-[3.6rem] sm:text-[1.2rem] sm:leading-relaxed">
            {displayText}
            {!doneTyping && (
              <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-amber-300 align-middle" />
            )}
          </p>

          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {Array.from({ length: total }).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 transition-all ${
                    i === index
                      ? 'w-5 bg-amber-300'
                      : i < index
                        ? 'w-2 bg-amber-500/65'
                        : 'w-2 bg-white/20'
                  }`}
                />
              ))}
              <span className="ml-1.5 text-[10px] font-semibold tracking-wider text-stone-400 tabular-nums">
                {index + 1}/{total}
              </span>
            </div>

            {!waitingPrompt && (
              <span className="flex items-center gap-1 text-[11px] font-bold tracking-[0.16em] text-amber-200/90 uppercase">
                Continue
                <kbd className="rounded border border-amber-300/50 bg-amber-400/15 px-1.5 py-0.5 text-[10px] text-amber-200">
                  E
                </kbd>
                <ChevronRight className="h-3.5 w-3.5 text-amber-300" />
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface BarkToastProps {
  bark: BarkMessage;
  queueCount: number;
  isSpeaking: boolean;
  mutedVoice: boolean;
  lowerBand?: boolean;
  onAdvance: () => void;
}

export function BarkToast({
  bark,
  queueCount,
  isSpeaking,
  mutedVoice,
  lowerBand = false,
  onAdvance,
}: BarkToastProps) {
  const meta = SPEAKER_META[bark.speaker];
  const displayName = bark.speakerName || meta.name;
  const displayTitle = bark.speakerTitle;

  return (
    <div
      key={bark.id}
      className={`pointer-events-auto fixed left-1/2 z-20 flex w-[92vw] max-w-2xl -translate-x-1/2 items-start gap-3 rounded-lg border px-3.5 py-2.5 backdrop-blur-md animate-fade-up ${
        lowerBand ? 'top-36 sm:top-40' : 'top-20 sm:top-20'
      }`}
      style={{
        background: 'rgba(12, 6, 9, 0.9)',
        borderColor: meta.border,
        boxShadow: `0 10px 28px rgba(0,0,0,0.72), 0 0 18px ${meta.glow}`,
      }}
    >
      <img
        src={meta.portrait}
        alt={displayName}
        className="mt-0.5 h-11 w-11 shrink-0 rounded border object-cover"
        style={{ borderColor: meta.border }}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="font-display text-[11px] font-extrabold tracking-[0.14em] uppercase"
              style={{ color: meta.accent }}
            >
              {displayName}
            </span>
            {displayTitle && (
              <span className="text-[10px] font-semibold tracking-wider text-stone-300/85 uppercase">
                · {displayTitle}
              </span>
            )}
            {bark.introNote && (
              <span className="rounded border border-emerald-400/50 bg-emerald-950/80 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-emerald-200 uppercase">
                {bark.introNote}
              </span>
            )}
            {isSpeaking && !mutedVoice && (
              <span className="flex items-end gap-0.5">
                <span className="h-2 w-0.5 origin-bottom bg-amber-300 animate-eq-1" />
                <span className="h-2.5 w-0.5 origin-bottom bg-emerald-300 animate-eq-2" />
                <span className="h-2 w-0.5 origin-bottom bg-amber-300 animate-eq-3" />
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onAdvance();
            }}
            className="flex cursor-pointer items-center gap-1 rounded border border-amber-300/40 bg-white/5 px-2 py-0.5 text-[9px] font-bold tracking-wider text-amber-200 uppercase transition hover:border-amber-300 hover:bg-amber-400/15"
          >
            <span>{queueCount > 0 ? `Next (${queueCount})` : 'Dismiss'}</span>
            <kbd className="text-[8px] text-amber-300/90">[Tab]</kbd>
          </button>
        </div>

        <p className="font-story mt-1 text-sm leading-snug text-[#f7efe0] sm:text-base">
          {bark.text}
        </p>
      </div>
    </div>
  );
}
