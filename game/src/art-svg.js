/* art-svg.js — hand-drawn inline SVG art: fighter portraits, card scenes
   and the reliquary backdrop. No emoji sprites: every figure is layered
   shapes (robe, hood, weapon, glow) so the game reads as illustrated at
   contact-sheet size, and every card carries its own little scene. */
'use strict';

AR.svgDefs = function svgDefs(id, stops) {
  const s = stops.map((c, i) =>
    `<stop offset="${Math.round(100 * i / (stops.length - 1))}%" stop-color="${c}"/>`).join('');
  return `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1">${s}</linearGradient>
    <radialGradient id="r${id}" cx="50%" cy="38%" r="65%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity=".28"/>
      <stop offset="60%" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>`;
};

/* A hooded/robed figure skeleton shared by pilgrim, acolyte, priest, saint.
   robe/trim/skin/hood colours + optional extras drawn on top. */
AR.robedFigure = function robedFigure(id, robe, trim, skin, extra, hood) {
  return `<ellipse cx="100" cy="186" rx="58" ry="10" fill="#000" opacity=".45"/>
  <path d="M100 62 C64 78 52 128 46 188 L154 188 C148 128 136 78 100 62Z" fill="url(#g${id})"/>
  <path d="M100 62 C64 78 52 128 46 188 L154 188 C148 128 136 78 100 62Z" fill="url(#r${id})"/>
  <path d="M100 74 L84 188 L116 188Z" fill="${trim}" opacity=".55"/>
  <path d="M62 120 C78 132 122 132 138 120 L142 138 C120 150 80 150 58 138Z" fill="${trim}"/>
  <circle cx="100" cy="118" r="9" fill="#ffd98a" stroke="#8a5410" stroke-width="2"/>
  <path d="M100 8 C70 8 58 34 60 58 C61 82 78 96 100 96 C122 96 139 82 140 58 C142 34 130 8 100 8Z" fill="${hood || robe}"/>
  <ellipse cx="100" cy="56" rx="27" ry="31" fill="${skin}"/>
  <ellipse cx="89" cy="54" rx="4" ry="5.5" fill="#241812"/>
  <ellipse cx="111" cy="54" rx="4" ry="5.5" fill="#241812"/>
  <path d="M90 72 Q100 78 110 72" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="79" cy="66" r="5" fill="#e08a6a" opacity=".55"/>
  <circle cx="121" cy="66" r="5" fill="#e08a6a" opacity=".55"/>
  ${extra || ''}`;
};

