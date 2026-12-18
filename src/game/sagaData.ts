import {
  CHAPTER_INDEX,
  TOTAL_NOVEL_CHAPTERS,
  getChunkIdForChapter,
  getChapterIndexEntry,
  type ChapterIndexEntry,
} from './chapterIndex';
import type {
  BiomeId,
  BossMeta,
  ChapterGuKit,
  CompiledChapter,
  CutsceneId,
  DialogueLine,
  HeroForm,
  MusicThemeId,
  PlotArchetype,
  SpeakerId,
} from './types';

export interface BookDef {
  id: number;
  roman: string;
  title: string;
  range: [number, number];
  biomeDefault: BiomeId;
  summary: string;
}

export interface ChapterMeta {
  number: number;
  bookId: number;
  bookTitle: string;
  arc: string;
  title: string;
  location: string;
  realm: string;
  biome: BiomeId;
  archetype: PlotArchetype;
  heroForm: HeroForm;
  heroSpeaker: SpeakerId;
  epigraph: string;
  premise: string;
  boss: BossMeta;
  difficulty: number;
  hasRiverFinale: boolean;
  ambushScale: 1 | 2 | 3;
  isLandmark: boolean;
}

export const TOTAL_CHAPTERS = TOTAL_NOVEL_CHAPTERS;

export const BOOKS: BookDef[] = [
  {
    id: 1,
    roman: 'I',
    title: 'Qing Mao & Gu Yue Village',
    range: [1, 199],
    biomeDefault: 'spring_rain',
    summary:
      'From Crimson Sunset Summit and the Spring Autumn Cicada’s 500-year rebirth back to Gu Yue Village, Awakening, Flower Wine inheritance, Wolf Tide, and Qing Mao’s destruction.',
  },
  {
    id: 2,
    roman: 'II',
    title: 'Southern Border & Three Kings',
    range: [200, 405],
    biomeDefault: 'shang_amber',
    summary:
      'Wandering Bai Gu Mountain, Shang Clan City’s battle stage and auctions, and the blazing climax atop San Cha Peak to seize Fixed Immortal Travel.',
  },
  {
    id: 3,
    roman: 'III',
    title: 'Hu Immortal & Eighty-Eight True Yang',
    range: [406, 649],
    biomeDefault: 'northern_blizzard',
    summary:
      'Managing Hu Immortal Blessed Land and Dang Hun Mountain before infiltrating Northern Plains as Wolf King Chang Shan Yin toward Eighty-Eight True Yang Building.',
  },
  {
    id: 4,
    roman: 'IV',
    title: 'Immortal Zombie & Yi Tian Mountain',
    range: [650, 1021],
    biomeDefault: 'bone_mist',
    summary:
      'Surviving as an eight-armed Rank VI Immortal Zombie across Treasure Yellow Heaven and Eastern Sea until Yi Tian Mountain births the Sovereign Immortal Fetus Gu.',
  },
  {
    id: 5,
    roman: 'V',
    title: 'Reverse Flow & Fate War',
    range: [1022, 1966],
    biomeDefault: 'san_cha_ember',
    summary:
      'Commanding Reverse Flow River, opposing Heavenly Court across five regions, and shattering Fate Gu in the ultimate war of venerables.',
  },
  {
    id: 6,
    roman: 'VI',
    title: 'Crazed Demon Cave & Eternal Dao',
    range: [1967, 2063],
    biomeDefault: 'crimson_dusk',
    summary:
      'Ascending beyond Rank IX constraints inside Crazed Demon Cave as Heaven Refining Demon Venerable pursues true eternal life.',
  },
];

export function computeRealmForChapter(num: number): string {
  if (num === 1) return 'Rank VI Vessel (Past Life)';
  if (num <= 6) return 'Mortal · Pre-Awakening';
  if (num <= 49) return 'Rank I · Initial Stage';
  if (num <= 80) return 'Rank I · Middle / Upper';
  if (num <= 114) return 'Rank II · Initial Stage';
  if (num <= 151) return 'Rank II · Peak Stage';
  if (num <= 199) return 'Rank III · Initial / Blood Skull';
  if (num <= 330) return 'Rank III · Peak (Shang City)';
  if (num <= 405) return 'Rank IV · Peak (San Cha Peak)';
  if (num <= 649) return 'Rank V · Northern Plains';
  if (num <= 1021) return 'Rank VI · Immortal Zombie';
  if (num <= 1350) return 'Rank VII · Sovereign Body';
  if (num <= 1966) return 'Rank VIII · Great Expert';
  return 'Rank IX · Heaven Refining Venerable';
}

