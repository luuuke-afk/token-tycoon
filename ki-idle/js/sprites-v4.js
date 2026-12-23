/* TOKEN TYCOON – Pixel-Sprites v4 (Buero-Deko, Besucher, Effekte)
 * Format wie sprites.js: { palette: { zeichen: '#rrggbb' }, rows: [...] }, '.' = transparent.
 * Muss NACH sprites.js geladen werden (sprites.js setzt KI.SPRITES neu). Eigene Entwuerfe.
 * Deko: Unterkante = Standflaeche auf dem Bueroboden. Besucher: 16x24 wie CEO-Sprites. */
window.KI = window.KI || {};
KI.SPRITES = KI.SPRITES || {};

/* ---------- Deko ---------- */

KI.SPRITES.deco_kaffee = {
  palette: { k: '#1a1626', m: '#c0c6d0', M: '#7c8594', d: '#2a2a33', g: '#39ff88', r: '#e04848', b: '#6b3e26', c: '#f4f0e8', w: '#a8743c', W: '#7a5226', y: '#ffd23f' },
  rows: [
    '................',
    '...kkkkkkkkkk...',
    '...kmmmmmmmMk...',
    '...kmdgdrdmMk...',
    '...kmmmmmmmMk...',
    '...kmkkkkkkMk...',
    '...kmkddbdkMk...',
    '...kmkdccdkMk...',
    '...kmkdccdkMk...',
    '...kmkkkkkkMk...',
    '...kMMMMMMMMk...',
    '.kkkkkkkkkkkkkk.',
    '.kwwwwwWkwwwwWk.',
    '.kwwwwyWkywwwWk.',
    '.kwwwwwWkwwwwWk.',
    '.kkkkkkkkkkkkkk.',
  ]
};

KI.SPRITES.deco_pflanze = {
  palette: { k: '#1a1626', g: '#39c06a', G: '#1f7a48', l: '#7bea8a', d: '#4a3020', p: '#c4622d', P: '#8e4220' },
  rows: [
    '......kk........',
    '.....kglk..kk...',
    '..kk.kgGk.kglk..',
    '.kglkkgGkkgGk...',
    '.kgGGkgGkgGk.kk.',
    '..kgGGkgkGk.kglk',
    '.kk.kGgGgk.kgGk.',
    'kglkkkGgGkkgGk..',
    '.kgGGGkGkGGGk...',
    '..kkkkGGGkkk....',
    '...kddddddddk...',
    '...kpppppppPk...',
    '....kpppppPk....',
    '....kpppppPk....',
    '.....kpppPk.....',
    '.....kkkkkk.....',
  ]
};

KI.SPRITES.deco_sitzsack = {
  palette: { k: '#1a1626', r: '#e04848', R: '#a02c3a', l: '#ff7a7a', s: '#7a1f2e' },
  rows: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '......kkkk......',
    '....kkrrrrkk....',
    '...krrllrrrRk...',
    '..krrllrRRrrRk..',
    '..krlrrRRrrrRk..',
    '.krrrrrrsrrrRRk.',
    '.krrrrrsrrrrRRk.',
    'krrrrrrrrrrrRRRk',
    'krRrrrrrrrrRRRRk',
    'kRRRRRRRRRRRRRRk',
    '.kkkkkkkkkkkkkk.',
  ]
};

