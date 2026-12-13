// Lantern Tide's sound: water, plucks and splashes, all synthesised.
// No audio files — a few oscillators and filtered noise, started on first input.

let ac = null, master = null, muted = false;

export function wakeAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain();
    master.gain.value = 0.5;
    master.connect(ac.destination);
    // gentle water: looped filtered noise, breathing slowly
    const len = ac.sampleRate * 2;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; ch[i] = last * 3.2; }
    const src = ac.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filt = ac.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 420;
    const g = ac.createGain(); g.gain.value = 0.16;
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.13;
    const lfoG = ac.createGain(); lfoG.gain.value = 0.07;
    lfo.connect(lfoG); lfoG.connect(g.gain);
    src.connect(filt); filt.connect(g); g.connect(master);
    src.start(); lfo.start();
  } catch (e) { /* silence is also a kind of evening */ }
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, freq, vol) {
  if (!ac || muted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filt = ac.createBiquadFilter();
  filt.type = 'bandpass'; filt.frequency.value = freq; filt.Q.value = 0.8;
  const g = ac.createGain(); g.gain.value = vol;
  src.connect(filt); filt.connect(g); g.connect(master);
  src.start();
}

export const sfx = {
  cast()   { noiseBurst(0.35, 1400, 0.12); tone(660, 0.3, 'sine', 0.05, 1180); },
  plop()   { tone(320, 0.22, 'sine', 0.22, 90); noiseBurst(0.18, 700, 0.14); },
  nibble() { tone(880, 0.09, 'triangle', 0.1); },
  strike() { noiseBurst(0.4, 900, 0.3); tone(220, 0.35, 'triangle', 0.2, 440); },
  reelTick() { tone(1500 + Math.random() * 500, 0.04, 'square', 0.03); },
  strain() { tone(140, 0.3, 'sawtooth', 0.06, 110); },
  snap()   { noiseBurst(0.12, 2600, 0.3); tone(900, 0.4, 'sine', 0.14, 180); },
  escape() { noiseBurst(0.5, 600, 0.2); tone(520, 0.5, 'sine', 0.1, 240); },
  caught(rare) {
    const base = rare === 'LEGENDARY' ? [523, 659, 784, 1046, 1318]
      : rare === 'RARE' ? [523, 659, 784, 1046] : [659, 784, 988];
    base.forEach((f, i) => tone(f, 0.55, 'triangle', 0.16, null, i * 0.11));
    noiseBurst(0.45, 800, 0.22);
  },
  coin()   { tone(1318, 0.16, 'square', 0.07); tone(1760, 0.3, 'square', 0.07, null, 0.09); },
  buy()    { tone(784, 0.2, 'triangle', 0.16); tone(1174, 0.35, 'triangle', 0.16, null, 0.1); },
  denied() { tone(196, 0.3, 'triangle', 0.14, 147); },
};
