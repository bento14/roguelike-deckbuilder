/* seeded-rng.js — deterministic RNG so ?seed= replays the same run */
'use strict';
window.AR = window.AR || {};

AR.makeRng = function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => { // mulberry32
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
  };
};

AR.seedFromUrl = function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  const raw = q.get('seed');
  if (raw !== null && raw !== '') {
    let h = 2166136261;
    for (const ch of raw) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  return (Math.random() * 0xffffffff) >>> 0;
};
