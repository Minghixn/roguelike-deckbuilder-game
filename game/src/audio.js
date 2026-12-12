// TIDEWARDEN sound: tiny WebAudio synth — splashes, chimes and deep booms.
// Created lazily on the first user gesture so browsers never block it.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", vol = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = filterFreq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, "triangle", 0.10); },
  card() { noiseBurst(0.12, 0.10, 2600); tone(880, 0.09, "triangle", 0.07, 1320); },
  draw() { noiseBurst(0.09, 0.06, 3400); },
  hit() { noiseBurst(0.16, 0.22, 900); tone(160, 0.18, "square", 0.10, 70); },
  bigHit() { noiseBurst(0.3, 0.3, 650); tone(96, 0.4, "sawtooth", 0.14, 44); },
  block() { tone(320, 0.14, "triangle", 0.14, 210); noiseBurst(0.08, 0.08, 1800); },
  hurt() { tone(220, 0.22, "sawtooth", 0.12, 110); },
  heal() { tone(523, 0.22, "sine", 0.12); tone(784, 0.3, "sine", 0.12, null, 0.1); },
  gold() { tone(1318, 0.12, "triangle", 0.12); tone(1760, 0.2, "triangle", 0.12, null, 0.08); },
  venom() { tone(392, 0.25, "sine", 0.11, 196); },
  power() { tone(392, 0.3, "triangle", 0.13); tone(587, 0.34, "triangle", 0.13, null, 0.09); tone(880, 0.4, "triangle", 0.11, null, 0.18); },
  death() { tone(330, 0.5, "sawtooth", 0.12, 55); noiseBurst(0.45, 0.16, 500, 0.05); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, "triangle", 0.14, null, i * 0.14)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, "sine", 0.13, null, i * 0.18)); },
  turn() { tone(494, 0.12, "triangle", 0.09); tone(740, 0.16, "triangle", 0.09, null, 0.07); },
};