export function getBookForChapter(num: number): BookDef {
  return BOOKS.find((b) => num >= b.range[0] && num <= b.range[1]) ?? BOOKS[0];
}

export function getChapterMusicTheme(ch: Pick<ChapterMeta, 'number' | 'biome' | 'archetype'>): MusicThemeId {
  if (ch.number === 1) return 'crimson_siege';
  if (ch.archetype === 'awakening_trial' || ch.archetype === 'refinement_ritual') {
    return ch.biome === 'bone_mist' ? 'hidden_cavern' : 'qing_mao_rain';
  }
  if (ch.archetype === 'caravan_gamble') return 'caravan_bustle';
  if (ch.archetype === 'academy_duel') return 'academy_duel';
  if (ch.archetype === 'beast_tide') return 'beast_tide';
  if (ch.number >= 1022) return 'reverse_flow';
  if (ch.biome === 'bone_mist') return 'hidden_cavern';
  if (ch.biome === 'crimson_dusk' || ch.biome === 'san_cha_ember') return 'crimson_siege';
  if (ch.biome === 'wolf_storm' || ch.biome === 'northern_blizzard') return 'beast_tide';
  if (ch.biome === 'shang_amber') return 'caravan_bustle';
  return 'qing_mao_rain';
}

export function deriveGuKitForChapter(n: number): ChapterGuKit {
  if (n === 1) {
    return {
      hasAperture: true,
      canPalm: true,
      canKick: true,
      canBlade: true,
      canDash: true,
      canTempest: true,
      bladeLabel: 'Crimson Blade',
      ownedGu: ['Spring Autumn Cicada (Rank VI)'],
    };
  }
  if (n <= 6) {
    return {
      hasAperture: false,
      canPalm: false,
      canKick: false,
      canBlade: false,
      canDash: true,
      canTempest: false,
      bladeLabel: 'Unlocks Ch. 22',
      ownedGu: n >= 5 ? ['Hope Gu (44% C-Grade)'] : [],
    };
  }
  if (n <= 21) {
    const owned = ['Moonlight Gu (Rank I)', 'Green Copper Sea'];
    if (n >= 17) owned.push('Liquor Worm (Rank I)');
    return {
      hasAperture: true,
      canPalm: true,
      canKick: false,
      canBlade: false,
      canDash: true,
      canTempest: false,
      bladeLabel: 'Moonblade (Ch. 22)',
      ownedGu: owned,
    };
  }
  const owned = ['Moonlight Gu', 'Liquor Worm'];
  if (n >= 63) owned.push('White Boar Gu');
  if (n >= 64) owned.push('Little Light Gu');
  if (n >= 100) owned.push('White Jade Gu (Defense)');
  if (n >= 157) owned.push('Blood Moon Gu');
  if (n >= 200) owned.push('Bone Flesh Unity Gu');
  if (n >= 285) owned.push('All-Out Effort Gu');
  if (n >= 405) owned.push('Fixed Immortal Travel');
  if (n >= 1021) owned.push('Sovereign Immortal Fetus');
  if (n >= 1285) owned.push('Perseverance Gu');

  return {
    hasAperture: true,
    canPalm: true,
    canKick: n >= 24,
    canBlade: n >= 22,
    canDash: true,
    canTempest: n >= 100,
    bladeLabel: n >= 157 ? 'Blood Moonblade' : 'Moonblade',
    ownedGu: owned,
  };
}

export function getChapterMetaSync(chapterNumber: number): ChapterMeta {
  const entry: ChapterIndexEntry = getChapterIndexEntry(chapterNumber);
  const book = getBookForChapter(entry.n);
  const heroSpeaker: SpeakerId = entry.heroForm === 'youth_gu_yue' ? 'fang_yuan_young' : 'fang_yuan';
  return {
    number: entry.n,
    bookId: entry.bookId,
    bookTitle: `Book ${book.roman} · ${book.title}`,
    arc: entry.arc,
    title: entry.title,
    location: entry.arc,
    realm: computeRealmForChapter(entry.n),
    biome: entry.biome,
    archetype: entry.archetype,
    heroForm: entry.heroForm,
    heroSpeaker,
    epigraph: '',
    premise: '',
    boss: {
      name: entry.bossName,
      title: `${entry.arc} · ${computeRealmForChapter(entry.n)}`,
      hp: entry.n === 1 ? 460 : 280 + Math.min(2600, Math.round(entry.n * 2.1)),
      phase2Quote: '',
    },
    difficulty: Number((1 + Math.min(2.5, entry.n * 0.0025)).toFixed(3)),
    hasRiverFinale: entry.n === 1,
    ambushScale: entry.n <= 21 ? 1 : entry.n <= 180 ? 2 : 3,
    isLandmark: entry.isLandmark,
  };
}