KI.SPRITES.deco_arcade = {
  palette: { k: '#1a1626', b: '#5b3a8c', B: '#3e2663', p: '#ff4fd8', y: '#ffd23f', d: '#0f1a14', g: '#39ff88', c: '#3ef0c8', r: '#e04848', s: '#c0c0c8' },
  rows: [
    '..kkkkkkkkkkkk..',
    '..kppyppppyppk..',
    '..kpppppppppBk..',
    '..kkkkkkkkkkkk..',
    '..kbkkkkkkkkBk..',
    '..kbkdccccdkBk..',
    '..kbkcdccdckBk..',
    '..kbkdcddcdkBk..',
    '..kbkddddddkBk..',
    '..kbkddggddkBk..',
    '..kbkkkkkkkkBk..',
    '.kkkkkkkkkkkkkk.',
    'kbbsbbbbrbybbbBk',
    'kBBBBBBBBBBBBBBk',
    '.kkbbbbbbbbbBkk.',
    '..kbbbbbbbbbBk..',
    '..kbbkkkkkbbBk..',
    '..kbbkyrykbbBk..',
    '..kbbkkkkkbbBk..',
    '..kbbbbbbbbbBk..',
    '..kcccccccccBk..',
    '..kbbbbbbbbbBk..',
    '..kBBBBBBBBBBk..',
    '..kkkkkkkkkkkk..',
  ]
};

KI.SPRITES.deco_whiteboard = {
  palette: { k: '#1a1626', w: '#f4f6f8', W: '#b9c3cf', m: '#8a93a6', b: '#3d63b8', r: '#e04848', g: '#2e9b57', s: '#5e6679' },
  rows: [
    'kkkkkkkkkkkkkkkk',
    'kwwwwwwwwwwwwwWk',
    'kwbwbbwrwwbbwwWk',
    'kwwbwwwwwbwbwwWk',
    'kwbbbwrrwwbwwwWk',
    'kwwwwwwwwwwwwwWk',
    'kwgwgwgwwrrrwwWk',
    'kwwgwwwwwwwwwwWk',
    'kwwwwwbbbbwwwwWk',
    'kWWWWWWWWWWWWWWk',
    'kkkkkkkkkkkkkkkk',
    '.kmrbgmmmmmmmmk.',
    '...ks......sk...',
    '...ks......sk...',
    '..ksk......ksk..',
    '.kkkkk....kkkkk.',
  ]
};

KI.SPRITES.deco_aquarium = {
  palette: { k: '#1a1626', m: '#8a93a6', l: '#bff2ff', a: '#4fb6e8', A: '#2a7fb8', o: '#ff8a3d', y: '#ffd23f', b: '#e8fbff', g: '#39c06a', G: '#1f7a48', s: '#e8d59a', c: '#3c3c50', C: '#2a2a3a' },
  rows: [
    '................',
    '................',
    'kkkkkkkkkkkkkkkk',
    'kmmmmmmmmmmmmmmk',
    'kkkkkkkkkkkkkkkk',
    'kllllllllllllllk',
    'kaaaaaaaaabaaaAk',
    'kaaaoaaaaaaaaaAk',
    'kaoooookaaakyyyk',
    'kaaaoaaaaabaayAk',
    'kaabaaaaaaaaaaAk',
    'kagaaaaaaaaagaAk',
    'kgGgaaaaaaagGgAk',
    'kssssssssssssssk',
    'kkkkkkkkkkkkkkkk',
    '.kcccccccccccCk.',
    '.kckkkkkkkkkcCk.',
    '.kckccckccckcCk.',
    '.kckccckccckcCk.',
    '.kckccmkmccckCk.',
    '.kckccckccckcCk.',
    '.kckccckccckcCk.',
    '.kckkkkkkkkkcCk.',
    '.kkkkkkkkkkkkkk.',
  ]
};

KI.SPRITES.deco_kicker = {
  palette: { k: '#1a1626', w: '#a8743c', W: '#7a5226', g: '#2e9b57', G: '#1f7a48', l: '#e8ecf2', s: '#c0c0c8', r: '#e04848', b: '#3d63b8' },
  rows: [
    '................',
    '................',
    '................',
    '.kkkkkkkkkkkkkk.',
    '.kwwwwwwwwwwwwk.',
    '.kwggggglggggwk.',
    'ksssssrsssssrssk',
    '.kwgggrglgggrwk.',
    'ksssbsssssbssssk',
    '.kwgbggglgbggwk.',
    '.kwggggglgggGwk.',
    '.kwwwwwwwwwwwwk.',
    '.kkWWWWWWWWWWkk.',
    '..kWk......kWk..',
    '..kWk......kWk..',
    '.kkkkk....kkkkk.',
  ]
};