AR.PORTRAITS = {
  pilgrim: (id) => AR.robedFigure(id, '#6a3a9e', '#3d1f63', '#f2c894', `
    <path d="M138 108 L162 84" stroke="#8a6a3d" stroke-width="6" stroke-linecap="round"/>
    <rect x="150" y="52" width="26" height="34" rx="5" fill="#2e2013" stroke="#ffd98a" stroke-width="3"/>
    <circle cx="163" cy="69" r="9" fill="#ffb03a"/><circle cx="163" cy="69" r="16" fill="#ffb03a" opacity=".3"/>
    <path d="M58 96 C46 118 44 140 50 158 L66 152 C62 132 64 112 70 100Z" fill="#54307e"/>`, '#7a46b8'),
  grave_acolyte: (id) => AR.robedFigure(id, '#2a4a7a', '#16283f', '#e8d9b8', `
    <path d="M100 2 L128 44 L72 44Z" fill="#1d3a63"/>
    <circle cx="100" cy="30" r="5" fill="#ffd98a"/>
    <path d="M140 130 L168 70" stroke="#6b4f2a" stroke-width="6" stroke-linecap="round"/>
    <circle cx="170" cy="62" r="12" fill="#b07ae0"/><circle cx="170" cy="62" r="20" fill="#b07ae0" opacity=".3"/>
    <path d="M52 150 h34 v26 h-34Z" fill="#4a2c14" stroke="#ffd98a" stroke-width="2"/>
    <path d="M69 150 v26" stroke="#ffd98a" stroke-width="2"/>`, '#24406a'),
  thorn_priest: (id) => AR.robedFigure(id, '#3d5a2a', '#22331a', '#eac9a0', `
    <path d="M60 130 C30 110 26 76 44 52" stroke="#2e4a1e" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M140 130 C170 110 174 76 156 52" stroke="#2e4a1e" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="48" r="13" fill="#c22e4a"/><circle cx="156" cy="48" r="13" fill="#c22e4a"/>
    <circle cx="44" cy="48" r="6" fill="#e85a78"/><circle cx="156" cy="48" r="6" fill="#e85a78"/>`, '#33502a'),
  ashen_saint: (id) => `
    <path d="M96 84 C50 60 22 30 14 4 C44 10 78 34 98 62Z" fill="#f4ead2" opacity=".92"/>
    <path d="M104 84 C150 60 178 30 186 4 C156 10 122 34 102 62Z" fill="#f4ead2" opacity=".92"/>
    <path d="M96 96 C58 82 34 60 26 38 C54 42 84 60 98 78Z" fill="#e0cfa8"/>
    <path d="M104 96 C142 82 166 60 174 38 C146 42 116 60 102 78Z" fill="#e0cfa8"/>
    ${AR.robedFigure(id, '#e8dcc0', '#b03030', '#f6e3c2', `
    <ellipse cx="100" cy="0" rx="34" ry="9" fill="none" stroke="#ffd98a" stroke-width="6"/>
    <path d="M146 150 L176 62" stroke="#8a6a3d" stroke-width="6" stroke-linecap="round"/>
    <path d="M176 30 L186 58 L166 58Z" fill="#ffd98a"/>
    <path d="M84 96 h32 M100 84 v34" stroke="#b03030" stroke-width="6" stroke-linecap="round"/>`, '#d9c69c')}`,
  rust_knight: (id) => `
    <ellipse cx="100" cy="188" rx="60" ry="10" fill="#000" opacity=".45"/>
    <path d="M52 188 L60 108 C62 84 78 72 100 72 C122 72 138 84 140 108 L148 188Z" fill="url(#g${id})"/>
    <path d="M52 188 L60 108 C62 84 78 72 100 72 C122 72 138 84 140 108 L148 188Z" fill="url(#r${id})"/>
    <path d="M100 74 L92 188 L108 188Z" fill="#5a3a22"/>
    <circle cx="100" cy="118" r="13" fill="#8a4a22" stroke="#c97a3a" stroke-width="3"/>
    <path d="M100 108 v20 M90 118 h20" stroke="#ffd98a" stroke-width="3"/>
    <path d="M34 96 L66 88 L66 150 C66 168 50 178 34 184Z" fill="#7a4a26" stroke="#c97a3a" stroke-width="3"/>
    <path d="M150 150 L182 66" stroke="#d9d9e0" stroke-width="8" stroke-linecap="round"/>
    <path d="M140 142 L160 158" stroke="#8a5410" stroke-width="7" stroke-linecap="round"/>
    <path d="M66 78 C64 34 78 12 100 12 C122 12 136 34 134 78 L66 78Z" fill="#9a6a44"/>
    <path d="M66 78 C64 34 78 12 100 12 C122 12 136 34 134 78Z" fill="url(#r${id})"/>
    <rect x="76" y="48" width="48" height="9" rx="4" fill="#1c120b"/>
    <path d="M94 57 h12 v16 h-12Z" fill="#1c120b"/>
    <path d="M100 12 C92 -4 108 -6 104 10 C116 -2 124 8 112 16Z" fill="#b03030"/>
    <circle cx="82" cy="34" r="5" fill="#6e3a1a"/><circle cx="118" cy="28" r="4" fill="#6e3a1a"/>`,
  reliquary_warden: (id) => `
    <ellipse cx="100" cy="188" rx="64" ry="10" fill="#000" opacity=".45"/>
    <path d="M44 188 L54 100 C58 74 76 62 100 62 C124 62 142 74 146 100 L156 188Z" fill="url(#g${id})"/>
    <path d="M44 188 L54 100 C58 74 76 62 100 62 C124 62 142 74 146 100 L156 188Z" fill="url(#r${id})"/>
    <path d="M18 84 L58 74 L58 158 C58 178 38 190 18 196Z" fill="#3d4a5e" stroke="#ffd98a" stroke-width="4"/>
    <path d="M38 96 v62 M24 122 h28" stroke="#ffd98a" stroke-width="5"/>
    <path d="M152 156 L186 58" stroke="#5a4632" stroke-width="9" stroke-linecap="round"/>
    <circle cx="188" cy="48" r="17" fill="#6b7a8e" stroke="#2e3a4a" stroke-width="3"/>
    <path d="M64 70 C62 28 78 8 100 8 C122 8 138 28 136 70Z" fill="#54657c"/>
    <rect x="74" y="40" width="52" height="10" rx="5" fill="#0e141c"/>
    <circle cx="88" cy="45" r="3.5" fill="#ffcf5e"/><circle cx="112" cy="45" r="3.5" fill="#ffcf5e"/>
    <path d="M72 12 L84 34 M128 12 L116 34" stroke="#ffd98a" stroke-width="6" stroke-linecap="round"/>
    <circle cx="100" cy="112" r="15" fill="#ffd98a" stroke="#8a5410" stroke-width="3"/>
    <path d="M100 100 v24 M88 112 h24" stroke="#8a5410" stroke-width="4"/>`,
  ash_imp: (id) => `
    <ellipse cx="100" cy="184" rx="48" ry="9" fill="#000" opacity=".45"/>
    <path d="M100 84 C70 92 60 132 58 182 L142 182 C140 132 130 92 100 84Z" fill="url(#g${id})"/>
    <path d="M62 118 C40 104 30 84 34 64 L52 74 C50 90 56 102 68 108Z" fill="#a83a1e"/>
    <path d="M138 118 C160 104 170 84 166 64 L148 74 C150 90 144 102 132 108Z" fill="#a83a1e"/>
    <circle cx="100" cy="58" r="38" fill="#c94a24"/>
    <path d="M68 38 C52 22 46 6 50 -4 C64 6 74 18 78 30Z" fill="#5a2410"/>
    <path d="M132 38 C148 22 154 6 150 -4 C136 6 126 18 122 30Z" fill="#5a2410"/>
    <ellipse cx="85" cy="54" rx="7" ry="9" fill="#ffd98a"/><ellipse cx="115" cy="54" rx="7" ry="9" fill="#ffd98a"/>
    <circle cx="85" cy="56" r="3" fill="#1c0e06"/><circle cx="115" cy="56" r="3" fill="#1c0e06"/>
    <path d="M78 76 Q100 92 122 76 L114 88 L106 78 L98 90 L90 78 L82 88Z" fill="#fff2cc"/>
    <path d="M100 96 C92 112 108 112 100 128 C88 114 92 104 100 96Z" fill="#ffb03a"/>`,
  cinder_hound: (id) => `
    <ellipse cx="100" cy="184" rx="66" ry="9" fill="#000" opacity=".45"/>
    <path d="M38 132 C30 100 52 82 88 80 L140 84 C162 88 170 108 164 132 L156 168 L44 168Z" fill="url(#g${id})"/>
    <path d="M44 168 l-4 18 h16 l4-18Z M140 168 l-2 18 h16 l2-18Z" fill="#3a2416"/>
    <path d="M140 84 C158 58 184 52 196 66 C186 78 176 84 168 100 C160 116 146 112 138 100Z" fill="#4a2c18"/>
    <path d="M150 66 L142 38 L164 54Z M172 62 L176 34 L188 58Z" fill="#33200f"/>
    <circle cx="172" cy="76" r="5" fill="#ffb03a"/>
    <path d="M186 92 L198 98 L184 106Z" fill="#fff2cc"/>
    <path d="M40 120 C16 116 6 96 12 76 C24 92 34 100 46 104Z" fill="#ff8c3a"/>
    <path d="M70 92 C62 76 76 66 72 50 C88 62 90 80 80 94Z M104 90 C96 74 110 64 106 48 C122 60 124 78 114 92Z" fill="#ff8c3a" opacity=".9"/>
    <circle cx="88" cy="122" r="6" fill="#ffb03a"/><circle cx="122" cy="132" r="5" fill="#ffb03a"/>`,
  bell_wraith: (id) => `
    <ellipse cx="100" cy="186" rx="52" ry="9" fill="#000" opacity=".4"/>
    <path d="M100 30 C64 30 52 66 54 104 C55 140 46 164 36 184 L62 170 L78 188 L94 172 L110 188 L124 170 L146 184 C138 160 146 136 146 102 C146 64 134 30 100 30Z" fill="url(#g${id})" opacity=".94"/>
    <ellipse cx="100" cy="66" rx="26" ry="30" fill="#e8ecf4"/>
    <ellipse cx="89" cy="62" rx="5" ry="8" fill="#1c2436"/><ellipse cx="111" cy="62" rx="5" ry="8" fill="#1c2436"/>
    <ellipse cx="100" cy="84" rx="7" ry="10" fill="#1c2436"/>
    <path d="M138 118 L164 92" stroke="#c9d4e8" stroke-width="9" stroke-linecap="round"/>
    <path d="M164 66 C152 66 146 78 146 92 L182 92 C182 78 176 66 164 66Z" fill="#e0b052"/>
    <circle cx="164" cy="98" r="6" fill="#8a5410"/>
    <circle cx="60" cy="130" r="4" fill="#bcd2f0" opacity=".7"/><circle cx="140" cy="150" r="3" fill="#bcd2f0" opacity=".7"/>`,
  wax_golem: (id) => `
    <ellipse cx="100" cy="188" rx="64" ry="10" fill="#000" opacity=".45"/>
    <path d="M48 188 L52 104 C54 78 74 64 100 64 C126 64 146 78 148 104 L152 188Z" fill="url(#g${id})"/>
    <path d="M48 188 L52 104 C54 78 74 64 100 64 C126 64 146 78 148 104 L152 188Z" fill="url(#r${id})"/>
    <path d="M52 110 C30 116 22 140 28 164 L50 158 C46 140 48 124 56 116Z M148 110 C170 116 178 140 172 164 L150 158 C154 140 152 124 144 116Z" fill="#d9b878"/>
    <path d="M70 78 C68 96 74 104 70 120 M126 74 C130 92 124 102 130 118 M96 150 C94 164 100 172 96 186" stroke="#b8924e" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="44" rx="30" ry="28" fill="#e8cc90"/>
    <path d="M74 30 C80 14 92 10 100 20 C108 8 122 14 126 30 C114 22 86 22 74 30Z" fill="#c9a45c"/>
    <circle cx="88" cy="44" r="4.5" fill="#3a2410"/><circle cx="112" cy="44" r="4.5" fill="#3a2410"/>
    <path d="M88 60 Q100 66 112 60" stroke="#8a6a34" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="94" y="2" width="12" height="18" rx="3" fill="#f4ead2"/>
    <path d="M100 -12 C92 0 108 0 100 10 C90 0 94 -6 100 -12Z" fill="#ffb03a"/>`,
  ember_bat: (id) => `
    <ellipse cx="100" cy="178" rx="46" ry="8" fill="#000" opacity=".4"/>
    <path d="M92 96 C56 62 26 54 4 66 C16 78 18 92 12 108 C28 104 38 112 44 126 C58 112 76 106 92 112Z" fill="url(#g${id})"/>
    <path d="M108 96 C144 62 174 54 196 66 C184 78 182 92 188 108 C172 104 162 112 156 126 C142 112 124 106 108 112Z" fill="url(#g${id})"/>
    <ellipse cx="100" cy="118" rx="30" ry="38" fill="#4a2436"/>
    <circle cx="100" cy="78" r="26" fill="#5e2e44"/>
    <path d="M80 62 L72 34 L94 52Z M120 62 L128 34 L106 52Z" fill="#3d1c2c"/>
    <circle cx="90" cy="76" r="5" fill="#ffb03a"/><circle cx="110" cy="76" r="5" fill="#ffb03a"/>
    <path d="M88 92 L94 104 L100 92 L106 104 L112 92Z" fill="#fff2cc"/>
    <path d="M100 118 C92 132 108 132 100 148 C88 134 92 126 100 118Z" fill="#ff8c3a"/>`,
  crypt_spider: (id) => `
    <ellipse cx="100" cy="182" rx="62" ry="9" fill="#000" opacity=".45"/>
    <path d="M66 108 C34 92 16 66 20 38 M62 128 C28 126 8 108 6 84 M66 148 C36 156 20 172 22 190 M134 108 C166 92 184 66 180 38 M138 128 C172 126 192 108 194 84 M134 148 C164 156 180 172 178 190" stroke="#2c2436" stroke-width="9" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="128" rx="46" ry="42" fill="url(#g${id})"/>
    <circle cx="100" cy="84" r="27" fill="#3d324e"/>
    <circle cx="88" cy="80" r="6" fill="#e05252"/><circle cx="112" cy="80" r="6" fill="#e05252"/>
    <circle cx="78" cy="92" r="4" fill="#e05252"/><circle cx="122" cy="92" r="4" fill="#e05252"/>
    <path d="M86 100 L92 116 L98 100 M102 100 L108 116 L114 100" fill="#e8dcc4"/>
    <path d="M100 112 L88 132 L100 152 L112 132Z" fill="#b03030"/>
    <circle cx="100" cy="132" r="6" fill="#ffd98a"/>`,
  mother_of_moths: (id) => `
    <ellipse cx="100" cy="186" rx="56" ry="9" fill="#000" opacity=".45"/>
    <path d="M94 92 C54 52 20 44 2 60 C14 84 34 104 60 112 C44 122 38 138 44 154 C62 138 80 122 94 112Z" fill="url(#g${id})" opacity=".95"/>
    <path d="M106 92 C146 52 180 44 198 60 C186 84 166 104 140 112 C156 122 162 138 156 154 C138 138 120 122 106 112Z" fill="url(#g${id})" opacity=".95"/>
    <circle cx="48" cy="88" r="11" fill="#2c2436"/><circle cx="152" cy="88" r="11" fill="#2c2436"/>
    <circle cx="48" cy="88" r="5" fill="#ffd98a"/><circle cx="152" cy="88" r="5" fill="#ffd98a"/>
    ${AR.robedFigure(id, '#7a5a8e', '#4a3460', '#f0dcbc', `
    <path d="M86 22 C72 6 58 2 46 8 M114 22 C128 6 142 2 154 8" stroke="#4a3460" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="8" r="6" fill="#ffd98a"/><circle cx="156" cy="8" r="6" fill="#ffd98a"/>`, '#8e6aa8')}`,
};

