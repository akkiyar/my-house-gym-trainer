import { BeatTrackId } from '../types/workout';

export const TRACK_BPM: Record<BeatTrackId, number> = {
  underground_hiphop: 92,
  classic_hiphop: 96,
  street_gym_hiphop: 95,
  boombap_cardio_beat: 102,
  power_bass: 100,
  morning_wakeup: 90,
  zen_flow: 75,
};

export function getTrackBpm(track: BeatTrackId): number {
  return TRACK_BPM[track] ?? TRACK_BPM.underground_hiphop;
}

/**
 * Offline Web Audio API gym music synthesizer with 7 rich multi-layered tracks:
 * - "Underground Gym Hip-Hop" (92 BPM)
 * - "Classic Gym Hip-Hop" (96 BPM)
 * - "Street Gym Hip-Hop" (95 BPM)
 * - "Boom-Bap Cardio Beat" (102 BPM)
 * - "Power Bass" (100 BPM)
 * - "Morning Wakeup" (90 BPM)
 * - "Zen Flow" (75 BPM)
 * Includes track-gain isolation for overlap-free switching and automatic voice ducking.
 */
class WorkoutBeatsEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private trackGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private warmSatCurve: Float32Array<ArrayBuffer> | null = null;
  private timerId: number | null = null;
  private isPlaying = false;
  private isDucked = false;
  private step = 0;
  private track: BeatTrackId = 'underground_hiphop';
  private bpm = TRACK_BPM.underground_hiphop;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isDucked ? 0.045 : 0.24;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private rotateTrackGain(ctx: AudioContext): GainNode | null {
    if (!this.masterGain) return null;
    const prevGain = this.trackGain;
    if (prevGain) {
      const t = ctx.currentTime;
      try {
        prevGain.gain.cancelScheduledValues(t);
        prevGain.gain.setValueAtTime(prevGain.gain.value, t);
        prevGain.gain.setTargetAtTime(0.0001, t, 0.012);
      } catch {
        // ignore audio node state errors
      }
      window.setTimeout(() => {
        try {
          prevGain.disconnect();
        } catch {
          // already disconnected
        }
      }, 90);
    }

    const nextGain = ctx.createGain();
    nextGain.gain.setValueAtTime(1, ctx.currentTime);
    nextGain.connect(this.masterGain);
    this.trackGain = nextGain;
    return nextGain;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.24);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private getWarmSaturationCurve(): Float32Array<ArrayBuffer> {
    if (this.warmSatCurve) return this.warmSatCurve;
    const samples = 1024;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    const drive = 2.6;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * drive) / Math.tanh(drive);
    }
    this.warmSatCurve = curve;
    return curve;
  }

  private triggerKick(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    startHz: number,
    endHz: number,
    duration: number,
    level: number,
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, time);
    osc.frequency.exponentialRampToValueAtTime(endHz, time + duration * 0.55);

    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  private triggerSnare(ctx: AudioContext, dest: GainNode, time: number, level: number, tailSec = 0.13) {
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1850, time);
      filter.Q.setValueAtTime(0.8, time);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(level, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + tailSec);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      noise.start(time);
      noise.stop(time + tailSec + 0.02);
    }

    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(185, time);
    body.frequency.exponentialRampToValueAtTime(95, time + 0.08);
    bodyGain.gain.setValueAtTime(level * 0.65, time);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

    body.connect(bodyGain);
    bodyGain.connect(dest);
    body.start(time);
    body.stop(time + 0.1);
  }

  private triggerHat(ctx: AudioContext, dest: GainNode, time: number, accent: boolean, level = 1) {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7000, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime((accent ? 0.22 : 0.1) * level, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (accent ? 0.075 : 0.035));

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(time);
    src.stop(time + 0.085);
  }

  private triggerBass(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    duration: number,
    cutoffHz: number,
    level: number,
    subLayer = false,
  ) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffHz * 1.8, time);
    filter.frequency.exponentialRampToValueAtTime(cutoffHz, time + duration * 0.7);
    filter.Q.setValueAtTime(3.2, time);

    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.02);

    if (subLayer) {
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq, time);
      subGain.gain.setValueAtTime(level * 1.15, time);
      subGain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      sub.connect(subGain);
      subGain.connect(dest);
      sub.start(time);
      sub.stop(time + duration + 0.02);
    }
  }

  private triggerSubBass(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    duration: number,
    level: number,
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  private triggerSynthPluck(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    duration = 0.15,
    level = 0.16,
    type: OscillatorType = 'sawtooth',
  ) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, time);
    filter.frequency.exponentialRampToValueAtTime(520, time + duration * 0.9);
    filter.Q.setValueAtTime(1.8, time);

    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  private triggerPadChord(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freqs: number[],
    duration: number,
    cutoffHz = 640,
    level = 0.18,
  ) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffHz, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + duration * 0.25);
    gain.gain.linearRampToValueAtTime(level * 0.7, time + duration * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    filter.connect(gain);
    gain.connect(dest);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, time);
      osc.detune.setValueAtTime((idx - 1) * 4, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.04);
    });
  }

  private triggerStadiumChord(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freqs: number[],
    duration: number,
    level = 0.17,
  ) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, time);
    filter.frequency.exponentialRampToValueAtTime(950, time + duration);
    filter.Q.setValueAtTime(1.4, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    filter.connect(gain);
    gain.connect(dest);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, time);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -6 : 6, time);
      osc.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.03);
    });
  }

  private trigger808Bass(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    duration: number,
    level: number,
    glideFromHz?: number,
  ) {
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const harmGain = ctx.createGain();

    osc.type = 'sine';
    harmonic.type = 'triangle';

    // Punchy 808 pitch-drop attack on start or slide from previous pitch
    const startFreq = glideFromHz ?? Math.max(freq * 2.2, 118);
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + (glideFromHz ? 0.065 : 0.032));

    harmonic.frequency.setValueAtTime(startFreq, time);
    harmonic.frequency.exponentialRampToValueAtTime(freq, time + (glideFromHz ? 0.065 : 0.032));

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, time);
    filter.frequency.exponentialRampToValueAtTime(140, time + duration);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    harmGain.gain.setValueAtTime(0.28, time);

    osc.connect(gain);
    harmonic.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(time);
    harmonic.start(time);
    osc.stop(time + duration + 0.03);
    harmonic.stop(time + duration + 0.03);
  }

  private triggerTrapHatRoll(
    ctx: AudioContext,
    dest: GainNode,
    startTime: number,
    stepDurSec: number,
    subdivisions = 3,
    level = 0.65,
  ) {
    const subDur = stepDurSec / subdivisions;
    for (let i = 0; i < subdivisions; i++) {
      this.triggerHat(ctx, dest, startTime + i * subDur, i === 0, level * (0.75 + i * 0.12));
    }
  }

  private triggerBoomBapClapSnare(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    level: number,
  ) {
    this.triggerSnare(ctx, dest, time, level, 0.15);
    if (!this.noiseBuffer) return;
    // Tight layered crisp rim/clap transient
    const snap = ctx.createBufferSource();
    snap.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2600, time);
    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(level * 0.55, time);
    snapGain.gain.exponentialRampToValueAtTime(0.001, time + 0.065);
    snap.connect(hp);
    hp.connect(snapGain);
    snapGain.connect(dest);
    snap.start(time);
    snap.stop(time + 0.075);
  }

  private triggerZenChime(ctx: AudioContext, dest: GainNode, time: number, freq: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.09, time + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.9);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.92);
  }

  private triggerPulseClick(ctx: AudioContext, dest: GainNode, time: number, freq: number, level: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.55, time + 0.055);
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.065);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.07);
  }

  private triggerBrightBell(ctx: AudioContext, dest: GainNode, time: number, freq: number, duration = 0.42) {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, time);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.25, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.16, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(dest);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + duration + 0.03);
    overtone.stop(time + duration + 0.03);
  }

  private triggerCinematicPianoNote(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    duration = 0.34,
    level = 0.145,
  ) {
    const body = ctx.createOscillator();
    const bell = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const bellGain = ctx.createGain();

    // Moody piano body + crystalline bell-harmonic transient
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq, time);
    bell.type = 'sine';
    bell.frequency.setValueAtTime(freq * 2, time);
    bell.detune.setValueAtTime(5, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, time);
    filter.frequency.exponentialRampToValueAtTime(780, time + duration);
    filter.Q.setValueAtTime(1.1, time);

    bellGain.gain.setValueAtTime(0.32, time);
    bellGain.gain.exponentialRampToValueAtTime(0.03, time + Math.min(0.14, duration));

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    body.connect(filter);
    bell.connect(bellGain);
    bellGain.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    body.start(time);
    bell.start(time);
    body.stop(time + duration + 0.04);
    bell.stop(time + duration + 0.04);
  }

  private triggerSaturated808Bass(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freq: number,
    duration: number,
    level: number,
    glideFromHz?: number,
  ) {
    const subOsc = ctx.createOscillator();
    const punchOsc = ctx.createOscillator();
    const shaper = ctx.createWaveShaper();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const punchGain = ctx.createGain();

    subOsc.type = 'sine';
    punchOsc.type = 'triangle';

    // Heavy pitch-drop transient punch or dramatic slide
    const startFreq = glideFromHz ?? Math.max(freq * 2.5, 130);
    subOsc.frequency.setValueAtTime(startFreq, time);
    subOsc.frequency.exponentialRampToValueAtTime(freq, time + (glideFromHz ? 0.068 : 0.036));

    punchOsc.frequency.setValueAtTime(startFreq, time);
    punchOsc.frequency.exponentialRampToValueAtTime(freq, time + (glideFromHz ? 0.068 : 0.036));

    // Warm low-end harmonic saturation
    shaper.curve = this.getWarmSaturationCurve();
    shaper.oversample = '2x';

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, time);
    filter.frequency.exponentialRampToValueAtTime(165, time + duration);
    filter.Q.setValueAtTime(1.2, time);

    punchGain.gain.setValueAtTime(0.42, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.012);
    gain.gain.linearRampToValueAtTime(level * 0.84, time + duration * 0.52);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    subOsc.connect(shaper);
    punchOsc.connect(punchGain);
    punchGain.connect(shaper);
    shaper.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    subOsc.start(time);
    punchOsc.start(time);
    subOsc.stop(time + duration + 0.04);
    punchOsc.stop(time + duration + 0.04);
  }

  private triggerBrassStab(
    ctx: AudioContext,
    dest: GainNode,
    time: number,
    freqs: number[],
    duration = 0.26,
    level = 0.24,
  ) {
    // Rich stadium brass bus with warm low-mid octave body + wide detuned horn ensemble
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(360, time);
    filter.frequency.exponentialRampToValueAtTime(3350, time + 0.026);
    filter.frequency.exponentialRampToValueAtTime(1120, time + duration);
    filter.Q.setValueAtTime(1.85, time);

    const lowMidShelf = ctx.createBiquadFilter();
    lowMidShelf.type = 'lowshelf';
    lowMidShelf.frequency.setValueAtTime(260, time);
    lowMidShelf.gain.setValueAtTime(4.5, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.018);
    gain.gain.linearRampToValueAtTime(level * 0.82, time + duration * 0.58);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    filter.connect(lowMidShelf);
    lowMidShelf.connect(gain);
    gain.connect(dest);

    // Rich low-mid octave layer underneath the lowest chord root for stadium horn chest/weight
    const baseFreq = freqs[0];
    if (baseFreq) {
      const lowMidFreq = baseFreq < 105 ? baseFreq : baseFreq * 0.5;
      [-7, 7].forEach((detuneVal, subIdx) => {
        const lowOsc = ctx.createOscillator();
        const lowGain = ctx.createGain();
        lowOsc.type = subIdx === 0 ? 'sawtooth' : 'triangle';
        lowOsc.frequency.setValueAtTime(lowMidFreq, time);
        lowOsc.detune.setValueAtTime(detuneVal, time);
        lowGain.gain.setValueAtTime(0.55, time);
        lowOsc.connect(lowGain);
        lowGain.connect(filter);
        lowOsc.start(time);
        lowOsc.stop(time + duration + 0.04);
      });
    }

    // Dual wide-detuned stadium horn voices per chord tone
    const hasPanner = typeof ctx.createStereoPanner === 'function';
    freqs.forEach((f, idx) => {
      const panOffset = freqs.length > 1 ? ((idx / (freqs.length - 1)) * 2 - 1) * 0.55 : 0;
      [-13, 13].forEach((spreadCents, pairIdx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 && pairIdx === 0 ? 'square' : 'sawtooth';
        osc.frequency.setValueAtTime(f, time);
        osc.detune.setValueAtTime(spreadCents + (idx % 2 === 0 ? -3 : 3), time);

        if (hasPanner) {
          const panner = ctx.createStereoPanner();
          const panVal = Math.max(-0.85, Math.min(0.85, panOffset + (pairIdx === 0 ? -0.25 : 0.25)));
          panner.pan.setValueAtTime(panVal, time);
          osc.connect(panner);
          panner.connect(filter);
        } else {
          osc.connect(filter);
        }
        osc.start(time);
        osc.stop(time + duration + 0.04);
      });
    });
  }

  private scheduleUndergroundHipHop(ctx: AudioContext, dest: GainNode, now: number, stepIndex: number) {
    // 92 BPM punchy boom-bap kick, crisp snare, and deep sub-bass groove
    const barStep = stepIndex % 32;
    const s = stepIndex % 16;
    const hitTime = s % 2 === 1 ? now + 0.014 : now; // Classic head-nodding boom-bap swing

    // Hard-hitting boom-bap kick pocket
    if (s === 0 || s === 3 || s === 7 || s === 10 || (barStep >= 16 && s === 14)) {
      this.triggerKick(ctx, dest, hitTime, 128, 36, 0.23, s === 0 || s === 10 ? 0.98 : 0.74);
    }

    // Crisp boom-bap snare on 2 & 4 + subtle ghost hit
    if (s === 4 || s === 12) {
      this.triggerBoomBapClapSnare(ctx, dest, hitTime, 0.36);
    } else if (s === 15) {
      this.triggerSnare(ctx, dest, hitTime, 0.11, 0.07);
    }

    // Tight 8th/16th hip-hop hats
    if (s % 2 === 0 || s === 11 || s === 15) {
      this.triggerHat(ctx, dest, hitTime, s === 6 || s === 14, s % 2 === 0 ? 0.68 : 0.36);
    }

    // Deep sub-bass groove locked to the boom-bap kick (F minor cypher)
    const subPattern: Record<number, { freq: number; dur: number }> = {
      0: { freq: 43.65, dur: 0.38 }, // F1
      3: { freq: 43.65, dur: 0.22 },
      7: { freq: 51.91, dur: 0.26 }, // Ab1
      10: { freq: 58.27, dur: 0.34 }, // Bb1
      14: { freq: 48.99, dur: 0.22 }, // G1
      16: { freq: 43.65, dur: 0.38 }, // F1
      19: { freq: 43.65, dur: 0.22 },
      23: { freq: 65.41, dur: 0.25 }, // C2
      26: { freq: 51.91, dur: 0.32 }, // Ab1
      30: { freq: 38.89, dur: 0.24 }, // Eb1
    };
    const subNote = subPattern[barStep];
    if (subNote) {
      this.triggerSubBass(ctx, dest, hitTime, subNote.freq, subNote.dur, 0.44);
    }

    // Gritty underground minor chord stabs & moody synth hook
    const chordStabs: Record<number, number[]> = {
      0: [174.61, 207.65, 261.63, 311.13], // Fm7
      10: [155.56, 196.0, 233.08, 293.66], // Ebmaj7/G
      16: [174.61, 207.65, 261.63, 311.13], // Fm7
      26: [130.81, 196.0, 233.08, 311.13], // Cm7
    };
    if (chordStabs[barStep]) {
      this.triggerStadiumChord(ctx, dest, hitTime, chordStabs[barStep], 0.28, 0.12);
    }

    const hookMelody: Record<number, number> = {
      2: 349.23, // F4
      6: 415.3, // Ab4
      12: 392.0, // G4
      18: 349.23, // F4
      22: 523.25, // C5
      28: 466.16, // Bb4
      30: 415.3, // Ab4
    };
    if (hookMelody[barStep]) {
      this.triggerSynthPluck(ctx, dest, hitTime, hookMelody[barStep], 0.2, 0.11, 'triangle');
    }
  }

  private scheduleClassicGymHipHop(ctx: AudioContext, dest: GainNode, now: number, stepIndex: number) {
    // 96 BPM head-nodding boom-bap drum groove with heavy sub-bass kick, crisp vinyl-style snare & smooth rhythmic bassline
    const barStep = stepIndex % 32;
    const s = stepIndex % 16;
    const hitTime = s % 2 === 1 ? now + 0.015 : now; // Golden-era boom-bap swing pocket

    // Heavy sub-bass kick hitting on classic boom-bap syncopations
    if (s === 0 || s === 3 || s === 7 || s === 10 || (barStep >= 16 && s === 14)) {
      this.triggerKick(ctx, dest, hitTime, 124, 33, 0.27, s === 0 || s === 10 ? 1.12 : 0.86);
      this.triggerSubBass(ctx, dest, hitTime, 44, 0.16, s === 0 || s === 10 ? 0.34 : 0.22);
    }

    // Crisp vinyl-style snare on beats 2 & 4 + brushed ghost snare accents
    if (s === 4 || s === 12) {
      this.triggerSnare(ctx, dest, hitTime, 0.44, 0.14);
      this.triggerPulseClick(ctx, dest, hitTime, 1320, 0.09);
    } else if (s === 9 || s === 15) {
      this.triggerSnare(ctx, dest, hitTime, 0.12, 0.065);
    }

    // Tight swung boom-bap closed hats
    if (s % 2 === 0 || s === 11 || s === 15) {
      this.triggerHat(ctx, dest, hitTime, s === 2 || s === 10, s % 2 === 0 ? 0.62 : 0.34);
    }

    // Smooth rhythmic walking boom-bap bassline (G minor golden-era pocket)
    const smoothBass: Record<number, { freq: number; dur: number }> = {
      0: { freq: 49.0, dur: 0.4 }, // G1
      3: { freq: 49.0, dur: 0.22 },
      7: { freq: 58.27, dur: 0.28 }, // Bb1
      10: { freq: 65.41, dur: 0.36 }, // C2
      14: { freq: 55.0, dur: 0.2 }, // A1 passing tone
      16: { freq: 49.0, dur: 0.4 }, // G1
      19: { freq: 73.42, dur: 0.22 }, // D2
      23: { freq: 65.41, dur: 0.28 }, // C2
      26: { freq: 58.27, dur: 0.34 }, // Bb1
      30: { freq: 43.65, dur: 0.24 }, // F1 turnaround
    };
    const bassNote = smoothBass[barStep];
    if (bassNote) {
      this.triggerBass(ctx, dest, hitTime, bassNote.freq, bassNote.dur, 240, 0.32, true);
    }

    // Warm classic jazz-hop chord stabs & muted key chops
    const grooveChords: Record<number, { freqs: number[]; dur: number }> = {
      0: { freqs: [196.0, 233.08, 293.66, 349.23], dur: 0.34 }, // Gm7
      10: { freqs: [174.61, 207.65, 261.63, 311.13], dur: 0.28 }, // Fm7
      16: { freqs: [196.0, 233.08, 293.66, 349.23], dur: 0.34 }, // Gm7
      26: { freqs: [155.56, 196.0, 233.08, 293.66], dur: 0.3 }, // Ebmaj7
    };
    const chord = grooveChords[barStep];
    if (chord) {
      this.triggerPadChord(ctx, dest, hitTime, chord.freqs, chord.dur, 880, 0.11);
    }

    const grooveKeys: Record<number, number> = {
      2: 392.0, // G4
      6: 466.16, // Bb4
      12: 523.25, // C5
      18: 392.0, // G4
      22: 587.33, // D5
      28: 466.16, // Bb4
    };
    if (grooveKeys[barStep]) {
      this.triggerCinematicPianoNote(ctx, dest, hitTime, grooveKeys[barStep], 0.2, 0.085);
    }
  }

  private scheduleStreetGymHipHop(
    ctx: AudioContext,
    dest: GainNode,
    now: number,
    stepIndex: number,
  ) {
    // 95 BPM punchy street kick-snare groove with deep sub-bass
    const barStep = stepIndex % 32;
    const s = stepIndex % 16;
    const hitTime = s % 2 === 1 ? now + 0.012 : now;

    // Punchy street kick locked into heavy head-nodding pocket
    if (s === 0 || s === 2 || s === 6 || s === 10 || (barStep >= 16 && s === 14)) {
      this.triggerKick(ctx, dest, hitTime, 138, 34, 0.25, s === 0 || s === 10 ? 1.12 : 0.88);
    }

    // Crisp layered clap-snare on 2 & 4 + tight ghost accents
    if (s === 4 || s === 12) {
      this.triggerBoomBapClapSnare(ctx, dest, hitTime, 0.46);
    } else if (s === 7 || s === 15) {
      this.triggerPulseClick(ctx, dest, hitTime, 980, 0.1);
    }

    // Crisp 16th street hats with subtle open-hat lift
    if (s % 2 === 0 || s === 11 || s === 15) {
      this.triggerHat(ctx, dest, hitTime, s === 6 || s === 14, s % 2 === 0 ? 0.72 : 0.4);
    }

    // Deep sub-bass groove (C minor street weight)
    const streetSub: Record<number, { freq: number; dur: number; glide?: number; level?: number }> = {
      0: { freq: 32.7, dur: 0.44, level: 0.72 }, // C1 deep sub
      2: { freq: 32.7, dur: 0.22, level: 0.56 },
      6: { freq: 38.89, dur: 0.3, level: 0.64 }, // Eb1
      10: { freq: 43.65, dur: 0.38, level: 0.68 }, // F1
      14: { freq: 49.0, dur: 0.22, level: 0.58 }, // G1
      16: { freq: 32.7, dur: 0.44, level: 0.72 }, // C1
      22: { freq: 51.91, dur: 0.3, level: 0.66 }, // Ab1
      26: { freq: 49.0, dur: 0.34, glide: 38.89, level: 0.68 }, // G1 -> Eb1
      30: { freq: 58.27, dur: 0.24, level: 0.6 }, // Bb1 turnaround
    };
    const sub = streetSub[barStep];
    if (sub) {
      this.triggerSaturated808Bass(
        ctx,
        dest,
        hitTime,
        sub.freq,
        sub.dur,
        sub.level ?? 0.64,
        sub.glide,
      );
    }

    // Gritty minor street chord stabs & rhythmic synth plucks
    const streetChords: Record<number, number[]> = {
      0: [130.81, 155.56, 196.0, 233.08], // Cm7
      10: [174.61, 207.65, 261.63, 311.13], // Fm7
      16: [130.81, 155.56, 196.0, 233.08], // Cm7
      26: [155.56, 196.0, 233.08, 293.66], // Ebmaj7/G
    };
    if (streetChords[barStep]) {
      this.triggerPadChord(ctx, dest, hitTime, streetChords[barStep], 0.28, 920, 0.11);
    }

    const streetHook: Record<number, number> = {
      2: 261.63, // C4
      6: 311.13, // Eb4
      12: 392.0, // G4
      18: 261.63, // C4
      22: 415.3, // Ab4
      28: 392.0, // G4
      30: 349.23, // F4
    };
    if (streetHook[barStep]) {
      this.triggerSynthPluck(ctx, dest, hitTime, streetHook[barStep], 0.2, 0.11, 'sawtooth');
    }
  }

  private scheduleBoomBapCardioBeat(
    ctx: AudioContext,
    dest: GainNode,
    now: number,
    stepIndex: number,
  ) {
    // 102 BPM energetic classic hip-hop drum & bassline rhythm for cardio pacing
    const barStep = stepIndex % 32;
    const s = stepIndex % 16;
    const hitTime = s % 2 === 1 ? now + 0.011 : now;

    // Energetic cardio boom-bap kick drive
    if (s === 0 || s === 3 || s === 8 || s === 10 || (barStep >= 16 && s === 13)) {
      this.triggerKick(ctx, dest, hitTime, 134, 36, 0.23, s === 0 || s === 8 ? 1.08 : 0.84);
      this.triggerSubBass(ctx, dest, hitTime, 55, 0.14, s === 0 || s === 8 ? 0.32 : 0.22);
    }

    // Snappy boom-bap snare on 2 & 4 + crisp ghost hits
    if (s === 4 || s === 12) {
      this.triggerSnare(ctx, dest, hitTime, 0.46, 0.13);
      this.triggerPulseClick(ctx, dest, hitTime, 1380, 0.1);
    } else if (s === 7 || s === 15) {
      this.triggerSnare(ctx, dest, hitTime, 0.15, 0.065);
    }

    // Lively 16th cardio hi-hat groove with open-hat turnaround
    if (s % 2 === 0 || s === 5 || s === 11 || s === 15) {
      this.triggerHat(ctx, dest, hitTime, s === 6 || s === 14, s % 2 === 0 ? 0.72 : 0.42);
    }

    // Energetic classic hip-hop walking bassline (A minor pentatonic groove)
    const cardioBass: Record<number, { freq: number; dur: number }> = {
      0: { freq: 55.0, dur: 0.34 }, // A1
      3: { freq: 55.0, dur: 0.19 },
      6: { freq: 65.41, dur: 0.22 }, // C2
      8: { freq: 73.42, dur: 0.24 }, // D2
      10: { freq: 82.41, dur: 0.3 }, // E2
      14: { freq: 65.41, dur: 0.18 }, // C2
      16: { freq: 55.0, dur: 0.34 }, // A1
      19: { freq: 82.41, dur: 0.2 }, // E2
      22: { freq: 73.42, dur: 0.22 }, // D2
      24: { freq: 65.41, dur: 0.24 }, // C2
      26: { freq: 49.0, dur: 0.3 }, // G1
      30: { freq: 55.0, dur: 0.2 }, // A1
    };
    const bassNote = cardioBass[barStep];
    if (bassNote) {
      this.triggerBass(ctx, dest, hitTime, bassNote.freq, bassNote.dur, 260, 0.36, true);
    }

    // Upbeat chopped hip-hop keys & bright cardio horn-style stabs
    const cardioChords: Record<number, number[]> = {
      0: [220.0, 261.63, 329.63, 392.0], // Am7
      8: [146.83, 220.0, 261.63, 349.23], // Dm7
      16: [174.61, 220.0, 261.63, 329.63], // Fmaj7
      26: [164.81, 196.0, 246.94, 293.66], // Em7
    };
    if (cardioChords[barStep]) {
      this.triggerPadChord(ctx, dest, hitTime, cardioChords[barStep], 0.24, 1100, 0.11);
    }

    const cardioRiff: Record<number, number> = {
      2: 440.0, // A4
      6: 523.25, // C5
      10: 659.25, // E5
      14: 587.33, // D5
      18: 440.0, // A4
      22: 523.25, // C5
      26: 493.88, // B4
      30: 587.33, // D5
    };
    if (cardioRiff[barStep]) {
      this.triggerCinematicPianoNote(ctx, dest, hitTime, cardioRiff[barStep], 0.18, 0.095);
    }
  }

  private schedulePowerBass(ctx: AudioContext, dest: GainNode, now: number, s: number) {
    // 100 BPM deep gym bass & half-time heavy groove
    if (s === 0 || s === 6 || s === 10) {
      this.triggerKick(ctx, dest, now, 108, 34, 0.29, 1.0);
    }
    if (s === 8) {
      this.triggerSnare(ctx, dest, now, 0.34);
    }
    if (s % 2 === 0) {
      this.triggerHat(ctx, dest, now, s === 4 || s === 12, 0.62);
    }

    const deepBass: Record<number, { freq: number; dur: number }> = {
      0: { freq: 55.0, dur: 0.36 }, // A1
      3: { freq: 55.0, dur: 0.22 },
      6: { freq: 49.0, dur: 0.28 }, // G1
      10: { freq: 43.65, dur: 0.32 }, // F1
      14: { freq: 49.0, dur: 0.2 }, // G1
    };
    const note = deepBass[s];
    if (note) {
      this.triggerBass(ctx, dest, now, note.freq, note.dur, 230, 0.42, true);
    }
  }

  private scheduleZenFlow(ctx: AudioContext, dest: GainNode, now: number, stepIndex: number) {
    // 75 BPM calm ambient pad for stretching & cool-down (triggers slowly over 32-step 2-bar cycle)
    const barStep = stepIndex % 32;
    const stepDurSec = 60 / this.bpm / 4;

    if (barStep === 0) {
      // Warm Fmaj9 pad
      this.triggerPadChord(ctx, dest, now, [174.61, 220.0, 261.63, 329.63], stepDurSec * 16);
    } else if (barStep === 16) {
      // Warm Cmaj9 pad
      this.triggerPadChord(ctx, dest, now, [130.81, 196.0, 246.94, 293.66], stepDurSec * 16);
    }

    // Gentle breath chimes
    const chimes: Record<number, number> = {
      4: 523.25,
      12: 659.25,
      20: 587.33,
      28: 440.0,
    };
    if (chimes[barStep]) {
      this.triggerZenChime(ctx, dest, now, chimes[barStep]);
    }
  }

  private scheduleMorningWakeup(ctx: AudioContext, dest: GainNode, now: number, stepIndex: number) {
    // 90 BPM uplifting warm-up melody & bright morning chords
    const barStep = stepIndex % 32;
    const s = stepIndex % 16;
    const stepDurSec = 60 / this.bpm / 4;

    if (s === 0 || s === 8) {
      this.triggerKick(ctx, dest, now, 112, 46, 0.18, 0.65);
    }
    if (s === 4 || s === 12) {
      this.triggerPulseClick(ctx, dest, now, 760, 0.11);
    }
    if (s % 2 === 1) {
      this.triggerHat(ctx, dest, now, false, 0.38);
    }

    if (barStep === 0) {
      // Uplifting Gmaj9 pad
      this.triggerPadChord(ctx, dest, now, [196.0, 246.94, 293.66, 369.99], stepDurSec * 16);
    } else if (barStep === 16) {
      // Uplifting Cmaj9 turnaround pad
      this.triggerPadChord(ctx, dest, now, [174.61, 220.0, 261.63, 329.63], stepDurSec * 16);
    }

    const morningMelody: Record<number, number> = {
      0: 392.0, // G4
      3: 440.0, // A4
      6: 493.88, // B4
      10: 587.33, // D5
      14: 493.88, // B4
      16: 523.25, // C5
      19: 587.33, // D5
      22: 659.25, // E5
      26: 783.99, // G5
      30: 659.25, // E5
    };
    if (morningMelody[barStep]) {
      this.triggerBrightBell(ctx, dest, now, morningMelody[barStep], 0.45);
    }
  }

  private scheduleStep() {
    if (!this.isPlaying || !this.ctx || !this.trackGain) return;
    const now = this.ctx.currentTime + 0.025;
    const s = this.step % 16;

    if (this.track === 'underground_hiphop') {
      this.scheduleUndergroundHipHop(this.ctx, this.trackGain, now, this.step);
    } else if (this.track === 'classic_hiphop') {
      this.scheduleClassicGymHipHop(this.ctx, this.trackGain, now, this.step);
    } else if (this.track === 'street_gym_hiphop') {
      this.scheduleStreetGymHipHop(this.ctx, this.trackGain, now, this.step);
    } else if (this.track === 'boombap_cardio_beat') {
      this.scheduleBoomBapCardioBeat(this.ctx, this.trackGain, now, this.step);
    } else if (this.track === 'power_bass') {
      this.schedulePowerBass(this.ctx, this.trackGain, now, s);
    } else if (this.track === 'morning_wakeup') {
      this.scheduleMorningWakeup(this.ctx, this.trackGain, now, this.step);
    } else {
      this.scheduleZenFlow(this.ctx, this.trackGain, now, this.step);
    }

    this.step = (this.step + 1) % 32;
  }

  setTrack(track: BeatTrackId) {
    const nextBpm = TRACK_BPM[track] ?? TRACK_BPM.underground_hiphop;
    const changed = track !== this.track || nextBpm !== this.bpm;
    this.track = track;
    this.bpm = nextBpm;
    if (changed && this.isPlaying) {
      if (this.ctx) {
        this.rotateTrackGain(this.ctx);
      }
      this.step = 0;
      this.scheduleStep();
      this.restartInterval();
    }
  }

  private restartInterval() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    const safeBpm = Number.isFinite(this.bpm) && this.bpm > 0 ? this.bpm : TRACK_BPM.underground_hiphop;
    const sixteenthMs = Math.max(40, Math.round((60 / safeBpm / 4) * 1000));
    this.timerId = window.setInterval(() => this.scheduleStep(), sixteenthMs);
  }

  start() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.masterGain) {
      const now = ctx.currentTime;
      const target = this.isDucked ? 0.045 : 0.24;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.setTargetAtTime(target, now, 0.04);
    }
    if (this.isPlaying) return;
    this.rotateTrackGain(ctx);
    this.isPlaying = true;
    this.step = 0;
    this.scheduleStep();
    this.restartInterval();
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx) {
      this.rotateTrackGain(this.ctx);
      if (this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.04);
      }
    }
  }

  setDucking(ducked: boolean) {
    this.isDucked = ducked;
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const target = ducked ? 0.045 : 0.24;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.08);
  }
}

export const workoutBeats = new WorkoutBeatsEngine();
