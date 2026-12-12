/* cards-data.js — every card, relic and potion in the reliquary.
   fx keys the engine understands: dmg, hits, aoe, block, draw, ember, weak,
   vuln, energy, heal, str, dex, exhaust, lifesteal, execute (bonus vs
   Vulnerable), power {emberBonus|retain|thorns|perTurnDraw|perTurnEnergy}. */
'use strict';

AR.CARDS = {
  // ---- starter deck ----
  cinder_strike: { name: 'Cinder Strike', cost: 1, type: 'attack', rarity: 'starter', art: '🗡️',
    text: 'Deal 6 damage.', fx: { dmg: 6 }, up: { text: 'Deal 9 damage.', fx: { dmg: 9 } } },
  ash_guard: { name: 'Ash Guard', cost: 1, type: 'skill', rarity: 'starter', art: '🛡️',
    text: 'Gain 5 Block.', fx: { block: 5 }, up: { text: 'Gain 8 Block.', fx: { block: 8 } } },
  kindle: { name: 'Kindle', cost: 1, type: 'attack', rarity: 'starter', art: '🔥',
    text: 'Deal 4 damage. Apply 3 Ember.', fx: { dmg: 4, ember: 3 },
    up: { text: 'Deal 6 damage. Apply 4 Ember.', fx: { dmg: 6, ember: 4 } } },
  // ---- commons ----
  twin_fangs: { name: 'Twin Fangs', cost: 1, type: 'attack', rarity: 'common', art: '🦷',
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 }, up: { text: 'Deal 5 damage twice.', fx: { dmg: 5, hits: 2 } } },
  sweeping_ash: { name: 'Sweeping Ash', cost: 1, type: 'attack', rarity: 'common', art: '🌪️',
    text: 'Deal 5 damage to ALL enemies.', fx: { dmg: 5, aoe: 1 }, up: { text: 'Deal 8 damage to ALL enemies.', fx: { dmg: 8, aoe: 1 } } },
  stone_veil: { name: 'Stone Veil', cost: 1, type: 'skill', rarity: 'common', art: '🧱',
    text: 'Gain 8 Block.', fx: { block: 8 }, up: { text: 'Gain 11 Block.', fx: { block: 11 } } },
  quick_hands: { name: 'Quick Hands', cost: 0, type: 'skill', rarity: 'common', art: '🃏',
    text: 'Draw 2 cards. Exhaust.', fx: { draw: 2, exhaust: 1 }, up: { text: 'Draw 3 cards. Exhaust.', fx: { draw: 3, exhaust: 1 } } },
  sap_strength: { name: 'Sap Strength', cost: 1, type: 'skill', rarity: 'common', art: '🥀',
    text: 'Apply 2 Weak. Draw 1 card.', fx: { weak: 2, draw: 1 }, up: { text: 'Apply 3 Weak. Draw 1 card.', fx: { weak: 3, draw: 1 } } },
  crack_armor: { name: 'Crack Armor', cost: 1, type: 'skill', rarity: 'common', art: '🔨',
    text: 'Apply 2 Vulnerable.', fx: { vuln: 2 }, up: { cost: 0, text: 'Apply 2 Vulnerable.', fx: { vuln: 2 } } },
  ember_toss: { name: 'Ember Toss', cost: 0, type: 'attack', rarity: 'common', art: '✨',
    text: 'Deal 3 damage. Apply 2 Ember.', fx: { dmg: 3, ember: 2 }, up: { text: 'Deal 5 damage. Apply 3 Ember.', fx: { dmg: 5, ember: 3 } } },
  stoke: { name: 'Stoke', cost: 0, type: 'skill', rarity: 'common', art: '♨️',
    text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: 1 }, up: { text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: 1 } } },
  shield_bash: { name: 'Shield Bash', cost: 1, type: 'attack', rarity: 'common', art: '💥',
    text: 'Deal 7 damage. Gain 4 Block.', fx: { dmg: 7, block: 4 }, up: { text: 'Deal 10 damage. Gain 6 Block.', fx: { dmg: 10, block: 6 } } },
  // ---- uncommons ----
  pyre_blade: { name: 'Pyre Blade', cost: 2, type: 'attack', rarity: 'uncommon', art: '⚔️',
    text: 'Deal 14 damage. Apply 4 Ember.', fx: { dmg: 14, ember: 4 }, up: { text: 'Deal 19 damage. Apply 5 Ember.', fx: { dmg: 19, ember: 5 } } },
  bastion: { name: 'Bastion', cost: 2, type: 'skill', rarity: 'uncommon', art: '🏰',
    text: 'Gain 14 Block. Draw 1 card.', fx: { block: 14, draw: 1 }, up: { text: 'Gain 18 Block. Draw 2 cards.', fx: { block: 18, draw: 2 } } },
  furnace_heart: { name: 'Furnace Heart', cost: 1, type: 'power', rarity: 'uncommon', art: '❤️‍🔥',
    text: 'Power: your Ember burns for +2.', fx: { power: { emberBonus: 2 } }, up: { text: 'Power: your Ember burns for +3.', fx: { power: { emberBonus: 3 } } } },
  iron_patience: { name: 'Iron Patience', cost: 1, type: 'power', rarity: 'uncommon', art: '⏳',
    text: 'Power: keep half your Block each turn.', fx: { power: { retain: 1 } }, up: { cost: 0, text: 'Power: keep half your Block each turn.', fx: { power: { retain: 1 } } } },
  thorn_shroud: { name: 'Thorn Shroud', cost: 1, type: 'power', rarity: 'uncommon', art: '🌵',
    text: 'Power: attackers take 3 damage.', fx: { power: { thorns: 3 } }, up: { text: 'Power: attackers take 5 damage.', fx: { power: { thorns: 5 } } } },
  war_drum: { name: 'War Drum', cost: 1, type: 'skill', rarity: 'uncommon', art: '🥁',
    text: 'Gain 2 Strength.', fx: { str: 2 }, up: { text: 'Gain 3 Strength.', fx: { str: 3 } } },
  pilgrim_step: { name: 'Pilgrim Step', cost: 1, type: 'skill', rarity: 'uncommon', art: '👣',
    text: 'Gain 2 Dexterity.', fx: { dex: 2 }, up: { text: 'Gain 3 Dexterity.', fx: { dex: 3 } } },
  leech_brand: { name: 'Leech Brand', cost: 1, type: 'attack', rarity: 'uncommon', art: '🩸',
    text: 'Deal 8 damage. Heal for the damage dealt.', fx: { dmg: 8, lifesteal: 1 }, up: { text: 'Deal 11 damage. Heal for the damage dealt.', fx: { dmg: 11, lifesteal: 1 } } },
  gamblers_coin: { name: "Gambler's Coin", cost: 1, type: 'skill', rarity: 'uncommon', art: '🪙',
    text: 'Draw 3 cards. Lose 3 HP.', fx: { draw: 3, selfDmg: 3 }, up: { text: 'Draw 4 cards. Lose 3 HP.', fx: { draw: 4, selfDmg: 3 } } },
  flurry: { name: 'Flurry of Sparks', cost: 1, type: 'attack', rarity: 'uncommon', art: '🎇',
    text: 'Deal 3 damage 3 times.', fx: { dmg: 3, hits: 3 }, up: { text: 'Deal 4 damage 3 times.', fx: { dmg: 4, hits: 3 } } },
  // ---- rares ----
  reliquary_nova: { name: 'Reliquary Nova', cost: 3, type: 'attack', rarity: 'rare', art: '☄️',
    text: 'Deal 18 damage to ALL. Apply 5 Ember to ALL.', fx: { dmg: 18, aoe: 1, ember: 5 },
    up: { text: 'Deal 24 damage to ALL. Apply 7 Ember to ALL.', fx: { dmg: 24, aoe: 1, ember: 7 } } },
  final_verdict: { name: 'Final Verdict', cost: 2, type: 'attack', rarity: 'rare', art: '⚖️',
    text: 'Deal 12 damage. +14 if the target is Vulnerable.', fx: { dmg: 12, execute: 14 },
    up: { text: 'Deal 16 damage. +18 if the target is Vulnerable.', fx: { dmg: 16, execute: 18 } } },
  second_dawn: { name: 'Second Dawn', cost: 0, type: 'skill', rarity: 'rare', art: '🌅',
    text: 'Gain 2 Energy. Draw 2 cards. Exhaust.', fx: { energy: 2, draw: 2, exhaust: 1 },
    up: { text: 'Gain 2 Energy. Draw 3 cards. Exhaust.', fx: { energy: 2, draw: 3, exhaust: 1 } } },
  saint_engine: { name: 'Saint Engine', cost: 2, type: 'power', rarity: 'rare', art: '⚙️',
    text: 'Power: at turn start, +1 Energy and draw 1.', fx: { power: { perTurnEnergy: 1, perTurnDraw: 1 } },
    up: { cost: 1, text: 'Power: at turn start, +1 Energy and draw 1.', fx: { power: { perTurnEnergy: 1, perTurnDraw: 1 } } } },
  ashfall: { name: 'Ashfall', cost: 2, type: 'skill', rarity: 'rare', art: '🌋',
    text: 'Apply 6 Ember and 2 Vulnerable to ALL enemies.', fx: { ember: 6, vuln: 2, aoe: 1 },
    up: { text: 'Apply 9 Ember and 3 Vulnerable to ALL enemies.', fx: { ember: 9, vuln: 3, aoe: 1 } } },
  sanctuary: { name: 'Sanctuary', cost: 2, type: 'skill', rarity: 'rare', art: '⛪',
    text: 'Gain 20 Block. Heal 6 HP.', fx: { block: 20, heal: 6 }, up: { text: 'Gain 26 Block. Heal 9 HP.', fx: { block: 26, heal: 9 } } },
};

