// Enemies of the Ashen Reliquary. Each has an intent pattern the player
// can read a turn ahead — attack (with the exact number), guard, buff,
// debuff or summon — so blocking, bursting or stalling is a real plan,
// not a guess. Patterns cycle with a seeded offset; elites and the boss
// hit harder and change phase at half health.
//
// Intent kinds: atk n | atkMulti n x hits | guard n | buff (strength)
// | debuff (weak/vulnerable on player) | emberSelfCleanse | summon id

export const ENEMIES = {
  cultist:  { name: 'Cinder Cultist', art: '🧙', hp: [42, 48],
              pattern: [{ k: 'buff', n: 2, label: 'Ritual' }, { k: 'atk', n: 9 }, { k: 'atk', n: 9 }, { k: 'atk', n: 12 }] },
  imp:      { name: 'Soot Imp', art: '👺', hp: [26, 32],
              pattern: [{ k: 'atk', n: 6 }, { k: 'atkMulti', n: 3, hits: 2 }, { k: 'debuff', n: 1, label: 'Soot in Eyes' }] },
  hound:    { name: 'Ash Hound', art: '🐺', hp: [34, 40],
              pattern: [{ k: 'atk', n: 8 }, { k: 'atk', n: 8 }, { k: 'guard', n: 8, label: 'Crouch' }, { k: 'atk', n: 14 }] },
  knight:   { name: 'Relic Knight', art: '♞', hp: [58, 66],
              pattern: [{ k: 'guard', n: 12, label: 'Raise Shield' }, { k: 'atk', n: 13 }, { k: 'atk', n: 13 }, { k: 'buff', n: 2, label: 'Oath' }] },
  widow:    { name: 'Glass Widow', art: '🕷️', hp: [38, 44],
              pattern: [{ k: 'debuff', n: 2, label: 'Web' }, { k: 'atkMulti', n: 4, hits: 3 }, { k: 'atk', n: 11 }] },
  golem:    { name: 'Furnace Golem', art: '🗿', hp: [72, 82],
              pattern: [{ k: 'atk', n: 10 }, { k: 'guard', n: 16, label: 'Slag Shell' }, { k: 'atk', n: 17 }, { k: 'atk', n: 10 }] },
  acolyte:  { name: 'Bell Acolyte', art: '🔔', hp: [30, 36],
              pattern: [{ k: 'summon', id: 'imp', label: 'Ring the Bell' }, { k: 'atk', n: 7 }, { k: 'guard', n: 10, label: 'Chime Guard' }] },
  // ---- elites ----
  sentinel: { name: 'ELITE · Brass Sentinel', art: '🤖', hp: [104, 112], elite: true,
              pattern: [{ k: 'atk', n: 14 }, { k: 'guard', n: 20, label: 'Fortify' }, { k: 'atkMulti', n: 6, hits: 3 }, { k: 'buff', n: 3, label: 'Overwind' }] },
  pyromancer:{ name: 'ELITE · Pyromancer', art: '🧝', hp: [88, 96], elite: true,
              pattern: [{ k: 'atkMulti', n: 5, hits: 2 }, { k: 'debuff', n: 2, label: 'Smoke Veil' }, { k: 'atk', n: 19 }, { k: 'guard', n: 12, label: 'Flame Ward' }] },
  // ---- boss ----
  saint:    { name: 'THE ASHEN SAINT', art: '👼', hp: [196, 196], boss: true,
              pattern: [{ k: 'atk', n: 16 }, { k: 'summon', id: 'cultist', label: 'Call the Faithful' },
                        { k: 'atkMulti', n: 7, hits: 3 }, { k: 'guard', n: 24, label: 'Halo of Ash' },
                        { k: 'buff', n: 3, label: 'Ascension' }, { k: 'atk', n: 24 }] },
};

export function intentLabel(intent, strength = 0) {
  const bonus = strength;
  switch (intent.k) {
    case 'atk': return { icon: '⚔️', text: `${intent.n + bonus}`, sub: 'attack', cls: '' };
    case 'atkMulti': return { icon: '⚔️', text: `${intent.n + bonus}×${intent.hits}`, sub: 'attack', cls: '' };
    case 'guard': return { icon: '🛡️', text: `${intent.n}`, sub: intent.label || 'guard', cls: 'guard' };
    case 'buff': return { icon: '⬆️', text: `+${intent.n} Str`, sub: intent.label || 'buff', cls: 'buff' };
    case 'debuff': return { icon: '🌫️', text: 'Debuff', sub: intent.label || '', cls: 'buff' };
    case 'summon': return { icon: '🔔', text: 'Summon', sub: intent.label || '', cls: 'buff' };
    default: return { icon: '❓', text: '?', sub: '', cls: '' };
  }
}

// Encounter tables by act depth: early rooms teach, late rooms test.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['saint'];
  if (kind === 'elite') return [rng.pick(['sentinel', 'pyromancer'])];
  const early = [['cultist'], ['imp', 'imp'], ['hound'], ['imp', 'cultist']];
  const mid = [['knight'], ['widow', 'imp'], ['hound', 'hound'], ['acolyte'], ['cultist', 'hound']];
  const late = [['golem'], ['knight', 'widow'], ['acolyte', 'hound'], ['golem', 'imp'], ['knight', 'cultist']];
  const table = floor <= 2 ? early : floor <= 5 ? mid : late;
  return rng.pick(table).slice();
}
