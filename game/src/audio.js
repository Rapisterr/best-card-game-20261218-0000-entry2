// Original WebAudio synth: gavel knocks, card flips, chime arpeggios. No audio files.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.16, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, gain = 0.12, when = 0, freq = 1800) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  toggleMute() { muted = !muted; return muted; },
  isMuted() { return muted; },
  deal() { noiseBurst(0.09, 0.08, 0, 2400); },
  pick() { tone(660, 0.09, "triangle", 0.1); },
  commit() { noiseBurst(0.07, 0.14, 0, 900); tone(180, 0.12, "sine", 0.18); },
  reveal() { noiseBurst(0.16, 0.16, 0, 1600); tone(520, 0.22, "triangle", 0.12, 0, 880); },
  gavel() { tone(140, 0.1, "square", 0.12); tone(140, 0.1, "square", 0.12, 0.16); tone(140, 0.16, "square", 0.14, 0.32); },
  winLot() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, "triangle", 0.14, i * 0.09)); },
  loseLot() { [392, 330, 262].forEach((f, i) => tone(f, 0.32, "triangle", 0.12, i * 0.11)); },
  tie() { tone(440, 0.2, "sine", 0.13); tone(466, 0.26, "sine", 0.13, 0.05); },
  burn() { noiseBurst(0.4, 0.1, 0, 600); },
  fanfare() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.55, "triangle", 0.15, i * 0.12)); },
  dirge() { [440, 415, 349, 262].forEach((f, i) => tone(f, 0.6, "sine", 0.14, i * 0.2)); },
};