AR.STARTER_DECK = ['cinder_strike', 'cinder_strike', 'cinder_strike', 'cinder_strike', 'cinder_strike',
  'ash_guard', 'ash_guard', 'ash_guard', 'ash_guard', 'kindle'];

AR.cardDef = function cardDef(inst) { // inst = {id, up} -> resolved definition
  const base = AR.CARDS[inst.id];
  if (!inst.up) return base;
  return { ...base, cost: base.up.cost ?? base.cost, text: base.up.text, fx: base.up.fx };
};
AR.needsTarget = function needsTarget(inst) {
  const fx = AR.cardDef(inst).fx;
  return !fx.aoe && (fx.dmg || fx.ember || fx.weak || fx.vuln);
};

AR.RELICS = {
  ember_charm: { name: 'Ember Charm', art: '🧿', text: 'Your Ember burns for +1.' },
  iron_rosary: { name: 'Iron Rosary', art: '📿', text: 'Start each combat with 8 Block.' },
  pilgrim_boots: { name: 'Pilgrim Boots', art: '🥾', text: 'Draw 1 extra card on turn 1.' },
  gilded_tooth: { name: 'Gilded Tooth', art: '🦷', text: 'Gain 25% more gold.' },
  blood_vial: { name: 'Blood Vial', art: '🧪', text: 'Heal 4 HP after each combat.' },
  war_banner: { name: 'War Banner', art: '🚩', text: 'Start each combat with 1 Strength.' },
  candle_stub: { name: 'Candle Stub', art: '🕯️', text: 'First card each combat costs 0.' },
  saint_finger: { name: "Saint's Finger", art: '☝️', text: '+10 max HP, heal 10 now.' },
};

AR.POTIONS = {
  fire: { name: 'Fire Flask', art: '🍾', text: 'Deal 14 damage to a random enemy.' },
  block: { name: 'Stone Draught', art: '🫙', text: 'Gain 14 Block.' },
  energy: { name: 'Spark Tonic', art: '⚡', text: 'Gain 2 Energy.' },
  heal: { name: 'Mending Wine', art: '🍷', text: 'Heal 14 HP.' },
};
