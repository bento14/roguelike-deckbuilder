// Card pool for Ashen Reliquary. Every card is data: cost, type, rarity,
// target and a list of effects the combat engine interprets. Combos come
// from the effect vocabulary — Ember (burn over time), Vulnerable, Weak,
// Strength, Block that carries, draw, energy, exhaust synergies — so a
// deck can be built around fire, guard, or tempo and each run differs.
//
// Effect kinds: dmg, dmgAll, block, draw, energy, strength, dexterity,
// vulnerable, weak, ember (on enemy), emberAll, heal, gold, exhaustHand,
// retainBlock (power), emberBonus (power), thorns (power), cardsNextTurn.

export const CARDS = {
  // ---- starting deck ----
  strike:   { name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', art: '🗡️', target: 'enemy',
              text: 'Deal <b>7</b> damage.', fx: [{ k: 'dmg', n: 7 }] },
  guard:    { name: 'Ashen Guard', cost: 1, type: 'skill', rarity: 'starter', art: '🛡️', target: 'self',
              text: 'Gain <b>6</b> Block.', fx: [{ k: 'block', n: 6 }] },
  kindle:   { name: 'Kindle', cost: 1, type: 'attack', rarity: 'starter', art: '🔥', target: 'enemy',
              text: 'Deal <b>4</b> damage. Apply <b>3 Ember</b>.', fx: [{ k: 'dmg', n: 4 }, { k: 'ember', n: 3 }] },
  // ---- commons ----
  twin:     { name: 'Twin Cinders', cost: 1, type: 'attack', rarity: 'common', art: '✨', target: 'enemy',
              text: 'Deal <b>4</b> damage twice.', fx: [{ k: 'dmg', n: 4 }, { k: 'dmg', n: 4 }] },
  sweep:    { name: 'Cinder Sweep', cost: 1, type: 'attack', rarity: 'common', art: '🌪️', target: 'all',
              text: 'Deal <b>5</b> damage to <b>ALL</b> enemies.', fx: [{ k: 'dmgAll', n: 5 }] },
  brace:    { name: 'Brace', cost: 1, type: 'skill', rarity: 'common', art: '🧱', target: 'self',
              text: 'Gain <b>9</b> Block.', fx: [{ k: 'block', n: 9 }] },
  insight:  { name: 'Relic Insight', cost: 1, type: 'skill', rarity: 'common', art: '👁️', target: 'self',
              text: 'Draw <b>2</b> cards.', fx: [{ k: 'draw', n: 2 }] },
  jab:      { name: 'Soot Jab', cost: 0, type: 'attack', rarity: 'common', art: '👊', target: 'enemy',
              text: 'Deal <b>4</b> damage. Draw <b>1</b>.', fx: [{ k: 'dmg', n: 4 }, { k: 'draw', n: 1 }] },
  hexweak:  { name: 'Smother', cost: 1, type: 'skill', rarity: 'common', art: '🌫️', target: 'enemy',
              text: 'Apply <b>2 Weak</b>. Gain <b>4</b> Block.', fx: [{ k: 'weak', n: 2 }, { k: 'block', n: 4 }] },
  crack:    { name: 'Crack the Shell', cost: 1, type: 'attack', rarity: 'common', art: '💥', target: 'enemy',
              text: 'Deal <b>6</b> damage. Apply <b>2 Vulnerable</b>.', fx: [{ k: 'dmg', n: 6 }, { k: 'vulnerable', n: 2 }] },
  stoke:    { name: 'Stoke the Coals', cost: 1, type: 'skill', rarity: 'common', art: '🪵', target: 'self',
              text: 'Gain <b>2</b> Energy. <i>Exhaust.</i>', exhaust: true, fx: [{ k: 'energy', n: 2 }] },
  // ---- uncommons ----
  pyre:     { name: 'Pyre Lance', cost: 2, type: 'attack', rarity: 'uncommon', art: '🔱', target: 'enemy',
              text: 'Deal <b>14</b> damage. Apply <b>4 Ember</b>.', fx: [{ k: 'dmg', n: 14 }, { k: 'ember', n: 4 }] },
  aegis:    { name: 'Reliquary Aegis', cost: 2, type: 'skill', rarity: 'uncommon', art: '🏺', target: 'self',
              text: 'Gain <b>14</b> Block. Draw <b>1</b>.', fx: [{ k: 'block', n: 14 }, { k: 'draw', n: 1 }] },
  furnace:  { name: 'Living Furnace', cost: 1, type: 'power', rarity: 'uncommon', art: '♨️', target: 'self',
              text: '<b>Power:</b> Ember deals <b>+2</b> damage.', fx: [{ k: 'emberBonus', n: 2 }] },
  bulwark:  { name: 'Bulwark Oath', cost: 1, type: 'power', rarity: 'uncommon', art: '🏰', target: 'self',
              text: '<b>Power:</b> Block no longer expires.', fx: [{ k: 'retainBlock', n: 1 }] },
  thornmail:{ name: 'Thornmail Vest', cost: 1, type: 'power', rarity: 'uncommon', art: '🌵', target: 'self',
              text: '<b>Power:</b> Attackers take <b>4</b> damage.', fx: [{ k: 'thorns', n: 4 }] },
  flurry:   { name: 'Ash Flurry', cost: 1, type: 'attack', rarity: 'uncommon', art: '🌀', target: 'enemy',
              text: 'Deal <b>3</b> damage <b>3</b> times.', fx: [{ k: 'dmg', n: 3 }, { k: 'dmg', n: 3 }, { k: 'dmg', n: 3 }] },
  siphon:   { name: 'Siphon Warmth', cost: 1, type: 'attack', rarity: 'uncommon', art: '🩸', target: 'enemy',
              text: 'Deal <b>8</b> damage. Heal <b>4</b>.', fx: [{ k: 'dmg', n: 8 }, { k: 'heal', n: 4 }] },
  gambit:   { name: "Pilgrim's Gambit", cost: 0, type: 'skill', rarity: 'uncommon', art: '🎲', target: 'self',
              text: 'Draw <b>3</b>. Exhaust a random card in hand.', fx: [{ k: 'draw', n: 3 }, { k: 'exhaustHand', n: 1 }] },
  might:    { name: 'Kindled Might', cost: 1, type: 'power', rarity: 'uncommon', art: '💪', target: 'self',
              text: '<b>Power:</b> Gain <b>2 Strength</b>.', fx: [{ k: 'strength', n: 2 }] },
  footwork: { name: 'Smoke Footwork', cost: 1, type: 'power', rarity: 'uncommon', art: '👣', target: 'self',
              text: '<b>Power:</b> Gain <b>2 Dexterity</b>.', fx: [{ k: 'dexterity', n: 2 }] },
  // ---- rares ----
  nova:     { name: 'Reliquary Nova', cost: 3, type: 'attack', rarity: 'rare', art: '☀️', target: 'all',
              text: 'Deal <b>18</b> damage to <b>ALL</b>. Apply <b>5 Ember</b> to ALL.',
              fx: [{ k: 'dmgAll', n: 18 }, { k: 'emberAll', n: 5 }] },
  execution:{ name: 'Last Rite', cost: 2, type: 'attack', rarity: 'rare', art: '⚰️', target: 'enemy',
              text: 'Deal <b>22</b> damage. <b>+10</b> if target is Vulnerable.', fx: [{ k: 'dmg', n: 22 }, { k: 'dmgIfVuln', n: 10 }] },
  secondwind:{ name: 'Second Wind', cost: 2, type: 'skill', rarity: 'rare', art: '🌬️', target: 'self',
              text: 'Gain <b>3</b> Energy. Draw <b>3</b>. <i>Exhaust.</i>', exhaust: true,
              fx: [{ k: 'energy', n: 3 }, { k: 'draw', n: 3 }] },
  phoenix:  { name: 'Phoenix Heart', cost: 2, type: 'power', rarity: 'rare', art: '🐦‍🔥', target: 'self',
              text: '<b>Power:</b> At turn start, draw <b>+1</b> and gain <b>6</b> Block.',
              fx: [{ k: 'cardsNextTurn', n: 1 }, { k: 'blockPerTurn', n: 6 }] },
  cataclysm:{ name: 'Cataclysm Brand', cost: 2, type: 'skill', rarity: 'rare', art: '🌋', target: 'all',
              text: 'Apply <b>8 Ember</b> and <b>2 Vulnerable</b> to <b>ALL</b> enemies.',
              fx: [{ k: 'emberAll', n: 8 }, { k: 'vulnerableAll', n: 2 }] },
  bastion:  { name: 'Bastion of Saints', cost: 3, type: 'skill', rarity: 'rare', art: '⛪', target: 'self',
              text: 'Gain <b>28</b> Block. Heal <b>6</b>.', fx: [{ k: 'block', n: 28 }, { k: 'heal', n: 6 }] },
};

