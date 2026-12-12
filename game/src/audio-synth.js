/* audio-synth.js — tiny WebAudio synth: no audio files, all oscillators */
'use strict';

AR.sfx = (() => {
  let ctx = null;
  const ensure = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* silent */ } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  function tone(freq, dur, type, gain, slideTo) {
    const ac = ensure(); if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start(); o.stop(ac.currentTime + dur);
  }
  return {
    unlock: ensure,
    card: () => tone(620, 0.09, 'triangle', 0.12, 880),
    hit: () => tone(180, 0.14, 'sawtooth', 0.16, 70),
    block: () => tone(320, 0.12, 'square', 0.08, 240),
    burn: () => tone(900, 0.2, 'sawtooth', 0.05, 1400),
    hurt: () => tone(140, 0.22, 'sawtooth', 0.18, 60),
    coin: () => { tone(1320, 0.08, 'sine', 0.12); setTimeout(() => tone(1760, 0.14, 'sine', 0.12), 70); },
    heal: () => tone(520, 0.3, 'sine', 0.12, 780),
    win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.14), i * 130)),
    lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.14), i * 170)),
    turn: () => tone(440, 0.1, 'triangle', 0.1, 554),
  };
})();
