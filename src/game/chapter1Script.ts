import type { ChapterBeat, CutsceneId, DialogueLine, SpeakerId } from './types';

/**
 * Chapter 1 Script — 100% Verbatim Text from Reverend Insanity Chapter 1:
 * "The heart of a demon never has regret even in death"
 */
export const CHAPTER_BEATS: ChapterBeat[] = [
  { id: 'encircled', label: 'Encircled at Dusk', short: 'I. Dusk' },
  { id: 'ridge', label: 'Bloodied Deep-Green Robes', short: 'II. Ridge' },
  { id: 'vanguard', label: 'Factions of Justice', short: 'III. Gate' },
  { id: 'bridge', label: 'Five Hundred Years', short: 'IV. Bridge' },
  { id: 'summit', label: 'Crimson Sunset Summit', short: 'V. Summit' },
  { id: 'cicada', label: 'Spring Autumn Cicada', short: 'VI. Cicada' },
  { id: 'river', label: 'The River of Time', short: 'VII. River' },
  { id: 'awakening', label: 'Qing Mao Spring Rain', short: 'VIII. Dawn' },
];

export const CUTSCENES: Partial<Record<CutsceneId, DialogueLine[]>> = {
  intro_standoff: [
    {
      id: 'intro_1',
      speaker: 'envoy',
      speakerName: 'Righteous Coalition Envoy',
      speakerTitle: 'Vanguard of the Righteous Sects',
      introNote: 'Character Introduced',
      text: '“Fang Yuan, quietly hand over the Spring Autumn Cicada and I’ll give you a quick death!”',
      cue: 'gong',
    },
    {
      id: 'intro_2',
      speaker: 'elder_zhao',
      speakerName: 'Elder Zhao',
      speakerTitle: 'Senior Righteous Coalition Elder',
      introNote: 'Character Introduced',
      text: '“Old bastard Fang, stop attempting to resist anymore, today all of the major factions of justice have combined together just to destroy your devil lair. This place is already covered in inescapable nets, this time you will definitely be decapitated!”',
      cue: 'thunder',
    },
    {
      id: 'intro_3',
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: 'Chapter 1 · Encircled at Dusk',
      text: 'Fang Yuan was in deep green robes that had been torn to shreds. His hair was disheveled and his entire body was covered in blood. The bloody robes waved lightly in the mountain breeze like a war flag.',
      cue: 'wind',
    },
    {
      id: 'intro_4',
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: 'Chapter 1 · Encircled at Dusk',
      text: 'Enemies surrounded him all around; there was already no way out. Fang Yuan understood his situation clearly, but even in the face of death his expression did not change, it was calm.',
      cue: 'cicada',
    },
    {
      id: 'intro_5',
      speaker: 'fang_yuan',
      speakerName: 'Fang Yuan',
      speakerTitle: 'Blood-Wing Demon · 500 Years',
      introNote: 'Protagonist',
      text: '“The sun sets above the blue mountain, the autumn moon with the wind of spring. The morning is fine like hair and night is like snow, whether you succeed or fail when you look back there’s nothing left.”',
      cue: 'wind',
    },
    {
      id: 'intro_6',
      speaker: 'fang_yuan',
      speakerName: 'Fang Yuan',
      speakerTitle: 'Blood-Wing Demon · 500 Years',
      text: '“I failed in the end.” Fang Yuan sighed in his heart emotionally, yet there were no regrets.',
      cue: 'blade',
    },
  ],

  mid_vanguard: [
    {
      id: 'mid_1',
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: 'Factions of Justice',
      text: 'The major factions of justice that had surrounded him were not just the experienced elders, but also young and talented heroes. Some were roaring, some were sneering; some holding onto their wounds while looking on fearfully.',
      cue: 'blade',
    },
    {
      id: 'mid_2',
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: 'Factions of Justice',
      text: 'For 6 hours this tense moment went on until the evening came, the sun casting its rays upon the side of the mountain. In that moment, it was as if the place was on fire.',
      cue: 'wind',
    },
    {
      id: 'mid_3',
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: 'Factions of Justice',
      text: 'Fang Yuan, who had been silent as a sculpture the entire time, slowly turned his body. The group of warriors was suddenly alerted and they all took a big step backwards.',
      cue: 'thunder',
    },
    {
      id: 'mid_4',
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: 'Demonic Heart',
      text: 'To be a demon is to be merciless and cruel, a murderer and destroyer. There is no place in heaven or earth for such a thing – turning into an enemy to the world, still having to face the consequences.',
      cue: 'gong',
    },
  ],

  boss_summit: [
    {
      id: 'boss_1',
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: 'Crimson Sunset Summit',
      text: 'By now the gray mountain rock beneath Fang Yuan’s feet had long been stained a deep red. Due to losing too much blood, his face had become deathly pale; in the afterglow of the sunset, it suddenly had a brilliant luster upon it.',
      cue: 'gong',
    },
    {
      id: 'boss_2',
      speaker: 'envoy',
      speakerName: 'Righteous Coalition Envoy',
      speakerTitle: 'Vanguard of the Righteous Sects',
      text: '“Fang Yuan you damn demon, just because you wanted to cultivate the Spring Autumn Cicada, you’ve gone and killed thousands of people. You’ve committed too many unforgivable, heinous sins!”',
      cue: 'thunder',
    },
    {
      id: 'boss_3',
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: 'Five Hundred Years',
      text: 'He was originally a Chinese scholar on Earth who chanced upon this world. He endured a hard life for 300 years and went through another 200 years; about over 500 years of his life flew by in the blink of an eye.',
      cue: 'wind',
    },
    {
      id: 'boss_4',
      speaker: 'fang_yuan',
      speakerName: 'Fang Yuan',
      speakerTitle: 'Blood-Wing Demon · 500 Years',
      text: '“If the Spring Autumn Cicada that I have just cultivated is effective, I shall still be a demon in my next life!” With this thought, Fang Yuan couldn’t help but let out a big laugh.',
      cue: 'blade',
    },
  ],

  climax_cicada: [
    {
      id: 'cli_1',
      speaker: 'envoy',
      speakerName: 'Righteous Coalition Envoy',
      speakerTitle: 'Vanguard of the Righteous Sects',
      text: '“Wicked demon, what are you laughing about?” “Be careful everyone, the demon is going to attack before his final moments!”',
      cue: 'thunder',
    },
    {
      id: 'cli_2',
      speaker: 'elder_zhao',
      speakerName: 'Elder Zhao',
      speakerTitle: 'Senior Righteous Coalition Elder',
      text: '“Hurry up and surrender the Spring Autumn Cicada!!”',
      cue: 'gong',
    },
    {
      id: 'cli_3',
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: 'Detonation',
      text: 'The group of warlords surged forward; at this moment, with a loud bang, Fang Yuan was engulfed in a blinding surge of energy.',
      cue: 'wind',
      interactivePrompt: 'IGNITE SPRING AUTUMN CICADA',
    },
    {
      id: 'cli_4',
      speaker: 'cicada',
      speakerName: 'Spring Autumn Cicada',
      speakerTitle: 'Rank VII Mystical Gu · Vital Gu',
      text: 'The use of the Spring Autumn Cicada is to reverse time. In the Ten Big Mystical Gu rankings, the Spring Autumn Cicada managed to be ranked seven, naturally it was no mere creature. In short, it is the ability to be reborn.',
      cue: 'shatter',
    },
  ],

  epilogue_awakening: [
    {
      id: 'epi_1',
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: 'Qing Mao Mountain · Spring Rain',
      text: 'The spring rain quietly rained down on Qing Mao Mountain. It was already late in the night, a slight breeze blowing with the light rain. Situated on the mountain was Gu Yue Village.',
      cue: 'rain',
    },
    {
      id: 'epi_2',
      speaker: 'narrator',
      speakerName: 'Chronicle',
      speakerTitle: 'Qing Mao Mountain · Spring Rain',
      text: 'A pair of clear eyes quietly looked at the same lights sparkling in the night, full of complex feelings inside.',
      cue: 'none',
    },
    {
      id: 'epi_3',
      speaker: 'fang_yuan_young',
      speakerName: 'Fang Yuan',
      speakerTitle: 'Reborn · Age Fifteen in Gu Yue Village',
      text: '“Gu Yue Village, this is 500 years ago?! Looks like the Spring Autumn Cicada really worked…” Fang Yuan quietly gazed, standing by the window, letting the rain from the wind hit his body.',
      cue: 'rain',
    },
    {
      id: 'epi_4',
      speaker: 'fang_yuan_young',
      speakerName: 'Fang Yuan',
      speakerTitle: 'Reborn · Age Fifteen in Gu Yue Village',
      text: '“With the use of the Spring Autumn Cicada I have been reborn, going back to the time of 500 years ago!” Fang Yuan stretched out his hand, his sight fixated on his own young and soft, pale palms, then slowly clenched them.',
      cue: 'cicada',
    },
    {
      id: 'epi_5',
      speaker: 'fang_yuan_young',
      speakerName: 'Fang Yuan',
      speakerTitle: 'Reborn · Age Fifteen in Gu Yue Village',
      text: 'He sighed, “500 years of experience, it really feels like a dream.” But he knew it clearly: This was definitely not a dream.',
      cue: 'gong',
    },
  ],
};

