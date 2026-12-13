// All sound is synthesized with WebAudio oscillators and filtered noise —
// no audio files, nothing fetched. The context starts on the first user
// gesture, as browsers require; M toggles mute.
let ctx = null;
let master = null;
let muted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export const isMuted = () => muted;

function tone(freq, dur, { type = 'sine', gain = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.18, freq = 900, q = 0.7, delay = 0, sweepTo = null } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, t0);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  cast: () => noise(0.45, { gain: 0.12, freq: 500, sweepTo: 1800, q: 2 }),
  splash: (big = false) => noise(big ? 0.5 : 0.28, { gain: big ? 0.3 : 0.16, freq: big ? 700 : 1100, sweepTo: 300 }),
  nibble: () => tone(620, 0.09, { type: 'triangle', gain: 0.08 }),
  bite: () => { tone(988, 0.16, { type: 'triangle', gain: 0.22 }); tone(1319, 0.22, { type: 'triangle', gain: 0.2, delay: 0.09 }); },
  hook: () => { noise(0.2, { gain: 0.2, freq: 1400, sweepTo: 500 }); tone(330, 0.18, { type: 'triangle', gain: 0.14, slideTo: 520 }); },
  reelClick: () => tone(1500 + Math.random() * 500, 0.03, { type: 'square', gain: 0.025 }),
  surge: () => tone(196, 0.4, { type: 'sawtooth', gain: 0.07, slideTo: 147 }),
  strain: () => tone(880, 0.12, { type: 'triangle', gain: 0.06, slideTo: 1175 }),
  snap: () => { noise(0.16, { gain: 0.3, freq: 2600, q: 4 }); tone(220, 0.35, { gain: 0.14, slideTo: 70 }); },
  escape: () => tone(520, 0.4, { type: 'triangle', gain: 0.12, slideTo: 240 }),
  coin: () => { tone(1319, 0.1, { type: 'square', gain: 0.06 }); tone(1760, 0.18, { type: 'square', gain: 0.06, delay: 0.07 }); },
  buy: () => { sfx.coin(); tone(1047, 0.2, { type: 'triangle', gain: 0.12, delay: 0.12 }); },
  denied: () => tone(185, 0.22, { type: 'triangle', gain: 0.12, slideTo: 155 }),
  catchJingle: (tier = 0) => {
    const base = [523, 659, 784, 1047, 1319];
    const notes = tier >= 3 ? base : base.slice(0, 3 + Math.min(tier, 1));
    notes.forEach((f, i) => tone(f, 0.34, { type: 'triangle', gain: 0.16, delay: i * 0.11 }));
    if (tier >= 4) tone(1568, 0.6, { type: 'triangle', gain: 0.16, delay: 0.55 });
  },
  dawn: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.5, { type: 'sine', gain: 0.12, delay: i * 0.16 })),
  ui: () => tone(740, 0.07, { type: 'triangle', gain: 0.07 }),
};
