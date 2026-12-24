// The vale, heard: a slow string pad, birds by day, crickets by night,
// rain hush, hooves, sword and shard chimes. All synthesised, no files.

let ac = null, master = null, padTimer = 0, chordIdx = 0;
const CHORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 220, 261.6]];

export function startAudio() {
  if (ac) { ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
  } catch { ac = null; }
}
function tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), gain = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master); osc.start(t0); osc.stop(t0 + dur + 0.05);
}
function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = filterFreq;
  const gain = ac.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master); src.start(t0);
}

export const sfx = {
  step: () => noiseBurst(0.07, 0.05, 420),
  hoof: () => { noiseBurst(0.06, 0.09, 300); noiseBurst(0.06, 0.07, 260, 0.11); },
  swing: () => noiseBurst(0.16, 0.12, 1900),
  hit: () => { tone(160, 0.14, 'square', 0.07, 70); noiseBurst(0.1, 0.1, 700); },
  hurt: () => tone(300, 0.22, 'sawtooth', 0.07, 140),
  shard: () => { tone(1318, 0.5, 'sine', 0.11); tone(1760, 0.65, 'sine', 0.09, null, 0.09); tone(2637, 0.8, 'sine', 0.05, null, 0.18); },
  coin: () => { tone(1568, 0.16, 'square', 0.045); tone(2093, 0.3, 'square', 0.04, null, 0.07); },
  talk: () => tone(660, 0.12, 'triangle', 0.07, 880),
  quest: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.55, 'triangle', 0.1, null, i * 0.13)),
  beacon: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 1.1, 'triangle', 0.11, null, i * 0.16)),
  wolf: () => tone(420, 0.7, 'sawtooth', 0.035, 640),
  splash: () => noiseBurst(0.25, 0.07, 900),
};

export function updateAmbience(dt, dayT, weather) {
  if (!ac) return;
  padTimer -= dt;
  if (padTimer <= 0) {
    padTimer = 7;
    const chord = CHORDS[chordIdx++ % CHORDS.length];
    for (const f of chord) tone(f, 7.5, 'triangle', 0.028);
    tone(chord[0] / 2, 7.5, 'sine', 0.035);
  }
  const day = dayT > 0.28 && dayT < 0.74;
  if (day && weather === 'clear' && Math.random() < dt * 0.5) {
    const base = 2200 + Math.random() * 1400;
    tone(base, 0.14, 'sine', 0.03, base * 1.25);
    tone(base * 1.1, 0.12, 'sine', 0.025, base * 0.9, 0.16);
  }
  if (!day && Math.random() < dt * 2.2) tone(4200 + Math.random() * 600, 0.05, 'sine', 0.012);
  if (weather === 'rain' && Math.random() < dt * 6) noiseBurst(0.3, 0.02, 2400);
}