// =====================================================================
// LAZY CHAPTER PACK LOADER (ALL 2,063 CHAPTERS)
// =====================================================================

const packCache = new Map<string, Record<string, CompiledChapter>>();
const packInFlight = new Map<string, Promise<Record<string, CompiledChapter>>>();
const chapterDetailCache = new Map<number, CompiledChapter>();

async function fetchPack(chunkId: string): Promise<Record<string, CompiledChapter>> {
  const cached = packCache.get(chunkId);
  if (cached) return cached;

  const inflight = packInFlight.get(chunkId);
  if (inflight) return inflight;

  const url = `${import.meta.env.BASE_URL}data/chapters/${chunkId}.json`;
  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
      return res.json() as Promise<Record<string, CompiledChapter>>;
    })
    .then((data) => {
      packCache.set(chunkId, data);
      packInFlight.delete(chunkId);
      return data;
    })
    .catch((err) => {
      packInFlight.delete(chunkId);
      throw err;
    });

  packInFlight.set(chunkId, promise);
  return promise;
}

function buildFallbackCompiledChapter(chapterNumber: number): CompiledChapter {
  const meta = getChapterMetaSync(chapterNumber);
  return {
    n: meta.number,
    title: meta.title,
    bookId: meta.bookId,
    bookTitle: meta.bookTitle,
    arc: meta.arc,
    location: meta.location,
    biome: meta.biome,
    archetype: meta.archetype,
    heroForm: meta.heroForm,
    heroSpeaker: meta.heroSpeaker,
    guKit: deriveGuKitForChapter(meta.number),
    epigraph: `Chapter ${meta.number}: ${meta.title}`,
    premise: `${meta.arc} — ${meta.title}.`,
    introLines: [
      {
        id: `c${meta.number}_fb_1`,
        speaker: 'narrator',
        text: `Chapter ${meta.number}: ${meta.title}.`,
        cue: 'gong',
      },
    ],
    midLines: [],
    bossLines: [],
    outroLines: [],
    barks: [],
    npcs: [],
    enemyRoster: meta.archetype === 'hub_scheme' ? [] : ['swordsman', 'guard'],
    sideQuest: {
      id: `sq_${meta.number}`,
      title: meta.title,
      objective: `Complete Chapter ${meta.number} along the path of ${meta.arc}`,
      rewardLabel: '+Primeval Stones & Chronicle Record',
      kind: 'props',
      target: 3,
    },
    boss: meta.boss,
    hasRiverFinale: meta.number === 1,
  };
}

export async function loadChapterDetail(chapterNumber: number): Promise<CompiledChapter> {
  const clamped = Math.max(1, Math.min(TOTAL_CHAPTERS, Math.floor(chapterNumber)));
  const hit = chapterDetailCache.get(clamped);
  if (hit) return hit;

  const chunkId = getChunkIdForChapter(clamped);
  try {
    const pack = await fetchPack(chunkId);
    const raw = pack[String(clamped)];
    if (raw) {
      // Ensure Chapter-accurate guKit is strictly enforced even if pack was minimal
      const normalized: CompiledChapter = {
        ...raw,
        guKit: deriveGuKitForChapter(clamped),
      };
      chapterDetailCache.set(clamped, normalized);
      return normalized;
    }
  } catch (err) {
    console.warn(`Unable to fetch chapter pack ${chunkId}:`, err);
  }

  const fb = buildFallbackCompiledChapter(clamped);
  chapterDetailCache.set(clamped, fb);
  return fb;
}

export function getCachedChapterDetail(chapterNumber: number): CompiledChapter | null {
  return chapterDetailCache.get(chapterNumber) ?? null;
}

export function preloadChapterDetail(chapterNumber: number): void {
  if (chapterNumber < 1 || chapterNumber > TOTAL_CHAPTERS) return;
  if (chapterDetailCache.has(chapterNumber)) return;
  void loadChapterDetail(chapterNumber).catch(() => {});
}

