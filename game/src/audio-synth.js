// Synthesized sound: no audio files, just WebAudio oscillators.
// Card snap, hit thud, block clang, heal chime, victory arpeggio.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  play: () => tone(620, 0.09, 'triangle', 0.10, 240),
  hit: () => { tone(160, 0.16, 'sawtooth', 0.13, -90); tone(90, 0.2, 'square', 0.08, -40); },
  block: () => tone(880, 0.14, 'square', 0.06, -300),
  hurt: () => tone(220, 0.22, 'sawtooth', 0.12, -120),
  heal: () => { tone(523, 0.16, 'sine', 0.1); setTimeout(() => tone(784, 0.22, 'sine', 0.1), 90); },
  energy: () => tone(990, 0.12, 'triangle', 0.1, 300),
  draw: () => tone(440, 0.06, 'triangle', 0.05, 120),
  gold: () => { tone(1320, 0.1, 'square', 0.05); setTimeout(() => tone(1760, 0.14, 'square', 0.05), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.11), i * 120)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'sine', 0.11), i * 170)),
  click: () => tone(700, 0.05, 'triangle', 0.06),
};
