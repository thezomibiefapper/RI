import { BookText, Quote, ScrollText, Volume2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SPEAKER_META } from '../game/assets';
import { CHAPTER_WISDOM_ARCHIVE, getChapterMetaSync, loadChapterDetail } from '../game/sagaData';
import type { ChronicleEntry, CompiledChapter, SpeakerId } from '../game/types';

interface ChronicleDrawerProps {
  chapter: number;
  entries: ChronicleEntry[];
  onSpeak: (speaker: SpeakerId, text: string) => void;
  onClose: () => void;
}

export function ChronicleDrawer({ chapter, entries, onSpeak, onClose }: ChronicleDrawerProps) {
  const [tab, setTab] = useState<'log' | 'quotes' | 'chapter'>('log');
  const [detail, setDetail] = useState<CompiledChapter | null>(null);
  const meta = getChapterMetaSync(chapter);

  useEffect(() => {
    let active = true;
    loadChapterDetail(chapter).then((d) => {
      if (active) setDetail(d);
    });
    return () => {
      active = false;
    };
  }, [chapter]);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="mmo-panel flex h-full w-full max-w-md flex-col border-l border-amber-400/50 shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-300/20 px-5 py-4">
          <div>
            <div className="text-[10px] font-bold tracking-[0.26em] text-amber-300/80 uppercase">
              Story & Spoken Archive
            </div>
            <h3 className="font-display text-metallic text-lg font-black tracking-[0.16em] uppercase">
              Chronicle Codex
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded border border-white/15 p-1.5 text-stone-300 hover:border-amber-300/50 hover:text-white"
            aria-label="Close chronicle"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 border-b border-white/10 bg-black/45 p-1.5 text-[10px] font-bold tracking-wider uppercase">
          <button
            type="button"
            onClick={() => setTab('log')}
            className={`flex cursor-pointer items-center justify-center gap-1 rounded py-2 transition ${
              tab === 'log'
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-300/45'
                : 'text-stone-400 hover:text-amber-100'
            }`}
          >
            <ScrollText className="h-3.5 w-3.5" />
            Story Log
          </button>
          <button
            type="button"
            onClick={() => setTab('quotes')}
            className={`flex cursor-pointer items-center justify-center gap-1 rounded py-2 transition ${
              tab === 'quotes'
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-300/45'
                : 'text-stone-400 hover:text-amber-100'
            }`}
          >
            <Quote className="h-3.5 w-3.5" />
            Quotes
          </button>
          <button
            type="button"
            onClick={() => setTab('chapter')}
            className={`flex cursor-pointer items-center justify-center gap-1 rounded py-2 transition ${
              tab === 'chapter'
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-300/45'
                : 'text-stone-400 hover:text-amber-100'
            }`}
          >
            <BookText className="h-3.5 w-3.5" />
            Ch. {chapter}
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {tab === 'log' && (
            <div className="space-y-2.5">
              {entries.length === 0 ? (
                <div className="rounded border border-white/10 bg-black/40 p-5 text-center text-sm text-stone-400">
                  Play through scenes and ridges—every spoken line and quote will be recorded here.
                </div>
              ) : (
                entries.map((entry) => {
                  const sp = SPEAKER_META[entry.speaker];
                  const displayName = entry.speakerName || sp.name;
                  return (
                    <div
                      key={entry.id}
                      className="rounded-md border border-white/10 bg-black/45 p-3 transition hover:border-amber-300/35"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <img
                            src={sp.portrait}
                            alt={displayName}
                            className="h-6 w-6 rounded border object-cover"
                            style={{ borderColor: sp.border }}
                          />
                          <div className="min-w-0">
                            <span
                              className="font-display text-[11px] font-bold tracking-wider uppercase"
                              style={{ color: sp.accent }}
                            >
                              {displayName}
                            </span>
                            {entry.speakerTitle && (
                              <span className="ml-1.5 text-[10px] text-stone-400">
                                · {entry.speakerTitle}
                              </span>
                            )}
                          </div>
                          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold text-stone-300 uppercase tabular-nums">
                            Ch. {entry.chapter}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSpeak(entry.speaker, entry.text)}
                          title="Speak out loud"
                          className="cursor-pointer rounded p-1 text-amber-200/75 hover:bg-white/10 hover:text-amber-200"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="font-story mt-1.5 text-sm leading-snug text-amber-50/90">
                        “{entry.text}”
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'quotes' && (
            <div className="space-y-3">
              {CHAPTER_WISDOM_ARCHIVE.map((q, idx) => {
                const clean = q.replace(/^[“"]|[”"]$/g, '');
                return (
                  <div
                    key={idx}
                    className="rounded-md border border-amber-300/20 bg-black/45 p-3.5 transition hover:border-amber-300/50"
                  >
                    <p className="font-story text-base leading-snug italic text-amber-100/92">
                      {q}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] font-bold tracking-widest text-amber-300/75 uppercase">
                        Novel Excerpt #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSpeak('fang_yuan', clean)}
                        className="flex cursor-pointer items-center gap-1 rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-amber-100 transition hover:border-emerald-300/50 hover:text-emerald-200"
                      >
                        <Volume2 className="h-3 w-3" />
                        Listen
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'chapter' && (
            <div className="space-y-4">
              <div className="rounded-md border border-amber-300/30 bg-black/45 p-4">
                <div className="text-[10px] font-bold tracking-[0.22em] text-amber-300/80 uppercase">
                  {meta.bookTitle}
                </div>
                <h4 className="font-display mt-1 text-xl font-black text-amber-50 uppercase">
                  Chapter {meta.number}: {detail?.title ?? meta.title}
                </h4>
                <div className="mt-1 text-xs font-semibold text-emerald-300">
                  {meta.arc} · {meta.realm}
                </div>
                <blockquote className="font-story mt-3 border-l-2 border-amber-300/70 pl-3 text-base italic text-amber-100">
                  “{detail?.epigraph || meta.title}”
                </blockquote>
                {detail?.premise && (
                  <p className="mt-3 text-sm leading-relaxed text-stone-300">
                    {detail.premise}
                  </p>
                )}
              </div>
              <div className="rounded-md border border-rose-400/25 bg-black/45 p-4">
                <div className="text-[10px] font-bold tracking-[0.22em] text-rose-300 uppercase">
                  Chapter Encounter / Rival
                </div>
                <div className="font-display mt-1 text-base font-extrabold text-amber-100">
                  {detail?.boss.name ?? meta.boss.name}
                </div>
                <div className="text-xs text-stone-400">{meta.boss.title}</div>
                {detail?.boss.phase2Quote && (
                  <p className="font-story mt-2 text-sm italic text-amber-100/85">
                    “{detail.boss.phase2Quote}”
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