export function toChapterMeta(detail: CompiledChapter): ChapterMeta {
  const book = getBookForChapter(detail.n);
  return {
    number: detail.n,
    bookId: detail.bookId,
    bookTitle: detail.bookTitle || `Book ${book.roman} · ${book.title}`,
    arc: detail.arc,
    title: detail.title,
    location: detail.location,
    realm: computeRealmForChapter(detail.n),
    biome: detail.biome,
    archetype: detail.archetype,
    heroForm: detail.heroForm,
    heroSpeaker: detail.heroSpeaker,
    epigraph: detail.epigraph,
    premise: detail.premise,
    boss: detail.boss,
    difficulty: Number((1 + Math.min(2.5, detail.n * 0.0025)).toFixed(3)),
    hasRiverFinale: detail.hasRiverFinale,
    ambushScale: detail.n <= 21 ? 1 : detail.n <= 180 ? 2 : 3,
    isLandmark: getChapterIndexEntry(detail.n).isLandmark,
  };
}

/**
 * Builds cutscenes from 100% verbatim lines extracted from `/tmp/novel.txt`.
 * Filters out stray single-word PDF breaks while preserving the exact novel prose.
 */
function cleanVerbatimLines(
  lines: DialogueLine[],
  fallbackPrefix: string,
  fallbackText: string,
  arcTitle: string
): DialogueLine[] {
  const filtered = lines
    .filter((l) => l.text && l.text.trim().length >= 14)
    .map((l) => ({
      ...l,
      speakerName:
        l.speakerName ||
        (l.speaker === 'fang_yuan' || l.speaker === 'fang_yuan_young'
          ? 'Fang Yuan'
          : l.speaker === 'narrator'
            ? 'Chronicle'
            : undefined),
      speakerTitle: l.speakerTitle || (l.speaker === 'narrator' ? arcTitle : undefined),
    }));
  if (filtered.length > 0) return filtered;
  return [
    {
      id: `${fallbackPrefix}_fallback`,
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: arcTitle,
      text: fallbackText,
      cue: 'gong',
    },
  ];
}

export function buildChapterCutscene(
  chapter: CompiledChapter,
  kind: Extract<CutsceneId, 'chapter_intro' | 'chapter_mid' | 'chapter_boss' | 'chapter_outro'>
): DialogueLine[] {
  const n = chapter.n;
  const prefix = `c${n}_${kind}`;

  if (kind === 'chapter_intro') {
    const header: DialogueLine = {
      id: `${prefix}_title`,
      speaker: 'narrator',
      speakerName: `Chapter ${n}`,
      speakerTitle: `${chapter.arc} · ${chapter.location}`,
      text: `${chapter.title}`,
      cue: 'gong',
    };
    const body = cleanVerbatimLines(
      chapter.introLines,
      prefix,
      chapter.premise || chapter.epigraph,
      chapter.arc
    ).slice(0, 4);
    return [header, ...body];
  }

  if (kind === 'chapter_mid') {
    return cleanVerbatimLines(
      chapter.midLines,
      prefix,
      chapter.epigraph || chapter.premise,
      chapter.arc
    ).slice(0, 3);
  }

  if (kind === 'chapter_boss') {
    return cleanVerbatimLines(
      chapter.bossLines,
      prefix,
      chapter.boss.phase2Quote || chapter.epigraph,
      chapter.boss.name
    ).slice(0, 3);
  }

  return cleanVerbatimLines(
    chapter.outroLines,
    prefix,
    chapter.epigraph || `End of Chapter ${n}: ${chapter.title}`,
    chapter.arc
  ).slice(0, 3);
}