/* goldene Version des Maskottchens auf einem Sockel */
KI.SPRITES.deco_statue = {
  palette: { k: '#1a1626', y: '#ffd23f', Y: '#e0a419', o: '#b8860b', w: '#fff6c2', p: '#8a93a6', P: '#5e6679' },
  rows: [
    '......kwyk......',
    '.......kk.......',
    '..kkkkkkkkkkkk..',
    '..kwyyyyyyyyYk..',
    '..kyooooooooYk..',
    '..kyowoooowoYk..',
    '..kywowoowowYk..',
    '..kyoowoowooYk..',
    '..kyooowwoooYk..',
    '..kYYYYYYYYYYk..',
    '.kykyyyyyyyYkYk.',
    '.kYkYYYYYYYYkYk.',
    '.kkkkkkkkkkkkkk.',
    '..kpppyyyyppPk..',
    '..kPPPPPPPPPPk..',
    '.kkkkkkkkkkkkkk.',
  ]
};

KI.SPRITES.deco_teleporter = {
  palette: { k: '#1a1626', m: '#b8c0cc', M: '#7c8594', p: '#a26bff', d: '#2a2a33', c: '#3ef0c8', C: '#1d93a8', l: '#bff8ec', w: '#f4f0e8', b: '#6b3e26' },
  rows: [
    '..kkkkkkkkkkkk..',
    '..kmmmmmmmmmMk..',
    '...kpdpdpdpdk...',
    '....kkkkkkkk....',
    '....Cc.lc.cC....',
    '....C.cl.c.C....',
    '....Cc.lc..C....',
    '....C.c.lc.C....',
    '....C.kkkk.C....',
    '....CckwbkkC....',
    '....C.kwwk.C....',
    '....C.kkkk.C....',
    '....C.l..c.C....',
    '....Cc..l.cC....',
    '....C.c..l.C....',
    '....C.lc..cC....',
    '....Cc..cl.C....',
    '....C.c.l..C....',
    '....CcClcCcC....',
    '..kkkkkkkkkkkk..',
    '.kmccccccccccMk.',
    '.kmmmmmmmmmmmMk.',
    'kMMMMMMMMMMMMMMk',
    'kkkkkkkkkkkkkkkk',
  ]
};

KI.SPRITES.deco_holo = {
  palette: { k: '#1a1626', c: '#5ff6ff', C: '#1d93a8', p: '#ff4fd8', P: '#ffb0f0', g: '#39ff88', m: '#b8c0cc', M: '#7c8594', d: '#2a2a33' },
  rows: [
    '...P.....c......',
    '..pPp...cCc..P..',
    '...P..c..c..pPp.',
    '...c...c.c...P..',
    '...c.P.cc...c...',
    '..cc.pPpc..cc...',
    '...c..Pc...c.g..',
    '...cc..c..cc.c..',
    '....c..c.c...c..',
    '.....c.cc...c...',
    '......ccc.cc....',
    '....CcccccccC...',
    '...kkkkkkkkkk...',
    '..kmmdcdcdcmMk..',
    '..kMMMMMMMMMMk..',
    '.kkkkkkkkkkkkkk.',
  ]
};

/* ---------- Besucher (16x24 wie CEOs) ---------- */