export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'kindle', 'kindle', 'insight'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// A card instance in a deck: { id, up } — up = upgraded at a rest site
// (+damage/block numbers, shown with a + and brighter frame).
export const makeCard = (id, up = false) => ({ id, up });
export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return base;
  const fx = base.fx.map((f) => ({ ...f, n: ['dmg', 'dmgAll', 'block', 'ember', 'emberAll', 'heal'].includes(f.k) ? f.n + 3 : f.n }));
  return { ...base, name: base.name + '+', fx,
    text: base.text.replace(/<b>(\d+)<\/b>/g, (m, n) => `<b>${+n + 3}</b>`) };
}

export const RELICS = [
  { id: 'lantern', art: '🏮', name: 'Pilgrim Lantern', text: 'Start each combat with +1 Energy on turn 1.' },
  { id: 'anvil', art: '⚒️', name: 'Pocket Anvil', text: 'Start each combat with 8 Block.' },
  { id: 'vial', art: '🧪', name: 'Ember Vial', text: 'Enemies start combat with 3 Ember.' },
  { id: 'coin', art: '🪙', name: "Saint's Coin", text: 'Gain 25% more gold.' },
  { id: 'feather', art: '🪶', name: 'Ash Feather', text: 'Draw +1 card on turn 1.' },
  { id: 'heart', art: '❤️', name: 'Relic Heart', text: '+12 Max HP, heal 12.' },
  { id: 'blade', art: '🗡️', name: 'Notched Blade', text: 'Start each combat with 1 Strength.' },
  { id: 'boots', art: '🥾', name: 'Pilgrim Boots', text: 'Rest sites also let you upgrade.' },
];
export const POTIONS = [
  { id: 'fire', art: '🔥', name: 'Fire Potion', text: 'Deal 20 damage to an enemy.' },
  { id: 'block', art: '🧊', name: 'Stone Potion', text: 'Gain 14 Block.' },
  { id: 'energy', art: '⚡', name: 'Spark Potion', text: 'Gain 2 Energy.' },
  { id: 'heal', art: '💚', name: 'Mending Draught', text: 'Heal 14 HP.' },
];