export function searchChapterIndex(
  query: string,
  bookId: number | 'all',
  landmarksOnly: boolean
): ChapterIndexEntry[] {
  const q = query.trim().toLowerCase();
  const numQuery = /^\d+$/.test(q) ? parseInt(q, 10) : null;
  const results: ChapterIndexEntry[] = [];

  for (let i = 0; i < CHAPTER_INDEX.length; i++) {
    const item = CHAPTER_INDEX[i];
    if (bookId !== 'all' && item.bookId !== bookId) continue;
    if (landmarksOnly && !item.isLandmark) continue;
    if (q) {
      if (numQuery !== null) {
        if (item.n !== numQuery && !String(item.n).includes(q)) continue;
      } else {
        const hay = `${item.title} ${item.arc} ${item.bossName}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
    }
    results.push(item);
  }
  return results;
}

// =====================================================================
// AUTHENTIC NOVEL QUOTE ARCHIVE (VERBATIM EXCERPTS FROM THE TEXT)
// =====================================================================

export interface QuoteItem {
  speaker: SpeakerId;
  text: string;
  tag: 'quote' | 'battle' | 'story';
}

export const COMBAT_START_QUOTES: QuoteItem[] = [
  {
    speaker: 'fang_yuan',
    text: '“I failed in the end.” Fang Yuan sighed in his heart emotionally, yet there were no regrets.',
    tag: 'quote',
  },
  {
    speaker: 'narrator',
    text: 'To be a demon is to be merciless and cruel, a murderer and destroyer.',
    tag: 'story',
  },
  {
    speaker: 'fang_yuan_young',
    text: '“Revenge is not my intention, the Demonic path does not compromise.”',
    tag: 'quote',
  },
];

export const COMBO_QUOTES: QuoteItem[] = [
  {
    speaker: 'fang_yuan_young',
    text: '“With 500 years of memories, if I cannot even pass this little Gu Yue clan, then I might as well smash my head into a rock and die.”',
    tag: 'quote',
  },
  {
    speaker: 'narrator',
    text: 'History is written by the victorious.',
    tag: 'quote',
  },
];

export const GUARD_BREAK_QUOTES: QuoteItem[] = [
  {
    speaker: 'fang_yuan_young',
    text: '“In this world, everyone is a protagonist, and everyone is also a side character.”',
    tag: 'quote',
  },
];

export const TEMPEST_QUOTES: QuoteItem[] = [
  {
    speaker: 'fang_yuan',
    text: '“If the Spring Autumn Cicada that I have just cultivated is effective, I shall still be a demon in my next life!”',
    tag: 'battle',
  },
];

export const SHRINE_QUOTES: QuoteItem[] = [
  {
    speaker: 'fang_yuan_young',
    text: '“Man is the spirit of all living beings, Gu are the essence of heaven and earth.”',
    tag: 'quote',
  },
  {
    speaker: 'narrator',
    text: 'Primeval stones are the common currency of Gu Masters, but also a catalyst for cultivation.',
    tag: 'story',
  },
];

export const PICKUP_LORE_QUOTES: QuoteItem[] = [
  {
    speaker: 'fang_yuan_young',
    text: '“So what if it is only C grade? Only weaklings rely on talent alone.”',
    tag: 'quote',
  },
];

export const LOW_HP_QUOTES: QuoteItem[] = [
  {
    speaker: 'fang_yuan',
    text: '“I had once screamed, gradually, I lost my voice. I had once cried, gradually, I lost my tears.”',
    tag: 'quote',
  },
];

export const MID_EXPLORE_QUOTES: QuoteItem[] = [
  {
    speaker: 'fang_yuan',
    text: '“The sun sets above the blue mountain, the autumn moon with the wind of spring. The morning is fine like hair and night is like snow, whether you succeed or fail when you look back there’s nothing left.”',
    tag: 'quote',
  },
  {
    speaker: 'fang_yuan_young',
    text: '“In my previous life, I had only C grade talent, yet I still reached Rank 6 and became a Great Demon!”',
    tag: 'quote',
  },
  {
    speaker: 'fang_yuan_young',
    text: '“Humans are clever enough to deceive heaven, yet they cannot deceive their own hearts.”',
    tag: 'quote',
  },
  {
    speaker: 'fang_yuan',
    text: '“There is only one thing I pursue, and that is eternal life!”',
    tag: 'quote',
  },
];

export const CHAPTER_WISDOM_ARCHIVE: string[] = [
  '“The sun sets above the blue mountain, the autumn moon with the wind of spring. The morning is fine like hair and night is like snow, whether you succeed or fail when you look back there’s nothing left.”',
  '“If the Spring Autumn Cicada that I have just cultivated is effective, I shall still be a demon in my next life!”',
  '“But even if its gone, I can still refine another. I have done it in my previous life, why can’t I do it in this life?”',
  '“Revenge is not my intention, the Demonic path does not compromise.”',
  '“Humans are above all creatures, Gu are the essence of heaven and earth.”',
  '“I had once screamed, gradually, I lost my voice. I had once cried, gradually, I lost my tears. All that remains is an expressionless face, a heart as cold as ice.”',
  '“He was still Fang Yuan, and he had never changed.”',
];

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