export interface BarkDef {
  speaker: SpeakerId;
  speakerName: string;
  speakerTitle: string;
  text: string;
}

export const BARKS: Record<string, BarkDef> = {
  ridge_start: {
    speaker: 'narrator',
    speakerName: 'Chronicle',
    speakerTitle: 'Chapter 1 · Encircled at Dusk',
    text: 'Fresh blood flowed from the numerous wounds on the body. Enemies surrounded him all around; there was already no way out.',
  },
  first_blade: {
    speaker: 'narrator',
    speakerName: 'Chronicle',
    speakerTitle: 'Chapter 1 · Encircled at Dusk',
    text: 'They did not move; everyone was wary of Fang Yuan’s final attack.',
  },
  pagoda_eaves: {
    speaker: 'fang_yuan',
    speakerName: 'Fang Yuan',
    speakerTitle: 'Blood-Wing Demon · 500 Years',
    text: '“The sun sets above the blue mountain, the autumn moon with the wind of spring.”',
  },
  glide_hint: {
    speaker: 'narrator',
    speakerName: 'Chronicle',
    speakerTitle: 'Bloodied Deep-Green Robes',
    text: 'The bloody deep green robes waved lightly in the mountain breeze like a war flag.',
  },
  courtyard_entry: {
    speaker: 'envoy',
    speakerName: 'Righteous Coalition Envoy',
    speakerTitle: 'Vanguard of the Righteous Sects',
    text: '“Be careful everyone, the demon is going to attack before his final moments!”',
  },
  gate_clear: {
    speaker: 'narrator',
    speakerName: 'Chronicle',
    speakerTitle: 'Shattered Bridge',
    text: 'By now the gray mountain rock beneath Fang Yuan’s feet had long been stained a deep red.',
  },
  bridge_cross: {
    speaker: 'narrator',
    speakerName: 'Chronicle',
    speakerTitle: 'Five Hundred Years',
    text: 'This end result was something he had foreseen. When he made his decision in the beginning, he had prepared himself for this.',
  },
  updraft_cache: {
    speaker: 'narrator',
    speakerName: 'Chronicle',
    speakerTitle: 'Memories of Earth & Gu World',
    text: 'So many memories that were buried deep inside the heart began to relive themselves, sprouting into life before his eyes.',
  },
  pre_summit_clear: {
    speaker: 'fang_yuan',
    speakerName: 'Fang Yuan',
    speakerTitle: 'Blood-Wing Demon · 500 Years',
    text: '“I failed in the end.” Fang Yuan sighed in his heart emotionally, yet there were no regrets.',
  },
  summit_steps: {
    speaker: 'elder_zhao',
    speakerName: 'Elder Zhao',
    speakerTitle: 'Senior Righteous Coalition Elder',
    text: '“Old bastard Fang, stop attempting to resist anymore! This time you will definitely be decapitated!”',
  },
  boss_phase2: {
    speaker: 'envoy',
    speakerName: 'Righteous Coalition Envoy',
    speakerTitle: 'Vanguard of the Righteous Sects',
    text: '“Hurry up and surrender the Spring Autumn Cicada!!”',
  },
  river_start: {
    speaker: 'cicada',
    speakerName: 'Spring Autumn Cicada',
    speakerTitle: 'Rank VII Mystical Gu',
    text: 'The use of the Spring Autumn Cicada is to reverse time. Steer through the River of Time back to 500 years ago!',
  },
  river_gate_1: {
    speaker: 'narrator',
    speakerName: 'Chronicle',
    speakerTitle: '500 Years Reversed',
    text: 'He endured a hard life for 300 years and went through another 200 years; about over 500 years of his life flew by.',
  },
  river_gate_2: {
    speaker: 'fang_yuan',
    speakerName: 'Fang Yuan',
    speakerTitle: 'Blood-Wing Demon · 500 Years',
    text: '“If the Spring Autumn Cicada that I have just cultivated is effective, I shall still be a demon in my next life!”',
  },
  river_gate_3: {
    speaker: 'narrator',
    speakerName: 'Chronicle',
    speakerTitle: 'Qing Mao Mountain',
    text: 'The spring rain quietly rained down on Qing Mao Mountain. From the side down to the foot, dozens of tiny lights shone.',
  },
  river_gate_4: {
    speaker: 'fang_yuan_young',
    speakerName: 'Fang Yuan',
    speakerTitle: 'Reborn · Age Fifteen',
    text: '“Gu Yue Village, this is 500 years ago?! Looks like the Spring Autumn Cicada really worked…”',
  },
  river_gate_5: {
    speaker: 'fang_yuan_young',
    speakerName: 'Fang Yuan',
    speakerTitle: 'Reborn · Age Fifteen',
    text: '“With the use of the Spring Autumn Cicada I have been reborn, going back to the time of 500 years ago!”',
  },
};
