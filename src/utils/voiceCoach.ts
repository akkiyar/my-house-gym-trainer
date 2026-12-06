import { LanguageCode, SpeechLocale, Viseme } from '../types/workout';

export interface SpeechTelemetry {
  active: boolean;
  level: number; // 0..1
  viseme: Viseme;
  charRatio: number; // 0..1 approximate progress through spoken text
}

type TelemetryListener = (telemetry: SpeechTelemetry) => void;

const VISEME_CYCLE: Viseme[] = ['small', 'wide', 'round', 'teeth', 'wide', 'small', 'round'];

class VoiceCoachEngine {
  private isMuted = false;
  private activeSessionId = 0;
  private rafId: number | null = null;
  private fallbackAudio: HTMLAudioElement | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserData: Uint8Array<ArrayBuffer> | null = null;
  private fallbackTimer: number | null = null;
  private watchdogTimer: number | null = null;
  private listeners = new Set<TelemetryListener>();
  private boundaryPulse = 0;
  private speechStartTime = 0;
  private estimatedDurationMs = 4000;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // Trigger voice list hydration in Chromium/Safari
      window.speechSynthesis.getVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        window.speechSynthesis.getVoices();
      });
    }
  }

  subscribe(listener: TelemetryListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stopAudioOnly();
    }
  }

  getMuted(): boolean {
    return this.isMuted;
  }

  private emit(telemetry: SpeechTelemetry) {
    this.listeners.forEach((fn) => fn(telemetry));
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  playTone(type: 'tick' | 'go' | 'rest' | 'done') {
    if (this.isMuted) return;
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'tick') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'go') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(783.99, now + 0.09);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'rest') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(440, now + 0.12);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.start(now);
      osc.stop(now + 0.34);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.1);
      osc.frequency.setValueAtTime(783.99, now + 0.2);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.46);
    }
  }

  private stopAudioOnly() {
    this.activeUtterance = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // ignore speech cancellation issues
      }
    }
    if (this.fallbackAudio) {
      this.fallbackAudio.pause();
      this.fallbackAudio.src = '';
      this.fallbackAudio = null;
    }
  }

  private clearLoopsAndTimers() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.fallbackTimer !== null) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.watchdogTimer !== null) {
      window.clearInterval(this.watchdogTimer);
      this.watchdogTimer = null;
    }
  }

  stop() {
    this.activeSessionId += 1;
    this.stopAudioOnly();
    this.clearLoopsAndTimers();
    this.emit({ active: false, level: 0, viseme: 'rest', charRatio: 0 });
  }

  private pickVoice(locale: SpeechLocale): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const exact = voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase());
    if (exact) return exact;

    const langPrefix = locale.split('-')[0].toLowerCase();
    return voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) || null;
  }

  private startLipSyncLoop(sessionId: number, durationMs: number, useAnalyser: boolean) {
    this.speechStartTime = performance.now();
    this.estimatedDurationMs = Math.max(1500, durationMs);

    const tick = (now: number) => {
      if (sessionId !== this.activeSessionId) return;

      const elapsed = now - this.speechStartTime;
      const charRatio = Math.min(1, elapsed / this.estimatedDurationMs);

      let level = 0;
      if (useAnalyser && this.analyser && this.analyserData) {
        this.analyser.getByteFrequencyData(this.analyserData);
        let sum = 0;
        for (let i = 0; i < this.analyserData.length; i++) {
          sum += this.analyserData[i];
        }
        level = Math.min(1, sum / (this.analyserData.length * 110));
      } else {
        // Natural syllable cadence modulated by real Web Speech onboundary pulses
        const syllableWave =
          0.45 +
          0.32 * Math.sin(elapsed * 0.022) +
          0.18 * Math.cos(elapsed * 0.037);
        this.boundaryPulse *= 0.86;
        // Brief micro-pauses between sentences
        const pauseGate = Math.sin(elapsed * 0.0045) > -0.78 ? 1 : 0.12;
        level = Math.max(0.08, Math.min(1, (syllableWave + this.boundaryPulse * 0.4) * pauseGate));
      }

      const cycleIndex = Math.floor(elapsed / 125) % VISEME_CYCLE.length;
      const viseme: Viseme = level < 0.16 ? 'rest' : VISEME_CYCLE[cycleIndex];

      this.emit({ active: true, level, viseme, charRatio });
      this.rafId = requestAnimationFrame(tick);
    };

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = requestAnimationFrame(tick);
  }

  private estimateSpeechMs(text: string, lang: LanguageCode): number {
    // Realistic uncapped reading duration per language for lip-sync & muted subtitle pacing
    const perChar = lang === 'zh' ? 235 : lang === 'hi' || lang === 'ru' ? 92 : 76;
    return Math.max(2400, text.length * perChar);
  }

  /**
   * Speaks text in the selected language using Web Speech API (en-US, hi-IN, zh-CN, ru-RU),
   * waiting strictly for onend (never cutting off active speech on a fixed timer),
   * then waiting `postSpeechDelayMs` before invoking `onComplete`.
   */
  speak(options: {
    text: string;
    lang: LanguageCode;
    locale: SpeechLocale;
    clipKey?: string;
    driveLipSync?: boolean;
    rate?: number;
    pitch?: number;
    postSpeechDelayMs?: number;
    forceSpeak?: boolean;
    onComplete?: () => void;
  }) {
    const {
      text,
      lang,
      locale,
      clipKey,
      driveLipSync = true,
      rate,
      pitch,
      postSpeechDelayMs = 0,
      forceSpeak = false,
      onComplete,
    } = options;
    this.stop();

    const sessionId = this.activeSessionId;
    const estMs = this.estimateSpeechMs(text, lang);

    const finish = () => {
      if (sessionId !== this.activeSessionId) return;
      this.activeUtterance = null;
      this.clearLoopsAndTimers();
      this.emit({ active: false, level: 0, viseme: 'rest', charRatio: 1 });

      const runComplete = () => {
        if (sessionId !== this.activeSessionId) return;
        this.stop();
        onComplete?.();
      };

      if (onComplete && postSpeechDelayMs > 0) {
        this.fallbackTimer = window.setTimeout(runComplete, postSpeechDelayMs);
      } else {
        runComplete();
      }
    };

    if (driveLipSync) {
      this.startLipSyncLoop(sessionId, estMs, false);
    }

    // When muted, keep visual subtitles + lip-sync timing deterministic if onComplete is expected
    if (this.isMuted && !forceSpeak) {
      if (onComplete) {
        const silentMs = Math.max(2600, estMs * 0.78);
        this.fallbackTimer = window.setTimeout(finish, silentMs);
      } else {
        this.fallbackTimer = window.setTimeout(() => {
          if (sessionId === this.activeSessionId) this.stop();
        }, Math.min(4500, Math.max(1600, estMs * 0.6)));
      }
      return;
    }

    // Try Web Speech API first
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      this.activeUtterance = utterance;
      utterance.lang = locale;
      utterance.rate = rate ?? (lang === 'zh' ? 0.95 : 0.98);
      utterance.pitch = pitch ?? 1.02;

      const matchedVoice = this.pickVoice(locale);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      let settled = false;
      let hasStarted = false;
      let silentPollTicks = 0;
      const callStartMs = performance.now();

      const settleDone = () => {
        if (settled || sessionId !== this.activeSessionId) return;
        settled = true;
        finish();
      };

      utterance.onstart = () => {
        if (sessionId === this.activeSessionId) {
          hasStarted = true;
          silentPollTicks = 0;
        }
      };

      utterance.onboundary = () => {
        if (sessionId === this.activeSessionId) {
          hasStarted = true;
          silentPollTicks = 0;
          this.boundaryPulse = 1;
        }
      };

      utterance.onend = () => {
        settleDone();
      };

      utterance.onerror = (event) => {
        if (settled || sessionId !== this.activeSessionId) return;
        const errCode = (event as SpeechSynthesisErrorEvent | undefined)?.error;
        if (errCode === 'interrupted' || errCode === 'canceled') return;
        settled = true;
        this.clearLoopsAndTimers();
        this.activeUtterance = null;
        this.tryLocalAudioFallback(sessionId, lang, clipKey, estMs, driveLipSync, finish);
      };

      // Non-destructive health check: NEVER cancels active speech; only recovers if engine failed to start or dropped onend after finishing
      this.watchdogTimer = window.setInterval(() => {
        if (settled || sessionId !== this.activeSessionId) return;
        const synth = window.speechSynthesis;
        if (synth.speaking || synth.pending) {
          hasStarted = true;
          silentPollTicks = 0;
          return;
        }
        const elapsed = performance.now() - callStartMs;
        if (!hasStarted && elapsed >= 3000) {
          settled = true;
          this.clearLoopsAndTimers();
          this.activeUtterance = null;
          this.tryLocalAudioFallback(sessionId, lang, clipKey, estMs, driveLipSync, finish);
          return;
        }
        if (hasStarted) {
          silentPollTicks += 1;
          if (silentPollTicks >= 3) {
            settleDone();
          }
        }
      }, 350);

      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
        return;
      } catch {
        settled = true;
        this.clearLoopsAndTimers();
        this.activeUtterance = null;
        this.tryLocalAudioFallback(sessionId, lang, clipKey, estMs, driveLipSync, finish);
        return;
      }
    }

    this.tryLocalAudioFallback(sessionId, lang, clipKey, estMs, driveLipSync, finish);
  }

  private tryLocalAudioFallback(
    sessionId: number,
    lang: LanguageCode,
    clipKey: string | undefined,
    estMs: number,
    driveLipSync: boolean,
    onFinish: () => void,
  ) {
    if (sessionId !== this.activeSessionId) return;

    if (!clipKey) {
      this.fallbackTimer = window.setTimeout(onFinish, estMs);
      return;
    }

    const candidates = [`/audio/${lang}/${clipKey}.mp3`, `/audio/${lang}/${clipKey}.ogg`];
    let index = 0;

    const tryNext = () => {
      if (sessionId !== this.activeSessionId) return;
      if (index >= candidates.length) {
        // Neither Web Speech nor local MP3/OGG audio was available; complete gracefully after full reading duration
        this.fallbackTimer = window.setTimeout(onFinish, estMs);
        return;
      }

      const audio = new Audio(candidates[index]);
      index += 1;
      this.fallbackAudio = audio;

      audio.onloadedmetadata = () => {
        if (sessionId !== this.activeSessionId) return;
        const ctx = this.ensureAudioContext();
        if (ctx && driveLipSync) {
          try {
            const source = ctx.createMediaElementSource(audio);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 64;
            source.connect(analyser);
            analyser.connect(ctx.destination);
            this.analyser = analyser;
            this.analyserData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
            this.startLipSyncLoop(sessionId, (audio.duration || 4) * 1000, true);
          } catch {
            // Fallback to cadence lip-sync if CORS/audio graph fails
          }
        }
      };

      audio.onended = () => {
        if (sessionId === this.activeSessionId) onFinish();
      };

      audio.onerror = () => {
        tryNext();
      };

      audio.play().catch(() => {
        tryNext();
      });
    };

    tryNext();
  }
}

export const voiceCoach = new VoiceCoachEngine();
