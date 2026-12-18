import { BookOpen, CheckCircle2, Play, Search, Sparkles, Swords, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BIOMES } from '../game/biomes';
import {
  BOOKS,
  TOTAL_CHAPTERS,
  getChapterMetaSync,
  loadChapterDetail,
  searchChapterIndex,
} from '../game/sagaData';
import type { ChapterRecord, CompiledChapter } from '../game/types';

interface ChapterModalProps {
  currentChapter: number;
  unlockedChapter: number;
  records: Record<number, ChapterRecord>;
  onSelectChapter: (chapter: number) => void;
  onJumpBoss: (chapter: number) => void;
  onClose: () => void;
}

const PAGE_SIZE = 48;

export function ChapterModal({
  currentChapter,
  unlockedChapter,
  records,
  onSelectChapter,
  onJumpBoss,
  onClose,
}: ChapterModalProps) {
  const initialBook = BOOKS.find((b) => currentChapter >= b.range[0] && currentChapter <= b.range[1])?.id ?? 1;
  const [activeBook, setActiveBook] = useState<number | 'all'>(initialBook);
  const [query, setQuery] = useState('');
  const [landmarksOnly, setLandmarksOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [previewNum, setPreviewNum] = useState(currentChapter);
  const [previewDetail, setPreviewDetail] = useState<CompiledChapter | null>(null);

  useEffect(() => {
    let active = true;
    loadChapterDetail(previewNum).then((det) => {
      if (active) setPreviewDetail(det);
    });
    return () => {
      active = false;
    };
  }, [previewNum]);

  const filteredChapters = useMemo(() => {
    return searchChapterIndex(query, activeBook, landmarksOnly);
  }, [query, activeBook, landmarksOnly]);

  const totalPages = Math.max(1, Math.ceil(filteredChapters.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleChapters = filteredChapters.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const previewSync = getChapterMetaSync(previewNum);
  const previewBiome = BIOMES[previewDetail?.biome ?? previewSync.biome];
  const previewRec = records[previewNum];
  const clearedCount = Object.values(records).filter((r) => r.cleared).length;
  const activeBookDef = activeBook === 'all' ? null : BOOKS.find((b) => b.id === activeBook);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="mmo-panel relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-amber-400/55 shadow-[0_24px_80px_rgba(0,0,0,0.9)] animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-300/20 px-5 py-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.28em] text-amber-300/80 uppercase">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Reverend Insanity · Complete 1-to-1 Chronicle</span>
            </div>
            <h2 className="font-display text-metallic mt-0.5 text-xl font-black tracking-[0.14em] uppercase sm:text-2xl">
              All {TOTAL_CHAPTERS.toLocaleString()} Chapters
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden rounded border border-emerald-400/35 bg-emerald-950/50 px-3 py-1.5 text-right sm:block">
              <div className="text-[9px] font-bold tracking-widest text-emerald-300/80 uppercase">
                Chronicle Progress
              </div>
              <div className="font-display text-xs font-extrabold text-emerald-100">
                {clearedCount} / {TOTAL_CHAPTERS} Cleared · Reached Ch. {unlockedChapter}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-md border border-white/15 bg-black/50 p-1.5 text-stone-300 transition hover:border-amber-300/60 hover:text-white"
              aria-label="Close chapters"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 6 Book Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 bg-black/40 px-4 py-2.5">
          {BOOKS.map((b) => {
            const selected = b.id === activeBook;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  setActiveBook(b.id);
                  setPage(0);
                  setPreviewNum(b.range[0]);
                }}
                className={`shrink-0 cursor-pointer rounded-md border px-3 py-1.5 text-left transition ${
                  selected
                    ? 'border-amber-300/80 bg-gradient-to-r from-red-900/75 to-amber-800/55 text-amber-50'
                    : 'border-white/10 bg-white/5 text-stone-300 hover:border-amber-300/40 hover:text-amber-100'
                }`}
              >
                <div className="font-display text-[11px] font-extrabold tracking-wider uppercase">
                  Book {b.roman} · Ch. {b.range[0]}–{b.range[1]}
                </div>
                <div className="text-[9px] text-amber-200/75">{b.title}</div>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setActiveBook('all');
              setPage(0);
            }}
            className={`shrink-0 cursor-pointer rounded-md border px-3 py-1.5 text-left transition ${
              activeBook === 'all'
                ? 'border-emerald-300/80 bg-emerald-950/75 text-emerald-50'
                : 'border-white/10 bg-white/5 text-stone-300 hover:border-emerald-300/40'
            }`}
          >
            <div className="font-display text-[11px] font-extrabold tracking-wider uppercase">All Books</div>
            <div className="text-[9px] text-emerald-200/75">1–{TOTAL_CHAPTERS}</div>
          </button>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/30 px-4 py-2">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-amber-300/70" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Search chapter #, title, arc, or rival..."
              className="w-full rounded border border-white/15 bg-black/60 py-1.5 pr-3 pl-8 text-xs text-amber-50 placeholder:text-stone-500 focus:border-amber-300/70 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLandmarksOnly((v) => !v);
                setPage(0);
              }}
              className={`flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase transition ${
                landmarksOnly
                  ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                  : 'border-white/15 bg-black/50 text-stone-300 hover:border-amber-300/40'
              }`}
            >
              <Sparkles className="h-3 w-3 text-amber-300" />
              Key Chapters
            </button>
            <span className="text-[10px] font-semibold text-stone-400">
              {filteredChapters.length} found
            </span>
          </div>
        </div>

        {/* Body: Chapter Grid (left) + Selected Chapter Dossier (right) */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden md:grid-cols-[1.35fr_1fr]">
          <div className="flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4">
              {activeBookDef && (
                <p className="font-story mb-3 text-sm italic text-amber-100/70">
                  {activeBookDef.summary}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {visibleChapters.map((c) => {
                  const rec = records[c.n];
                  const isSelected = c.n === previewNum;
                  const isCurrent = c.n === currentChapter;
                  const b = BIOMES[c.biome];
                  return (
                    <button
                      key={c.n}
                      type="button"
                      onClick={() => setPreviewNum(c.n)}
                      onDoubleClick={() => onSelectChapter(c.n)}
                      className={`group relative flex cursor-pointer flex-col items-start rounded-md border p-2.5 text-left transition ${
                        isSelected
                          ? 'border-amber-300 bg-amber-500/15 shadow-[0_0_16px_rgba(245,158,11,0.28)]'
                          : 'border-white/12 bg-black/50 hover:border-amber-300/45 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="font-display text-xs font-black text-amber-200">
                          {c.n}
                        </span>
                        <div className="flex items-center gap-1">
                          {rec?.cleared && (
                            <span className="flex items-center gap-0.5 text-[9px] font-black text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" />
                              {rec.grade}
                            </span>
                          )}
                          {c.isLandmark && (
                            <Sparkles className="h-2.5 w-2.5 text-amber-300" />
                          )}
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: b.groundHighlight }}
                            title={b.label}
                          />
                        </div>
                      </div>
                      <span className="mt-1 line-clamp-2 text-[11px] leading-tight font-semibold text-amber-50/90 group-hover:text-white">
                        {c.title}
                      </span>
                      {isCurrent && (
                        <span className="mt-1 rounded bg-red-700/80 px-1 py-px text-[8px] font-bold tracking-wider text-amber-100 uppercase">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-white/10 bg-black/45 px-4 py-2 text-xs">
                <button
                  type="button"
                  disabled={safePage === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="cursor-pointer rounded border border-white/15 px-3 py-1 font-bold text-amber-100 disabled:opacity-35"
                >
                  Prev
                </button>
                <span className="font-display text-[11px] font-bold text-amber-200">
                  Page {safePage + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="cursor-pointer rounded border border-white/15 px-3 py-1 font-bold text-amber-100 disabled:opacity-35"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Right Preview Dossier */}
          <div className="flex flex-col justify-between overflow-y-auto border-t border-white/10 bg-black/50 p-5 md:border-t-0 md:border-l">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[11px] font-bold tracking-[0.22em] text-amber-300 uppercase">
                  Chapter {previewSync.number} of {TOTAL_CHAPTERS}
                </span>
                <span
                  className="rounded border px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase"
                  style={{
                    borderColor: previewBiome.groundHighlight,
                    color: previewBiome.groundHighlight,
                    backgroundColor: 'rgba(0,0,0,0.55)',
                  }}
                >
                  {previewBiome.label}
                </span>
              </div>

              <h3 className="font-display mt-2 text-xl leading-tight font-black text-amber-50 uppercase sm:text-2xl">
                {previewDetail?.title ?? previewSync.title}
              </h3>
              <div className="mt-1 text-xs font-semibold tracking-wider text-emerald-300/90">
                {previewSync.arc} · {previewSync.realm}
              </div>

              <blockquote
                className="font-story mt-3 border-l-2 pl-3 text-sm leading-snug italic text-amber-100/92"
                style={{ borderColor: previewBiome.groundHighlight }}
              >
                “{previewDetail?.epigraph || `Chapter ${previewSync.number}: ${previewSync.title}`}”
              </blockquote>

              {previewDetail?.premise && (
                <p className="mt-3 text-xs leading-relaxed text-stone-300">
                  {previewDetail.premise}
                </p>
              )}

              {previewDetail?.guKit && (
                <div className="mt-3 rounded border border-emerald-400/25 bg-emerald-950/35 p-2.5">
                  <div className="text-[9px] font-bold tracking-[0.2em] text-emerald-300/80 uppercase">
                    Plot Gu Arsenal ({previewDetail.archetype.replace('_', ' ')})
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {previewDetail.guKit.ownedGu.length === 0 ? (
                      <span className="text-[11px] text-stone-400">Pre-Awakening (Mortal)</span>
                    ) : (
                      previewDetail.guKit.ownedGu.map((gu) => (
                        <span
                          key={gu}
                          className="rounded border border-emerald-400/35 bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-emerald-100"
                        >
                          {gu}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              )}

              <div className="mt-3 rounded-md border border-white/10 bg-black/55 p-3">
                <div className="text-[9px] font-bold tracking-[0.2em] text-amber-300/75 uppercase">
                  Chapter Encounter / Rival
                </div>
                <div className="mt-0.5 flex items-baseline justify-between gap-2">
                  <span className="font-display text-sm font-extrabold text-amber-100">
                    {previewDetail?.boss.name ?? previewSync.boss.name}
                  </span>
                  <span className="text-[10px] font-semibold text-rose-300">
                    HP {previewDetail?.boss.hp ?? previewSync.boss.hp}
                  </span>
                </div>
                <div className="text-[11px] text-stone-400">{previewSync.boss.title}</div>
                {previewRec?.cleared && (
                  <div className="mt-2 border-t border-white/10 pt-2 text-[11px] font-bold text-emerald-300">
                    Cleared · Best Score {previewRec.bestScore.toLocaleString()} · Rank {previewRec.grade}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectChapter(previewSync.number)}
                className="font-display flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border border-amber-300/80 bg-gradient-to-r from-red-800 via-red-700 to-amber-700 px-4 py-2.5 text-xs font-extrabold tracking-[0.18em] text-amber-50 uppercase shadow-lg transition hover:brightness-110"
              >
                <Play className="h-3.5 w-3.5 fill-amber-200 text-amber-200" />
                Play Chapter {previewSync.number}
              </button>
              <button
                type="button"
                onClick={() => onJumpBoss(previewSync.number)}
                title="Jump straight to this chapter's duel"
                className="font-display flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-amber-300/45 bg-black/70 px-3.5 py-2.5 text-xs font-bold tracking-[0.14em] text-amber-100 uppercase transition hover:border-amber-300"
              >
                <Swords className="h-3.5 w-3.5 text-amber-300" />
                Duel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
