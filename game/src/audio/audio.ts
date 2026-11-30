/**
 * All sound is synthesised with Web Audio, so the game ships no audio files,
 * works offline, and every sound is original.
 */
import { getSave } from "../state/save";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let musicTimer: number | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
  }
  return ctx;
}

/** Browsers (and Android WebView) only allow sound after a tap. Call on the first tap. */
export function unlockAudio() {
  const c = ac();
  if (c && c.state === "suspended") void c.resume();
}

function tone(freq: number, dur: number, opts: { type?: OscillatorType; vol?: number; at?: number; slideTo?: number } = {}) {
  const c = ac();
  if (!c || !master || !getSave().settings.sfx) return;
  const t0 = c.currentTime + (opts.at ?? 0);
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = opts.type ?? "sine";
  o.frequency.setValueAtTime(freq, t0);
  if (opts.slideTo) o.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(opts.vol ?? 0.25, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

function noise(dur: number, opts: { vol?: number; at?: number; freq?: number } = {}) {
  const c = ac();
  if (!c || !master || !getSave().settings.sfx) return;
  const t0 = c.currentTime + (opts.at ?? 0);
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = opts.freq ?? 900;
  const g = c.createGain();
  g.gain.value = opts.vol ?? 0.4;
  src.connect(f).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  tap: () => tone(660, 0.08, { type: "triangle", vol: 0.15 }),
  pop: () => tone(520, 0.12, { type: "sine", vol: 0.2, slideTo: 900 }),
  success: () => {
    tone(523, 0.14, { type: "triangle" });
    tone(659, 0.14, { type: "triangle", at: 0.1 });
    tone(784, 0.28, { type: "triangle", at: 0.2 });
  },
  fanfare: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, { type: "triangle", at: i * 0.12, vol: 0.22 }));
    tone(1319, 0.6, { type: "sine", at: 0.5, vol: 0.18 });
  },
  star: (i = 0) => tone(880 + i * 220, 0.3, { type: "sine", vol: 0.2, slideTo: 1760 + i * 220 }),
  oops: () => tone(330, 0.25, { type: "sine", vol: 0.18, slideTo: 220 }),
  boing: () => tone(180, 0.35, { type: "sine", vol: 0.25, slideTo: 520 }),
  whoosh: () => noise(0.5, { vol: 0.25, freq: 1800 }),
  thud: () => {
    noise(0.35, { vol: 0.6, freq: 400 });
    tone(90, 0.3, { type: "sine", vol: 0.35, slideTo: 40 });
  },
  shutter: () => {
    noise(0.06, { vol: 0.4, freq: 5000 });
    noise(0.06, { vol: 0.3, freq: 3000, at: 0.08 });
  },
  beep: () => {
    tone(1200, 0.06, { type: "square", vol: 0.06 });
    tone(1600, 0.06, { type: "square", vol: 0.06, at: 0.08 });
  },
  thrust: () => noise(0.12, { vol: 0.15, freq: 700 }),
  sparkle: () => [1568, 2093, 2637].forEach((f, i) => tone(f, 0.15, { at: i * 0.05, vol: 0.08 })),
};

/** A soft, slowly changing space pad. Original, generated chord loop. */
export function startMusic() {
  const c = ac();
  if (!c || !master || musicTimer !== null) return;
  musicGain = c.createGain();
  musicGain.gain.value = 0;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  musicGain.connect(filter).connect(master);
  const chords = [
    [261.6, 329.6, 392.0, 493.9],
    [220.0, 261.6, 329.6, 392.0],
    [174.6, 220.0, 261.6, 329.6],
    [196.0, 246.9, 293.7, 392.0],
  ];
  let i = 0;
  const play = () => {
    if (!ctx || !musicGain) return;
    const on = getSave().settings.music;
    musicGain.gain.setTargetAtTime(on ? 0.05 : 0, ctx.currentTime, 0.5);
    const t0 = ctx.currentTime;
    chords[i % chords.length].forEach((f, k) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = k === 0 ? "sine" : "triangle";
      o.frequency.value = f / (k === 0 ? 2 : 1);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.5, t0 + 1.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 6.5);
      o.connect(g).connect(musicGain!);
      o.start(t0);
      o.stop(t0 + 7);
    });
    // a few twinkles on top
    for (let n = 0; n < 3; n++) {
      const f = chords[i % chords.length][n % 4] * 4;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const at = t0 + 0.8 + n * 1.6 + Math.random() * 0.4;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.12, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 1.2);
      o.connect(g).connect(musicGain);
      o.start(at);
      o.stop(at + 1.3);
    }
    i++;
  };
  play();
  musicTimer = window.setInterval(play, 6000);
}

export function refreshMusic() {
  if (ctx && musicGain) musicGain.gain.setTargetAtTime(getSave().settings.music ? 0.05 : 0, ctx.currentTime, 0.3);
}

// ---------- Voice ----------
// Placeholder narration with the device's speech engine until real actors record the lines.
// Captions are always on, so nothing depends on voice being available.

export type Speaker = "luna" | "nova" | "narrator" | "kid";

const voiceStyle: Record<Speaker, { pitch: number; rate: number }> = {
  luna: { pitch: 1.35, rate: 0.98 },
  nova: { pitch: 1.9, rate: 1.05 },
  narrator: { pitch: 1.0, rate: 0.95 },
  kid: { pitch: 1.3, rate: 1.0 },
};

let cachedVoice: SpeechSynthesisVoice | null | undefined;
function pickVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice !== undefined) return cachedVoice;
  const voices = window.speechSynthesis?.getVoices() ?? [];
  if (!voices.length) return null;
  cachedVoice =
    voices.find((v) => /en[-_](GB|US)/i.test(v.lang) && /female|samantha|zira|google uk english female/i.test(v.name)) ??
    voices.find((v) => /^en/i.test(v.lang)) ??
    null;
  return cachedVoice;
}

export function voiceAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, who: Speaker, onEnd?: () => void): () => void {
  if (!voiceAvailable() || !getSave().settings.voice) {
    onEnd?.();
    return () => {};
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[*_]/g, ""));
  const v = pickVoice();
  if (v) u.voice = v;
  u.lang = v?.lang ?? "en-US";
  u.pitch = voiceStyle[who].pitch;
  u.rate = voiceStyle[who].rate;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    onEnd?.();
  };
  u.onend = finish;
  u.onerror = finish;
  synth.speak(u);
  return () => {
    done = true;
    synth.cancel();
  };
}

export function stopSpeaking() {
  if (voiceAvailable()) window.speechSynthesis.cancel();
}
