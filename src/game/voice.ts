import { SPEAKER_META } from './assets';
import type { SpeakerId } from './types';

type VoiceCallback = () => void;

/**
 * Spoken English Voice Engine backed by Web Speech API (speechSynthesis).
 * Assigns distinct pitch, cadence, and voice timbre per character while
 * safely guarding against Chrome's speechSynthesis pause/end quirks.
 */
export class VoiceEngine {
  private voices: SpeechSynthesisVoice[] = [];
  private muted = false;
  private speaking = false;
  private currentPriority: 'none' | 'bark' | 'cutscene' = 'none';
  private token = 0;
  private fallbackTimer: number | null = null;
  private keepAliveTimer: number | null = null;
  private onSpeakingChange?: (speaking: boolean) => void;

  constructor(onSpeakingChange?: (speaking: boolean) => void) {
    this.onSpeakingChange = onSpeakingChange;
    if (this.isSupported()) {
      this.loadVoices();
      window.speechSynthesis.addEventListener('voiceschanged', this.handleVoicesChanged);
    }
  }

  private handleVoicesChanged = () => {
    this.loadVoices();
  };

  private loadVoices() {
    if (!this.isSupported()) return;
    const all = window.speechSynthesis.getVoices();
    const english = all.filter((v) => /^en([-_]|$)/i.test(v.lang));
    this.voices = english.length > 0 ? english : all;
  }

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  isMuted(): boolean {
    return this.muted;
  }

  isSpeaking(): boolean {
    return this.speaking;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stop();
    }
  }

  /** Must be called inside a user gesture handler on mobile/Safari/Chrome. */
  unlock() {
    if (!this.isSupported()) return;
    this.loadVoices();
    try {
      window.speechSynthesis.resume();
    } catch {
      // Ignore browser quirks
    }
  }

  private pickVoice(prefer: 'deep' | 'stern' | 'sharp' | 'youth' | 'narrator'): SpeechSynthesisVoice | null {
    if (this.voices.length === 0) this.loadVoices();
    if (this.voices.length === 0) return null;

    const findBy = (patterns: RegExp[]) => {
      for (const re of patterns) {
        const match = this.voices.find((v) => re.test(v.name));
        if (match) return match;
      }
      return null;
    };

    const malePool = this.voices.filter((v) =>
      /(daniel|george|guy|ryan|andrew|christopher|davis|tony|arthur|alex|aaron|fred|oliver|thomas|uk english male|us english|david|mark|james|liam|eric)/i.test(
        v.name
      )
    );
    const neutralPool = this.voices.filter((v) =>
      /(google|microsoft|natural|samantha|victoria|karen|serena|aria|jenny|sonia|libby|moira|tessa)/i.test(v.name)
    );

    if (prefer === 'deep') {
      return (
        findBy([/google uk english male/i, /daniel/i, /arthur/i, /ryan/i, /guy/i, /alex/i, /david/i]) ||
        malePool[0] ||
        neutralPool[0] ||
        this.voices[0]
      );
    }
    if (prefer === 'stern') {
      return (
        findBy([/george/i, /christopher/i, /mark/i, /thomas/i, /fred/i, /davis/i, /google uk english male/i]) ||
        malePool[1] ||
        malePool[0] ||
        this.voices[0]
      );
    }
    if (prefer === 'sharp') {
      return (
        findBy([/google us english/i, /aria/i, /serena/i, /andrew/i, /tony/i, /samantha/i, /libby/i]) ||
        neutralPool[1] ||
        malePool[2] ||
        this.voices[0]
      );
    }
    if (prefer === 'youth') {
      return (
        findBy([/aaron/i, /liam/i, /oliver/i, /ryan/i, /google uk english male/i, /daniel/i]) ||
        malePool[0] ||
        this.voices[0]
      );
    }
    return (
      findBy([/google uk english female/i, /sonia/i, /daniel/i, /google us english/i, /samantha/i, /serena/i]) ||
      neutralPool[0] ||
      this.voices[0]
    );
  }

  private setSpeaking(val: boolean) {
    if (this.speaking !== val) {
      this.speaking = val;
      this.onSpeakingChange?.(val);
    }
  }

  private clearTimers() {
    if (this.fallbackTimer !== null) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.keepAliveTimer !== null) {
      window.clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  speak(
    speaker: SpeakerId,
    text: string,
    priority: 'bark' | 'cutscene',
    onComplete?: VoiceCallback
  ) {
    if (priority === 'bark' && this.currentPriority === 'cutscene' && this.speaking) {
      return;
    }

    const myToken = ++this.token;
    this.clearTimers();

    const meta = SPEAKER_META[speaker];
    const cleanText = text.replace(/—/g, ', ').replace(/\.\.\./g, ', ');
    const wordCount = Math.max(3, cleanText.split(/\s+/).length);
    const estimatedMs = Math.max(2200, Math.round((wordCount / 2.65) * 1000 / Math.max(0.75, meta.voiceRate)));

    if (this.muted || !this.isSupported()) {
      this.stopRaw();
      this.currentPriority = 'none';
      this.setSpeaking(false);
      if (onComplete) {
        // Gentle reading duration fallback when muted/unsupported so auto-advance still works cleanly.
        this.fallbackTimer = window.setTimeout(() => {
          if (this.token === myToken) {
            onComplete();
          }
        }, Math.min(7000, Math.max(2600, wordCount * 190)));
      }
      return;
    }

    this.stopRaw();
    this.currentPriority = priority;

    const finish = () => {
      if (this.token !== myToken) return;
      this.clearTimers();
      this.currentPriority = 'none';
      this.setSpeaking(false);
      onComplete?.();
    };

    try {
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = 'en-US';
      utter.pitch = meta.voicePitch;
      utter.rate = meta.voiceRate;
      utter.volume = priority === 'cutscene' ? 1.0 : 0.88;
      const chosen = this.pickVoice(meta.voicePrefer);
      if (chosen) {
        utter.voice = chosen;
        utter.lang = chosen.lang || 'en-US';
      }

      utter.onstart = () => {
        if (this.token !== myToken) return;
        this.setSpeaking(true);
      };
      utter.onend = finish;
      utter.onerror = finish;

      // Chrome sometimes silently stalls speechSynthesis past ~12s without resume pings.
      this.keepAliveTimer = window.setInterval(() => {
        if (this.token !== myToken) return;
        try {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
        } catch {
          // Ignore
        }
      }, 3500);

      // Safety fallback in case a browser swallows onend.
      this.fallbackTimer = window.setTimeout(finish, estimatedMs + 4200);

      this.setSpeaking(true);
      window.speechSynthesis.speak(utter);
    } catch {
      finish();
    }
  }

  private stopRaw() {
    if (!this.isSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  stop() {
    this.token++;
    this.clearTimers();
    this.currentPriority = 'none';
    this.stopRaw();
    this.setSpeaking(false);
  }

  destroy() {
    this.stop();
    if (this.isSupported()) {
      window.speechSynthesis.removeEventListener('voiceschanged', this.handleVoicesChanged);
    }
  }
}