/* Investor: gruener Anzug, Goldkrawatte, Schnurrbart, Aktenkoffer */
KI.SPRITES.visitor_investor = {
  palette: { k: '#1a1626', h: '#1c1c24', H: '#4a4a5a', s: '#f0c4a0', t: '#cf9a74', n: '#2f6b4f', N: '#1f4a36', w: '#f2f2f2', y: '#ffd23f', Y: '#e0a419', b: '#24352d', B: '#18241e', f: '#3a2414', c: '#8b5a2b', C: '#5e3a18' },
  rows: [
    '................',
    '....kkkkkkkk....',
    '...khHHhhhhhk...',
    '...khhHHhhhhk...',
    '...khsssssshk...',
    '...kssksskssk...',
    '...ksssttsssk...',
    '...ktshhhhstk...',
    '...kttssssttk...',
    '....kttttttk....',
    '..kknNkwwkNnkk..',
    '.knnnNkyykNnnnk.',
    '.knNnnwyywnnNnk.',
    '.knNknnyynnkNnk.',
    '.knNknnYYnnkNnk.',
    '.knNknnnnnnkNnk.',
    '.ksskNnnnnNkssk.',
    '..kkkNNNNNNkkkkk',
    '....kbbbbbbkcyck',
    '....kbbkkbbkccck',
    '....kbBkkbBkCCCk',
    '....kbBkkbBkkkkk',
    '...kfffkkfffk...',
    '...kkkkkkkkkk...',
  ]
};
KI.SPRITES.visitor_investor_walk = {
  palette: KI.SPRITES.visitor_investor.palette,
  rows: [
    '................',
    '....kkkkkkkk....',
    '...khHHhhhhhk...',
    '...khhHHhhhhk...',
    '...khsssssshk...',
    '...kssksskssk...',
    '...ksssttsssk...',
    '...ktshhhhstk...',
    '...kttssssttk...',
    '....kttttttk....',
    '..kknNkwwkNnkk..',
    '.knnnNkyykNnnnk.',
    '.knNnnwyywnnNnk.',
    '.knNknnyynnkNnk.',
    '.knNknnYYnnkNnk.',
    '.knNknnnnnnkNnk.',
    '.ksskNnnnnNkssk.',
    '..kkkNNNNNNkkkkk',
    '....kbbbbbbkcyck',
    '...kbbk.kbbkccck',
    '..kbBk..kbBkCCCk',
    '..kbBk..kbBkkkkk',
    '.kfffk.kfffk....',
    '.kkkkk.kkkkk....',
  ]
};

/* Journalist: Hut mit Presseausweis im Band, Trenchcoat, Kamera vor der Brust, Ausweis am Revers */
KI.SPRITES.visitor_journalist = {
  palette: { k: '#1a1626', h: '#5a4632', H: '#3c2e20', p: '#ffffff', P: '#e04848', r: '#1e1a18', s: '#c98d64', t: '#a86e48', o: '#c8a46a', O: '#9c7c48', w: '#f2f2f2', c: '#2a2a33', l: '#7fd0ff', L: '#3a6ea8', b: '#3b4a5e', B: '#2a3646', f: '#5a3a22' },
  rows: [
    '................',
    '.....kkkkkk.....',
    '....khhhhhhk....',
    '....kHHHpPHk....',
    '..kkhhhhhhhhkk..',
    '...krssssssrk...',
    '...kssksskssk...',
    '...ksssttsssk...',
    '...ktsskksstk...',
    '....kttttttk....',
    '..kkoOkwwkOokk..',
    '.kooOokwwkpPook.',
    '.koOkcccwcckOok.',
    '.koOkcklLkckOok.',
    '.koOkckLlkckOok.',
    '.koOkcccccckOok.',
    '.ksskoOOOOokssk.',
    '...koOOOOOOok...',
    '...koOOkkOOok...',
    '....kbbkkbbk....',
    '....kbBkkbBk....',
    '....kbBkkbBk....',
    '...kfffkkfffk...',
    '...kkkkkkkkkk...',
  ]
};
KI.SPRITES.visitor_journalist_walk = {
  palette: KI.SPRITES.visitor_journalist.palette,
  rows: [
    '................',
    '.....kkkkkk.....',
    '....khhhhhhk....',
    '....kHHHpPHk....',
    '..kkhhhhhhhhkk..',
    '...krssssssrk...',
    '...kssksskssk...',
    '...ksssttsssk...',
    '...ktsskksstk...',
    '....kttttttk....',
    '..kkoOkwwkOokk..',
    '.kooOokwwkpPook.',
    '.koOkcccwcckOok.',
    '.koOkcklLkckOok.',
    '.koOkckLlkckOok.',
    '.koOkcccccckOok.',
    '.ksskoOOOOokssk.',
    '...koOOOOOOok...',
    '...koOOkkOOok...',
    '...kbbk.kbbk....',
    '..kbBk...kbBk...',
    '..kbBk....kbBk..',
    '.kfffk....kfffk.',
    '.kkkkk....kkkkk.',
  ]
};