AR.PORTRAIT_GRADIENTS = {
  pilgrim: ['#8a5ac0', '#4a2a72'], grave_acolyte: ['#3a639e', '#1a3050'],
  thorn_priest: ['#5a7f42', '#2c4420'], ashen_saint: ['#f6ecd4', '#c9b184'],
  rust_knight: ['#b87a4a', '#6e3f1e'], reliquary_warden: ['#6b7f9a', '#35465e'],
  ash_imp: ['#e06434', '#8a2c12'], cinder_hound: ['#6e4426', '#33200f'],
  bell_wraith: ['#aebfe0', '#5e7099'], wax_golem: ['#eed096', '#b8924e'],
  ember_bat: ['#7a3a56', '#3d1c2c'], crypt_spider: ['#5e5078', '#2c2436'],
  mother_of_moths: ['#c9a8d9', '#7a5a8e'],
};

let portraitSeq = 0;
AR.portrait = function portrait(id) {
  const draw = AR.PORTRAITS[id] || AR.PORTRAITS.ash_imp;
  const uid = 'p' + (++portraitSeq);
  const stops = AR.PORTRAIT_GRADIENTS[id] || ['#8a6a3d', '#4a3319'];
  return `<svg class="portrait" viewBox="0 -16 200 212" aria-hidden="true">${AR.svgDefs(uid, stops)}${draw(uid)}</svg>`;
};

