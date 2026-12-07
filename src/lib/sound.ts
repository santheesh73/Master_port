/**
 * Tiny synthesized UI sounds (Web Audio). No audio files are shipped:
 * every sound is generated at runtime, so there is nothing to license.
 * Respects the global sound toggle (off by default).
 */
import { useUI } from '@/store/ui';

export type SoundName =
  'tick' | 'key' | 'clunk' | 'fan' | 'pop' | 'whoosh' | 'success' | 'spindown';

let ctx: AudioContext | null = null;
function ac(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function blip(freq: number, dur: number, type: OscillatorType, gain: number, slideTo?: number) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + dur + 0.02);
}

function noise(dur: number, gain: number, filterFreq: number, rampUp = 0) {
  const c = ac();
  if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = filterFreq;
  const g = c.createGain();
  g.gain.setValueAtTime(rampUp ? 0.0001 : gain, c.currentTime);
  if (rampUp) g.gain.exponentialRampToValueAtTime(gain, c.currentTime + rampUp);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

export function play(name: SoundName) {
  if (!useUI.getState().sound) return;
  switch (name) {
    case 'tick':
      return blip(1800, 0.03, 'square', 0.02);
    case 'key':
      return noise(0.04, 0.12, 2600);
    case 'clunk':
      blip(140, 0.18, 'triangle', 0.25, 60);
      return noise(0.08, 0.2, 500);
    case 'fan':
      return noise(1.6, 0.08, 380, 0.5);
    case 'pop':
      return blip(520, 0.09, 'sine', 0.12, 880);
    case 'whoosh':
      return noise(0.5, 0.06, 900, 0.2);
    case 'spindown':
      blip(240, 1.3, 'sawtooth', 0.025, 38);
      return noise(1.3, 0.05, 300);
    case 'success':
      blip(660, 0.12, 'sine', 0.08);
      setTimeout(() => blip(990, 0.18, 'sine', 0.08), 90);
      return;
  }
}