/* Praktikant: Kapuzenpulli (Kapuze auf), Kordeln, Logo, Kaffeebecher mit Dampf */
KI.SPRITES.visitor_intern = {
  palette: { k: '#1a1626', c: '#2fb8c8', C: '#1f7f8f', r: '#e0b040', s: '#f6d0b0', t: '#d9a585', w: '#f4f4f4', y: '#ffd23f', j: '#4a6fb5', J: '#33508a', f: '#f4f4f4', L: '#3a3a44', m: '#f4f0e8', M: '#8a5a32', v: '#d0d8e0' },
  rows: [
    '................',
    '....kkkkkkkk....',
    '...kcccccccCk...',
    '..kcccccccccCk..',
    '..kccrrrrrrcCk..',
    '..kcrssssssrCk..',
    '..kcssksskssCk..',
    '..kctsssssstCk..',
    '..kcssskksssCk..',
    '..kCcttttttcCk..',
    '..kkcCkttkCckk..',
    '.kcCccwccwccCck.',
    '.kcCcccyycccCckv',
    '.kcCkccyycckCck.',
    '.kcCkcCCCCckCckv',
    '.kcCkcccccckLLLk',
    '.ksskccccccsmmmk',
    '..kkkCCCCCCkMMMk',
    '....kjjjjjjkmmmk',
    '....kjjkkjjkkkkk',
    '....kjJkkjJk....',
    '....kjJkkjJk....',
    '...kfffkkfffk...',
    '...kkkkkkkkkk...',
  ]
};
KI.SPRITES.visitor_intern_walk = {
  palette: KI.SPRITES.visitor_intern.palette,
  rows: [
    '................',
    '....kkkkkkkk....',
    '...kcccccccCk...',
    '..kcccccccccCk..',
    '..kccrrrrrrcCk..',
    '..kcrssssssrCk..',
    '..kcssksskssCk..',
    '..kctsssssstCk..',
    '..kcssskksssCk..',
    '..kCcttttttcCk..',
    '..kkcCkttkCckk..',
    '.kcCccwccwccCck.',
    '.kcCcccyycccCck.',
    '.kcCkccyycckCckv',
    '.kcCkcCCCCckCck.',
    '.kcCkcccccckLLLk',
    '.ksskccccccsmmmk',
    '..kkkCCCCCCkMMMk',
    '....kjjjjjjkmmmk',
    '...kjjk.kjjkkkkk',
    '..kjJk...kjJk...',
    '..kjJk....kjJk..',
    '.kfffk....kfffk.',
    '.kkkkk....kkkkk.',
  ]
};

/* ---------- Effekte (8x8) ---------- */

KI.SPRITES.fx_smoke = {
  palette: { l: '#d0d4da', a: '#9aa0aa', A: '#6b7280' },
  rows: [
    '...ll...',
    '.lllal..',
    'llaaaall',
    'laaAaaal',
    'laAAaAaa',
    '.aaAAAa.',
    '..aaaa..',
    '...AA...',
  ]
};

KI.SPRITES.fx_warn = {
  palette: { k: '#1a1626', y: '#ffd23f' },
  rows: [
    '...kk...',
    '..kyyk..',
    '.kykkyk.',
    '.kykkyk.',
    'kyykkyyk',
    'kyyyyyyk',
    'kyykkyyk',
    'kkkkkkkk',
  ]
};