/* ---- card scenes: one motif per card, drawn over a type-tinted sky ---- */
AR.CARD_MOTIF = {
  cinder_strike: 'blade', ash_guard: 'shield', kindle: 'flame', twin_fangs: 'fangs',
  sweeping_ash: 'wind', stone_veil: 'wall', quick_hands: 'cards', sap_strength: 'wilt',
  crack_armor: 'hammer', ember_toss: 'spark', stoke: 'steam', shield_bash: 'burst',
  pyre_blade: 'pyre', bastion: 'castle', furnace_heart: 'heart', iron_patience: 'hourglass',
  thorn_shroud: 'thorn', war_drum: 'drum', pilgrim_step: 'boots', leech_brand: 'drop',
  gamblers_coin: 'coin', flurry: 'sparks', reliquary_nova: 'comet', final_verdict: 'scales',
  second_dawn: 'sun', saint_engine: 'gear', ashfall: 'volcano', sanctuary: 'chapel',
};

AR.MOTIFS = {
  blade: '<path d="M70 6 L86 62 L60 84 L44 66Z" fill="#e8ecf4"/><path d="M44 66 L30 88 L44 96 L60 84Z" fill="#8a5410"/><circle cx="34" cy="92" r="6" fill="#ffd98a"/>',
  pyre: '<path d="M66 2 L84 60 L58 82 L42 62Z" fill="#ffe9a8"/><path d="M42 62 L28 86 L42 94 L58 82Z" fill="#5a3410"/><path d="M60 84 C48 62 66 52 60 34 C78 48 80 70 68 86Z" fill="#ff8c3a"/>',
  shield: '<path d="M60 6 L96 18 V52 C96 78 80 92 60 100 C40 92 24 78 24 52 V18Z" fill="#bcd2f0"/><path d="M60 16 L86 25 V52 C86 71 74 82 60 89 C46 82 34 71 34 52 V25Z" fill="#5eb8d9"/><path d="M60 30 v44 M42 48 h36" stroke="#eaf6ff" stroke-width="7"/>',
  flame: '<path d="M60 2 C44 30 30 42 32 66 C34 88 46 100 60 100 C76 100 88 86 88 64 C88 46 76 34 68 20 C66 34 60 40 54 44 C58 28 60 14 60 2Z" fill="#ff8c3a"/><path d="M60 44 C50 58 44 66 46 78 C48 90 54 96 60 96 C68 96 74 88 74 76 C74 62 66 54 60 44Z" fill="#ffd98a"/>',
  fangs: '<path d="M34 12 C30 44 38 74 52 96 C56 66 54 36 48 12Z" fill="#fff6e0"/><path d="M86 12 C90 44 82 74 68 96 C64 66 66 36 72 12Z" fill="#f0e2c0"/><path d="M26 10 h68 v12 h-68Z" fill="#8a2c3a"/>',
  wind: '<path d="M28 30 h52 a14 14 0 1 0 -14 -14 M20 54 h66 a14 14 0 1 1 -14 14 M34 78 h40" stroke="#eaf6ff" stroke-width="9" fill="none" stroke-linecap="round"/>',
  wall: '<rect x="16" y="26" width="88" height="58" rx="4" fill="#9aa4ae"/><path d="M16 45 h88 M16 64 h88 M44 26 v19 M76 26 v19 M60 45 v19 M32 64 v20 M88 64 v20" stroke="#5e6872" stroke-width="5"/>',
  cards: '<rect x="26" y="22" width="44" height="64" rx="6" fill="#eaf6ff" transform="rotate(-14 48 54)"/><rect x="52" y="18" width="44" height="64" rx="6" fill="#ffd98a" transform="rotate(12 74 50)"/><path d="M74 34 l5 12 13 1 -10 8 3 13 -11 -7 -11 7 3 -13 -10 -8 13 -1Z" fill="#b03030"/>',
  wilt: '<path d="M60 100 C60 70 58 52 48 38" stroke="#5a7f42" stroke-width="7" fill="none"/><circle cx="44" cy="30" r="17" fill="#8e6aa8"/><circle cx="44" cy="30" r="8" fill="#5e4078"/><path d="M60 78 C44 78 34 68 32 54 C48 56 58 64 60 78Z" fill="#7a9a5e"/>',
  hammer: '<rect x="52" y="38" width="13" height="58" rx="5" fill="#8a5a2e" transform="rotate(24 58 66)"/><path d="M30 14 h56 v26 h-56Z" fill="#9aa4ae"/><path d="M86 14 l14 13 -14 13Z" fill="#6e7a86"/><path d="M22 66 l10 8 M16 82 l12 4" stroke="#ffd98a" stroke-width="6" stroke-linecap="round"/>',
  spark: '<path d="M60 4 L70 40 L106 50 L70 60 L60 96 L50 60 L14 50 L50 40Z" fill="#ffd98a"/><circle cx="60" cy="50" r="10" fill="#ff8c3a"/>',
  sparks: '<path d="M34 10 L40 34 L64 40 L40 46 L34 70 L28 46 L4 40 L28 34Z" fill="#ffd98a"/><path d="M82 34 L88 58 L112 64 L88 70 L82 94 L76 70 L52 64 L76 58Z" fill="#ff8c3a"/><circle cx="86" cy="16" r="6" fill="#ffe9a8"/>',
  steam: '<path d="M38 96 C28 76 48 66 38 46 C30 30 42 18 38 6 M66 96 C56 76 76 66 66 46 C58 30 70 18 66 6 M92 96 C82 76 102 66 92 46" stroke="#eaf6ff" stroke-width="9" fill="none" stroke-linecap="round"/>',
  burst: '<path d="M60 2 L70 34 L102 22 L82 48 L114 56 L84 68 L100 96 L70 78 L58 108 L48 76 L18 92 L36 64 L6 52 L38 44 L24 14 L50 34Z" fill="#ffb03a"/><circle cx="60" cy="56" r="13" fill="#fff2cc"/>',
  castle: '<path d="M28 100 V34 h14 V20 h14 v14 h8 V20 h14 v14 h14 v66Z" fill="#b8c4d4"/><path d="M52 100 V72 a8 10 0 0 1 16 0 v28Z" fill="#33404e"/><rect x="40" y="44" width="8" height="12" fill="#ffd98a"/><rect x="72" y="44" width="8" height="12" fill="#ffd98a"/>',
  heart: '<path d="M60 96 C24 68 16 44 30 28 C42 15 58 22 60 36 C62 22 78 15 90 28 C104 44 96 68 60 96Z" fill="#e05252"/><path d="M60 30 C52 48 66 54 60 72 C48 58 52 42 60 30Z" fill="#ffb03a"/>',
  hourglass: '<path d="M36 8 h48 M36 98 h48" stroke="#8a5410" stroke-width="9" stroke-linecap="round"/><path d="M42 12 C42 38 78 38 78 12 M42 94 C42 68 78 68 78 94" fill="#cfe4f4"/><path d="M50 84 L60 66 L70 84Z" fill="#e0b052"/>',
  thorn: '<path d="M60 100 C58 66 58 36 62 8" stroke="#3d5a2a" stroke-width="9" fill="none"/><path d="M60 70 L34 52 L58 46 M61 44 L88 28 L62 22" fill="#5a7f42"/><circle cx="62" cy="12" r="11" fill="#c22e4a"/>',
  drum: '<ellipse cx="60" cy="34" rx="42" ry="15" fill="#f0e2c0"/><path d="M18 34 v44 a42 15 0 0 0 84 0 V34" fill="#a83a2a"/><path d="M18 56 l21 14 21 -14 21 14 21 -14" stroke="#ffd98a" stroke-width="6" fill="none"/><path d="M28 6 L52 30 M94 4 L70 30" stroke="#c9a45c" stroke-width="7" stroke-linecap="round"/>',
  boots: '<path d="M34 14 h24 v44 l30 12 v16 H34Z" fill="#7a4a26"/><path d="M34 86 h54" stroke="#4a2c14" stroke-width="8"/><path d="M40 30 h12 M40 44 h12" stroke="#ffd98a" stroke-width="5"/>',
  drop: '<path d="M60 4 C46 34 30 50 30 70 a30 28 0 0 0 60 0 C90 50 74 34 60 4Z" fill="#c22e3e"/><ellipse cx="48" cy="68" rx="8" ry="13" fill="#e85a6a"/>',
  coin: '<circle cx="60" cy="52" r="42" fill="#e0b052"/><circle cx="60" cy="52" r="33" fill="#ffd98a"/><path d="M60 28 l7 16 17 2 -13 11 4 17 -15 -9 -15 9 4 -17 -13 -11 17 -2Z" fill="#b07a1e"/>',
  comet: '<circle cx="82" cy="72" r="24" fill="#bcd2f0"/><path d="M68 56 L8 8 L30 34 L14 30 L44 62Z" fill="#7ab8e0"/><circle cx="74" cy="64" r="7" fill="#eaf6ff"/>',
  scales: '<path d="M60 10 v66 M24 24 h72" stroke="#e0b052" stroke-width="8" stroke-linecap="round"/><path d="M24 24 L8 56 h32Z M96 24 L80 56 h32Z" fill="#ffd98a"/><path d="M38 96 h44" stroke="#e0b052" stroke-width="9" stroke-linecap="round"/><circle cx="60" cy="14" r="8" fill="#ffd98a"/>',
  sun: '<circle cx="60" cy="62" r="27" fill="#ffb03a"/><path d="M60 12 v14 M22 30 l10 10 M98 30 L88 40 M12 62 h14 M94 62 h14" stroke="#ffd98a" stroke-width="8" stroke-linecap="round"/><path d="M8 100 h104" stroke="#5a7f42" stroke-width="8" stroke-linecap="round"/>',
  gear: '<path d="M60 14 l7 14 15 -6 2 16 16 2 -6 15 13 9 -11 12 8 14 -16 4 -1 16 -15 -7 -12 11 -9 -14 -16 3 3 -16 -14 -8 10 -13 -7 -15 16 -3 3 -16 14 8Z" fill="#b8c4d4"/><circle cx="60" cy="56" r="17" fill="#33404e"/><circle cx="60" cy="56" r="8" fill="#ffd98a"/>',
  volcano: '<path d="M14 100 L44 38 h32 L106 100Z" fill="#5e4632"/><path d="M44 38 h32 l-6 16 h-20Z" fill="#e05252"/><path d="M56 54 C52 70 60 80 56 100 M68 54 C72 68 64 80 70 98" stroke="#ff8c3a" stroke-width="7" fill="none"/><circle cx="60" cy="22" r="9" fill="#ffb03a"/><circle cx="38" cy="14" r="5" fill="#ffd98a"/><circle cx="84" cy="12" r="6" fill="#ffd98a"/>',
  chapel: '<path d="M60 22 L96 52 V100 H24 V52Z" fill="#e8dcc0"/><path d="M16 54 L60 16 L104 54 L96 62 L60 30 L24 62Z" fill="#8a4a3a"/><path d="M50 100 V72 a10 12 0 0 1 20 0 v28Z" fill="#5a3410"/><path d="M60 2 v18 M51 9 h18" stroke="#ffd98a" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="52" r="8" fill="#7ab8e0"/>',
};

