import type { AudioCue, MusicThemeId } from './types';

export type AmbienceMood = 'silent' | 'mountain' | 'boss' | 'river' | 'rain';

interface ThemeScore {
  bpmMs: number;
  guzheng: number[];
  erhu: number[];
  xiao: number[];
  bass: number[];
  drumPattern: number[]; // 1 = light taiko, 2 = deep boom, 3 = woodblock/clapper
  ambienceLevel: number;
}

// D minor / Dorian / Pentatonic / Yo-scale dark xianxia motifs
const THEMES: Record<MusicThemeId, ThemeScore> = {
  crimson_siege: {
    bpmMs: 175,
    guzheng: [146.83, 0, 220, 174.61, 0, 293.66, 220, 0, 233.08, 220, 174.61, 0, 146.83, 0, 130.81, 146.83],
    erhu: [293.66, 0, 0, 0, 349.23, 0, 0, 0, 440, 0, 0, 0, 349.23, 0, 261.63, 0],
    xiao: [0, 0, 0, 0, 0, 0, 587.33, 0, 0, 0, 0, 0, 0, 0, 523.25, 0],
    bass: [73.42, 0, 0, 0, 87.31, 0, 0, 0, 110, 0, 0, 0, 65.41, 0, 73.42, 0],
    drumPattern: [2, 0, 3, 0, 1, 0, 3, 1, 2, 0, 3, 0, 2, 1, 3, 1],
    ambienceLevel: 0.28,
  },
  qing_mao_rain: {
    bpmMs: 210,
    guzheng: [293.66, 0, 440, 0, 349.23, 0, 523.25, 0, 440, 0, 349.23, 0, 293.66, 0, 220, 0],
    erhu: [0, 0, 0, 0, 587.33, 0, 0, 0, 523.25, 0, 0, 0, 440, 0, 0, 0],
    xiao: [587.33, 0, 0, 0, 0, 0, 698.46, 0, 0, 0, 587.33, 0, 0, 0, 440, 0],
    bass: [146.83, 0, 0, 0, 0, 0, 0, 0, 110, 0, 0, 0, 0, 0, 0, 0],
    drumPattern: [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0],
    ambienceLevel: 0.25,
  },
  hidden_cavern: {
    bpmMs: 225,
    guzheng: [196, 0, 0, 293.66, 0, 233.08, 0, 0, 349.23, 0, 293.66, 0, 196, 0, 146.83, 0],
    erhu: [392, 0, 0, 0, 0, 0, 466.16, 0, 0, 0, 0, 0, 293.66, 0, 0, 0],
    xiao: [0, 0, 587.33, 0, 0, 0, 0, 0, 523.25, 0, 0, 0, 0, 0, 392, 0],
    bass: [98, 0, 0, 0, 0, 0, 0, 0, 116.54, 0, 0, 0, 73.42, 0, 0, 0],
    drumPattern: [2, 0, 0, 0, 0, 0, 3, 0, 1, 0, 0, 0, 0, 0, 3, 0],
    ambienceLevel: 0.24,
  },
  caravan_bustle: {
    bpmMs: 185,
    guzheng: [220, 293.66, 329.63, 293.66, 440, 0, 392, 329.63, 293.66, 220, 293.66, 329.63, 440, 392, 329.63, 293.66],
    erhu: [0, 0, 0, 0, 440, 0, 0, 0, 587.33, 0, 0, 0, 440, 0, 0, 0],
    xiao: [0, 0, 659.25, 0, 0, 0, 587.33, 0, 0, 0, 659.25, 0, 0, 0, 523.25, 0],
    bass: [110, 0, 0, 0, 146.83, 0, 0, 0, 110, 0, 0, 0, 98, 0, 110, 0],
    drumPattern: [1, 0, 3, 0, 1, 0, 3, 3, 2, 0, 3, 0, 1, 3, 3, 0],
    ambienceLevel: 0.24,
  },
  academy_duel: {
    bpmMs: 165,
    guzheng: [293.66, 293.66, 440, 349.23, 523.25, 440, 392, 349.23, 293.66, 440, 587.33, 440, 523.25, 440, 349.23, 329.63],
    erhu: [440, 0, 0, 0, 587.33, 0, 0, 0, 523.25, 0, 0, 0, 440, 0, 392, 0],
    xiao: [0, 0, 0, 0, 0, 0, 880, 0, 0, 0, 0, 0, 0, 0, 783.99, 0],
    bass: [146.83, 0, 146.83, 0, 174.61, 0, 110, 0, 146.83, 0, 174.61, 0, 130.81, 0, 146.83, 0],
    drumPattern: [2, 3, 1, 3, 2, 0, 3, 1, 2, 3, 1, 3, 2, 1, 3, 3],
    ambienceLevel: 0.26,
  },
  beast_tide: {
    bpmMs: 155,
    guzheng: [146.83, 0, 220, 146.83, 261.63, 220, 174.61, 146.83, 146.83, 0, 233.08, 220, 196, 174.61, 164.81, 146.83],
    erhu: [293.66, 0, 0, 0, 349.23, 0, 329.63, 0, 293.66, 0, 0, 0, 261.63, 0, 220, 0],
    xiao: [0, 0, 0, 0, 587.33, 0, 0, 0, 0, 0, 0, 0, 523.25, 0, 0, 0],
    bass: [73.42, 73.42, 0, 73.42, 87.31, 0, 82.41, 0, 73.42, 73.42, 0, 87.31, 65.41, 0, 73.42, 0],
    drumPattern: [2, 1, 3, 1, 2, 1, 3, 2, 2, 1, 3, 1, 2, 2, 3, 1],
    ambienceLevel: 0.29,
  },
  reverse_flow: {
    bpmMs: 190,
    guzheng: [196, 293.66, 392, 0, 440, 392, 293.66, 0, 261.63, 329.63, 392, 0, 523.25, 440, 392, 293.66],
    erhu: [587.33, 0, 0, 0, 659.25, 0, 0, 0, 523.25, 0, 0, 0, 440, 0, 0, 0],
    xiao: [0, 0, 783.99, 0, 0, 0, 0, 0, 659.25, 0, 0, 0, 587.33, 0, 0, 0],
    bass: [98, 0, 0, 0, 110, 0, 0, 0, 130.81, 0, 0, 0, 98, 0, 0, 0],
    drumPattern: [2, 0, 0, 1, 3, 0, 1, 0, 2, 0, 0, 1, 3, 0, 2, 0],
    ambienceLevel: 0.27,
  },
  river_time: {
    bpmMs: 185,
    guzheng: [293.66, 349.23, 440, 523.25, 587.33, 440, 659.25, 523.25, 440, 523.25, 587.33, 659.25, 880, 659.25, 587.33, 440],
    erhu: [293.66, 0, 0, 0, 440, 0, 0, 0, 587.33, 0, 0, 0, 523.25, 0, 0, 0],
    xiao: [880, 0, 0, 0, 0, 0, 1046.5, 0, 0, 0, 880, 0, 0, 0, 783.99, 0],
    bass: [146.83, 0, 0, 0, 174.61, 0, 0, 0, 196, 0, 0, 0, 146.83, 0, 0, 0],
    drumPattern: [1, 0, 0, 0, 3, 0, 0, 0, 1, 0, 0, 0, 3, 0, 0, 0],
    ambienceLevel: 0.29,
  },
};

