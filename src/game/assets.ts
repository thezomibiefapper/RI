import portraitFangYuan from '../assets/portrait-fang-yuan.jpg';
import portraitElderZhao from '../assets/portrait-elder-zhao.jpg';
import portraitEnvoy from '../assets/portrait-envoy.jpg';
import portraitFangYuanYoung from '../assets/portrait-fang-yuan-young.jpg';
import portraitCicada from '../assets/portrait-cicada.jpg';
import type { HeroForm, SpeakerId } from './types';

export interface SpeakerMeta {
  id: SpeakerId;
  name: string;
  title: string;
  portrait: string;
  accent: string;
  border: string;
  glow: string;
  badgeBg: string;
  voicePitch: number;
  voiceRate: number;
  voicePrefer: 'deep' | 'stern' | 'sharp' | 'youth' | 'narrator';
}

export const ASSETS = {
  portraitFangYuan,
  portraitElderZhao,
  portraitEnvoy,
  portraitFangYuanYoung,
  portraitCicada,
};

export function getHeroPortrait(chapterNumber: number, form?: HeroForm): string {
  if (form === 'youth_gu_yue') return portraitFangYuanYoung;
  if (chapterNumber >= 2 && chapterNumber <= 199) return portraitFangYuanYoung;
  return portraitFangYuan;
}

export const SPEAKER_META: Record<SpeakerId, SpeakerMeta> = {
  fang_yuan: {
    id: 'fang_yuan',
    name: 'Fang Yuan',
    title: 'Demonic Cultivator · Five Hundred Years',
    portrait: portraitFangYuan,
    accent: '#ef4444',
    border: 'rgba(220, 58, 66, 0.78)',
    glow: 'rgba(205, 34, 46, 0.45)',
    badgeBg: 'rgba(130, 18, 28, 0.55)',
    voicePitch: 0.78,
    voiceRate: 0.9,
    voicePrefer: 'deep',
  },
  elder_zhao: {
    id: 'elder_zhao',
    name: 'Clan Elder',
    title: 'Clan Authority & Elder',
    portrait: portraitElderZhao,
    accent: '#f2c15a',
    border: 'rgba(242, 193, 90, 0.8)',
    glow: 'rgba(232, 174, 62, 0.42)',
    badgeBg: 'rgba(132, 92, 18, 0.55)',
    voicePitch: 0.68,
    voiceRate: 0.92,
    voicePrefer: 'stern',
  },
  envoy: {
    id: 'envoy',
    name: 'Challenger',
    title: 'Righteous Path / Rival',
    portrait: portraitEnvoy,
    accent: '#38bdf8',
    border: 'rgba(84, 196, 190, 0.78)',
    glow: 'rgba(56, 178, 172, 0.38)',
    badgeBg: 'rgba(18, 86, 88, 0.55)',
    voicePitch: 1.06,
    voiceRate: 1.0,
    voicePrefer: 'sharp',
  },
  rival_npc: {
    id: 'rival_npc',
    name: 'Gu World Witness',
    title: 'Village & Sect Peer',
    portrait: portraitEnvoy,
    accent: '#60a5fa',
    border: 'rgba(96, 165, 250, 0.78)',
    glow: 'rgba(59, 130, 246, 0.38)',
    badgeBg: 'rgba(24, 58, 118, 0.55)',
    voicePitch: 1.02,
    voiceRate: 0.98,
    voicePrefer: 'sharp',
  },
  ally_npc: {
    id: 'ally_npc',
    name: 'Witness / Informant',
    title: 'Gu World Contact',
    portrait: portraitElderZhao,
    accent: '#fbbf24',
    border: 'rgba(251, 191, 36, 0.78)',
    glow: 'rgba(245, 158, 11, 0.38)',
    badgeBg: 'rgba(92, 62, 18, 0.55)',
    voicePitch: 0.94,
    voiceRate: 0.96,
    voicePrefer: 'stern',
  },
  fang_yuan_young: {
    id: 'fang_yuan_young',
    name: 'Fang Yuan',
    title: 'Age Fifteen · Gu Yue Village',
    portrait: portraitFangYuanYoung,
    accent: '#34d399',
    border: 'rgba(72, 199, 152, 0.78)',
    glow: 'rgba(52, 211, 153, 0.38)',
    badgeBg: 'rgba(16, 78, 62, 0.55)',
    voicePitch: 0.92,
    voiceRate: 0.91,
    voicePrefer: 'youth',
  },
  cicada: {
    id: 'cicada',
    name: 'Spring Autumn Cicada',
    title: 'Rank VI Vital Gu · River of Time',
    portrait: portraitCicada,
    accent: '#a7f3d0',
    border: 'rgba(110, 231, 183, 0.85)',
    glow: 'rgba(16, 185, 129, 0.5)',
    badgeBg: 'rgba(15, 74, 58, 0.6)',
    voicePitch: 0.88,
    voiceRate: 0.94,
    voicePrefer: 'narrator',
  },
  narrator: {
    id: 'narrator',
    name: 'Chronicle',
    title: 'Reverend Insanity · Verbatim Text',
    portrait: portraitCicada,
    accent: '#e8c47a',
    border: 'rgba(218, 178, 102, 0.65)',
    glow: 'rgba(218, 178, 102, 0.25)',
    badgeBg: 'rgba(66, 48, 22, 0.55)',
    voicePitch: 0.84,
    voiceRate: 0.95,
    voicePrefer: 'narrator',
  },
};