AR.CARD_SKY = {
  attack: ['#7a2418', '#3d100a'], skill: ['#1e4a63', '#0e2434'], power: ['#4a2666', '#24102f'],
};

let cardSeq = 0;
AR.cardArt = function cardArt(inst) {
  const def = AR.cardDef(inst);
  const motif = AR.MOTIFS[AR.CARD_MOTIF[inst.id]] || AR.MOTIFS.flame;
  const uid = 'c' + (++cardSeq);
  const sky = AR.CARD_SKY[def.type] || AR.CARD_SKY.attack;
  return `<svg class="cardart" viewBox="0 0 160 78" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    ${AR.svgDefs(uid, sky)}<rect width="160" height="78" fill="url(#g${uid})"/>
    <circle cx="80" cy="40" r="40" fill="url(#r${uid})"/>
    <path d="M0 78 L38 54 L72 70 L108 50 L160 72 V78Z" fill="#000" opacity=".28"/>
    <g transform="translate(46,8) scale(0.57)">${motif}</g>
    <circle cx="18" cy="14" r="2.4" fill="#ffd98a"/><circle cx="142" cy="12" r="2" fill="#ffd98a"/>
    <circle cx="128" cy="30" r="1.7" fill="#ffb03a"/><circle cx="32" cy="32" r="1.7" fill="#ffb03a"/></svg>`;
};