/**
 * Polyphonic multi-instrument procedural Web Audio synthesizer for combat foley
 * and authentic dark-xianxia scores (Guzheng/Pipa plucks, bowed Erhu with vibrato,
 * airy Xiao flute, Taiko/war drums, woodblock clappers, bronze gongs, and wind/rain).
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private ducked = false;
  private mood: AmbienceMood = 'silent';
  private theme: MusicThemeId = 'crimson_siege';
  private musicTimer: number | null = null;
  private stepIndex = 0;

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.04);
    }
  }

  setVoiceDuck(ducked: boolean) {
    this.ducked = ducked;
    this.updateAmbienceGain();
  }

  setTheme(theme: MusicThemeId) {
    if (this.theme === theme) return;
    this.theme = theme;
    this.stepIndex = 0;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
      this.startMusicLoop();
    }
    this.updateAmbienceGain();
  }

  private updateAmbienceGain() {
    if (!this.ambGain || !this.ctx) return;
    const themeBase = THEMES[this.theme]?.ambienceLevel ?? 0.25;
    const base =
      this.mood === 'silent'
        ? 0
        : this.mood === 'boss'
          ? Math.max(themeBase, 0.3)
          : this.mood === 'river'
            ? 0.3
            : this.mood === 'rain'
              ? 0.32
              : themeBase;
    const target = this.ducked ? base * 0.38 : base;
    this.ambGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.18);
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.72;
      this.sfxGain.connect(this.masterGain);

      this.ambGain = this.ctx.createGain();
      this.ambGain.gain.value = 0;
      this.ambGain.connect(this.masterGain);

      // Gentle courtyard/mountain slap-echo delay for Guzheng & Xiao spaciousness
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.29;
      this.delayGain = this.ctx.createGain();
      this.delayGain.gain.value = 0.26;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1850;
      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayGain);
      this.delayGain.connect(this.ambGain);
      this.delayGain.connect(this.delayNode); // subtle feedback

      this.createNoiseBuffer();
      this.setupWindNode();
      this.startMusicLoop();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.applyMoodNodes();
  }

  private createNoiseBuffer() {
    if (!this.ctx) return;
    const length = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.08 * white) / 1.08;
      lastOut = data[i];
      data[i] *= 2.4;
    }
    this.noiseBuffer = buffer;
  }

  private setupWindNode() {
    if (!this.ctx || !this.noiseBuffer || !this.ambGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.14;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambGain);
    src.start();

    this.windFilter = filter;
    this.windGain = gain;
  }

  setMood(mood: AmbienceMood) {
    if (this.mood === mood) return;
    this.mood = mood;
    this.applyMoodNodes();
  }

  private applyMoodNodes() {
    if (!this.ctx || !this.windFilter || !this.windGain) return;
    const t = this.ctx.currentTime;
    if (this.mood === 'rain') {
      this.windFilter.type = 'highpass';
      this.windFilter.frequency.setTargetAtTime(1150, t, 0.35);
      this.windGain.gain.setTargetAtTime(0.22, t, 0.35);
    } else if (this.mood === 'river') {
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.setTargetAtTime(680, t, 0.35);
      this.windFilter.Q.setTargetAtTime(2.4, t, 0.35);
      this.windGain.gain.setTargetAtTime(0.18, t, 0.35);
    } else if (this.mood === 'boss') {
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.setTargetAtTime(280, t, 0.3);
      this.windFilter.Q.setTargetAtTime(1.1, t, 0.3);
      this.windGain.gain.setTargetAtTime(0.2, t, 0.3);
    } else {
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.setTargetAtTime(360, t, 0.35);
      this.windFilter.Q.setTargetAtTime(1.6, t, 0.35);
      this.windGain.gain.setTargetAtTime(0.15, t, 0.35);
    }
    this.updateAmbienceGain();
  }

  private startMusicLoop() {
    if (this.musicTimer !== null) return;
    const score = THEMES[this.theme] ?? THEMES.crimson_siege;

    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.ambGain || this.muted || this.mood === 'silent' || this.ctx.state !== 'running') return;
      const activeScore = THEMES[this.theme] ?? THEMES.crimson_siege;
      const step = this.stepIndex++ % 16;

      // 1. Guzheng / Pipa plucked melody
      const gz = activeScore.guzheng[step];
      if (gz > 0) {
        this.playGuzheng(gz, 0.14, 1.35);
      }

      // 2. Bowed Erhu expressive line (triggered on sustained notes)
      const eh = activeScore.erhu[step];
      if (eh > 0) {
        this.playErhu(eh, 0.085, 0.72);
      }

      // 3. Airy Xiao bamboo flute accent
      const xiao = activeScore.xiao[step];
      if (xiao > 0) {
        this.playXiao(xiao, 0.075, 0.95);
      }

      // 4. Deep plucked bass root
      const bs = activeScore.bass[step];
      if (bs > 0) {
        this.playGuzheng(bs, 0.16, 1.75);
      }

      // 5. Taiko War Drum / Woodblock percussion
      const dr = activeScore.drumPattern[step];
      if (dr === 2) {
        this.playDrum(54, 0.28, 0.42, this.ambGain);
      } else if (dr === 1) {
        this.playDrum(82, 0.18, 0.24, this.ambGain);
      } else if (dr === 3) {
        this.playWoodblock(740 + (step % 3) * 85, 0.09);
      }

      // Subtle bronze chime every 2 bars in boss/river mood
      if ((this.mood === 'boss' || this.mood === 'river') && step === 0 && (this.stepIndex % 32 === 1)) {
        this.playGuzheng(587.33, 0.09, 2.2);
      }
    }, score.bpmMs);
  }

  private playGuzheng(freq: number, vol: number, dur: number) {
    if (!this.ctx || !this.ambGain) return;
    const t = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, t);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq * 2, t);
    osc2.detune.setValueAtTime(4, t);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(5500, freq * 6.5), t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.15), t + dur * 0.85);
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const g2 = this.ctx.createGain();
    g2.gain.value = 0.28;

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambGain);
    if (this.delayNode) gain.connect(this.delayNode);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + dur + 0.04);
    osc2.stop(t + dur + 0.04);
  }

  private playErhu(freq: number, vol: number, dur: number) {
    if (!this.ctx || !this.ambGain) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq * 0.96, t);
    osc.frequency.linearRampToValueAtTime(freq, t + 0.11);

    // Expressive wrist vibrato
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 5.4;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = freq * 0.014;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 2.1, t);
    filter.Q.value = 1.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.16);
    gain.gain.linearRampToValueAtTime(vol * 0.85, t + dur * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambGain);
    if (this.delayNode) gain.connect(this.delayNode);

    osc.start(t);
    lfo.start(t);
    osc.stop(t + dur + 0.05);
    lfo.stop(t + dur + 0.05);
  }

  private playXiao(freq: number, vol: number, dur: number) {
    if (!this.ctx || !this.ambGain) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 4.6;
    const lfoG = this.ctx.createGain();
    lfoG.gain.value = 4;
    lfo.connect(lfoG);
    lfoG.connect(osc.frequency);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(gain);
    gain.connect(this.ambGain);
    if (this.delayNode) gain.connect(this.delayNode);

    osc.start(t);
    lfo.start(t);
    osc.stop(t + dur + 0.04);
    lfo.stop(t + dur + 0.04);
  }

  private playWoodblock(freq: number, vol: number) {
    if (!this.ctx || !this.ambGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.055);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    osc.connect(gain);
    gain.connect(this.ambGain);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  private playDrum(freq: number, vol: number, dur: number, dest: AudioNode) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.85, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.55, t + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  private playNoiseBurst(vol: number, dur: number, freq: number, q = 1.2) {
    if (!this.ctx || !this.noiseBuffer || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(140, freq * 0.35), t + dur);
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t);
    src.stop(t + dur + 0.03);
  }

  private ready(): boolean {
    return !!(this.ctx && this.sfxGain && !this.muted && this.ctx.state === 'running');
  }

  punch(step: number) {
    if (!this.ready()) return;
    this.playNoiseBurst(0.28, 0.11, 720 + step * 190, 1.5);
    this.playDrum(130 + step * 25, 0.2, 0.09, this.sfxGain!);
  }

  kick() {
    if (!this.ready()) return;
    this.playNoiseBurst(0.38, 0.16, 480, 1.1);
    this.playDrum(95, 0.34, 0.16, this.sfxGain!);
  }

  hit(heavy: boolean, combo = 1) {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const pitchBoost = Math.min(1.55, 1 + (combo - 1) * 0.05);
    this.playDrum((heavy ? 76 : 112) * pitchBoost, heavy ? 0.52 : 0.34, heavy ? 0.18 : 0.11, this.sfxGain);
    this.playNoiseBurst(heavy ? 0.42 : 0.24, heavy ? 0.12 : 0.07, 1350 * pitchBoost, 0.9);
  }

  shieldClang() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [620, 940, 1480].forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.18 / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  guardBreak() {
    if (!this.ready()) return;
    this.shieldClang();
    this.playDrum(64, 0.5, 0.26, this.sfxGain!);
    this.playNoiseBurst(0.45, 0.2, 1800, 0.7);
  }

  throwBlade() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.16);
    this.playNoiseBurst(0.22, 0.12, 1900, 2.2);
  }

  jump() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175, t);
    osc.frequency.exponentialRampToValueAtTime(360, t + 0.11);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.14);
    this.playNoiseBurst(0.14, 0.08, 600, 1.4);
  }

  land() {
    if (!this.ready()) return;
    this.playDrum(82, 0.16, 0.08, this.sfxGain!);
  }

  dash() {
    if (!this.ready()) return;
    this.playNoiseBurst(0.34, 0.15, 1200, 1.3);
    this.playDrum(150, 0.16, 0.1, this.sfxGain!);
  }

  hurt() {
    if (!this.ready()) return;
    this.playDrum(68, 0.48, 0.24, this.sfxGain!);
    this.playNoiseBurst(0.36, 0.16, 420, 0.8);
  }

  tempest() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    this.gong();
    this.playDrum(48, 0.65, 0.6, this.sfxGain);
    this.playNoiseBurst(0.55, 0.52, 920, 0.6);
  }

  pickup(kind: 'blade' | 'heal' | 'essence' | 'jade') {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const notes =
      kind === 'heal'
        ? [523.25, 659.25, 783.99]
        : kind === 'jade'
          ? [587.33, 880, 1174.66]
          : kind === 'essence'
            ? [440, 659.25]
            : [660, 880];
    notes.forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.045);
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.16, t + i * 0.045);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.045 + 0.16);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t + i * 0.045);
      osc.stop(t + i * 0.045 + 0.18);
    });
  }

  breakProp() {
    if (!this.ready()) return;
    this.playNoiseBurst(0.28, 0.18, 950, 0.9);
    this.playDrum(110, 0.22, 0.12, this.sfxGain!);
  }

  enemyDie() {
    if (!this.ready()) return;
    this.playDrum(72, 0.4, 0.25, this.sfxGain!);
    this.playNoiseBurst(0.32, 0.22, 540, 1.0);
  }

  checkpoint() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [293.66, 440, 587.33, 880].forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + i * 0.065);
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.18, t + i * 0.065);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.065 + 0.45);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t + i * 0.065);
      osc.stop(t + i * 0.065 + 0.48);
    });
  }

  telegraph() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(740, t);
    osc.frequency.exponentialRampToValueAtTime(1180, t + 0.12);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.1, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  bossSlam() {
    if (!this.ready()) return;
    this.playDrum(44, 0.65, 0.48, this.sfxGain!);
    this.playNoiseBurst(0.45, 0.34, 340, 0.7);
  }

  gong() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [98, 147, 196, 261, 370].forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, t + 1.8);
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.24 / (i * 0.6 + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.85);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 1.9);
    });
  }

  thunder() {
    if (!this.ready()) return;
    this.playDrum(42, 0.55, 0.7, this.sfxGain!);
    this.playNoiseBurst(0.42, 0.75, 240, 0.55);
  }

  cicadaHum() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [587.33, 880, 1174.66, 1760].forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      const lfo = this.ctx!.createOscillator();
      lfo.frequency.value = 18 + i * 5;
      const lfoG = this.ctx!.createGain();
      lfoG.gain.value = 14;
      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09 / (i * 0.5 + 1), t + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t);
      lfo.start(t);
      osc.stop(t + 1.65);
      lfo.stop(t + 1.65);
    });
  }

  shatter() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    this.gong();
    this.playNoiseBurst(0.58, 0.65, 2400, 0.5);
    this.cicadaHum();
  }

  riverGate() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    [440, 587.33, 880, 1174.66].forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.04);
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.18, t + i * 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.04 + 0.5);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(t + i * 0.04);
      osc.stop(t + i * 0.04 + 0.55);
    });
  }

  playCue(cue?: AudioCue) {
    if (!cue || cue === 'none') return;
    switch (cue) {
      case 'gong':
        this.gong();
        break;
      case 'thunder':
        this.thunder();
        break;
      case 'cicada':
        this.cicadaHum();
        break;
      case 'wind':
        this.playNoiseBurst(0.28, 0.55, 520, 1.4);
        break;
      case 'shatter':
        this.shatter();
        break;
      case 'blade':
        this.throwBlade();
        break;
      case 'rain':
        this.setMood('rain');
        break;
    }
  }

  destroy() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
