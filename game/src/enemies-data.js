/* enemies-data.js — the reliquary's guardians and their intent patterns.
   Move kinds: attack, multi (hits), guard (block), buff (strength),
   debuff (weak/vuln on you), summon (adds a minion). */
'use strict';

AR.ENEMIES = {
  ash_imp: { name: 'Ash Imp', art: '👺', hp: [24, 30], moves: [
    { kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 8 }, { kind: 'debuff', weak: 1 }] },
  cinder_hound: { name: 'Cinder Hound', art: '🐺', hp: [30, 38], moves: [
    { kind: 'multi', dmg: 3, hits: 2 }, { kind: 'attack', dmg: 9 }, { kind: 'buff', str: 1 }] },
  grave_acolyte: { name: 'Grave Acolyte', art: '🧙', hp: [34, 42], moves: [
    { kind: 'attack', dmg: 7 }, { kind: 'debuff', vuln: 1 }, { kind: 'guard', block: 10 }] },
  rust_knight: { name: 'Rust Knight', art: '♞', hp: [48, 58], moves: [
    { kind: 'attack', dmg: 11 }, { kind: 'guard', block: 12 }, { kind: 'attack', dmg: 13 }] },
  bell_wraith: { name: 'Bell Wraith', art: '👻', hp: [40, 48], moves: [
    { kind: 'multi', dmg: 4, hits: 2 }, { kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 10 }] },
  wax_golem: { name: 'Wax Golem', art: '🗿', hp: [62, 74], moves: [
    { kind: 'attack', dmg: 12 }, { kind: 'guard', block: 14 }, { kind: 'attack', dmg: 15 }] },
  thorn_priest: { name: 'Thorn Priest', art: '🌹', hp: [44, 52], moves: [
    { kind: 'attack', dmg: 8 }, { kind: 'buff', str: 2 }, { kind: 'multi', dmg: 3, hits: 3 }] },
  ember_bat: { name: 'Ember Bat', art: '🦇', hp: [20, 26], moves: [
    { kind: 'multi', dmg: 2, hits: 3 }, { kind: 'attack', dmg: 7 }] },
  crypt_spider: { name: 'Crypt Spider', art: '🕷️', hp: [36, 44], moves: [
    { kind: 'attack', dmg: 9 }, { kind: 'debuff', weak: 1 }, { kind: 'multi', dmg: 4, hits: 2 }] },
  // ---- elites ----
  reliquary_warden: { name: 'Reliquary Warden', art: '🛡️', hp: [105, 120], elite: 1, moves: [
    { kind: 'attack', dmg: 14 }, { kind: 'guard', block: 18 }, { kind: 'multi', dmg: 5, hits: 3 }, { kind: 'buff', str: 2 }] },
  mother_of_moths: { name: 'Mother of Moths', art: '🦋', hp: [92, 108], elite: 1, moves: [
    { kind: 'summon', minion: 'ember_bat' }, { kind: 'attack', dmg: 12 }, { kind: 'debuff', vuln: 2 }, { kind: 'multi', dmg: 4, hits: 3 }] },
  // ---- boss ----
  ashen_saint: { name: 'The Ashen Saint', art: '😇', hp: [185, 185], boss: 1, moves: [
    { kind: 'attack', dmg: 15 }, { kind: 'debuff', weak: 2 }, { kind: 'multi', dmg: 5, hits: 3 },
    { kind: 'guard', block: 20 }, { kind: 'attack', dmg: 18 }, { kind: 'buff', str: 2 }] },
};

AR.ENCOUNTERS = {
  early: [['ash_imp'], ['ember_bat', 'ember_bat'], ['cinder_hound'], ['ash_imp', 'ember_bat']],
  mid: [['rust_knight'], ['grave_acolyte', 'ash_imp'], ['bell_wraith'], ['crypt_spider', 'ember_bat'], ['thorn_priest']],
  late: [['wax_golem'], ['rust_knight', 'grave_acolyte'], ['bell_wraith', 'crypt_spider'], ['thorn_priest', 'cinder_hound']],
  elite: [['reliquary_warden'], ['mother_of_moths']],
  boss: [['ashen_saint']],
};

AR.intentLabel = function intentLabel(move, enemy) {
  const str = enemy.str || 0;
  switch (move.kind) {
    case 'attack': return { cls: '', text: `⚔️ ${move.dmg + str} attack` };
    case 'multi': return { cls: '', text: `⚔️ ${move.dmg + str}×${move.hits} attack` };
    case 'guard': return { cls: 'guard', text: `🛡️ Guard ${move.block}` };
    case 'buff': return { cls: 'buff', text: `⬆️ +${move.str} Strength` };
    case 'debuff': return { cls: 'debuff', text: move.weak ? `⬇️ ${move.weak} Weak on you` : `⬇️ ${move.vuln} Vulnerable on you` };
    case 'summon': return { cls: 'buff', text: '✨ Summoning!' };
    default: return { cls: '', text: '…' };
  }
};