/* ---- the reliquary hall behind every screen ---- */
AR.sceneBackdrop = function sceneBackdrop() {
  let windows = '', candles = '', embers = '';
  for (let i = 0; i < 5; i++) {
    const x = 70 + i * 215;
    windows += `<path d="M${x} 330 V120 a52 70 0 0 1 104 0 V330Z" fill="#2c1e30"/>
      <path d="M${x + 10} 330 V128 a42 58 0 0 1 84 0 V330Z" fill="${i % 2 ? '#4a2c3e' : '#3d2c52'}"/>
      <path d="M${x + 52} 70 V330 M${x + 10} 190 h84 M${x + 22} 262 h60" stroke="#1c120b" stroke-width="7"/>
      <circle cx="${x + 52}" cy="128" r="17" fill="#e0b052" opacity=".8"/>`;
  }
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 122, h = 20 + (i % 3) * 10;
    candles += `<rect x="${x}" y="${404 - h}" width="11" height="${h}" rx="3" fill="#e8dcc0"/>
      <circle cx="${x + 5}" cy="${396 - h}" r="13" fill="#ffb03a" opacity=".35"/>
      <path d="M${x + 5} ${382 - h} c-6 9 6 9 0 17 c-7 -8 -5 -12 0 -17Z" fill="#ffd98a"/>`;
  }
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % 1040 + 8, y = (i * 97) % 330 + 30;
    embers += `<circle cx="${x}" cy="${y}" r="${1.6 + (i % 3)}" fill="#ffb03a" opacity="${0.35 + (i % 4) * 0.14}"/>`;
  }
  return `<svg class="scenebg" viewBox="0 0 1048 462" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="hall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3a2430"/><stop offset="55%" stop-color="#2a1a1c"/>
      <stop offset="100%" stop-color="#1c120c"/></linearGradient></defs>
    <rect width="1048" height="462" fill="url(#hall)"/>${windows}
    <path d="M0 404 h1048 v58 H0Z" fill="#241610"/>
    <path d="M0 404 h1048" stroke="#8a6a3d" stroke-width="3"/>
    <path d="M120 462 L330 404 M430 462 L520 404 M740 462 L710 404 M980 462 L880 404" stroke="#3a2817" stroke-width="5"/>
    ${candles}${embers}
    <path d="M14 0 h46 l-8 104 h-30Z M988 0 h46 l-8 104 h-30Z" fill="#6e1f2a"/>
    <path d="M37 18 v52 M17 44 h40 M1011 18 v52 M991 44 h40" stroke="#ffd98a" stroke-width="5"/></svg>`;
};
