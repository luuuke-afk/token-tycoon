/* TOKEN TYCOON – Pixel-Sprites v3 (zusaetzliche KI-Icons)
 * Format wie sprites.js: { palette: { zeichen: '#rrggbb' }, rows: [...] }, '.' = transparent.
 * Muss NACH sprites.js geladen werden (sprites.js setzt KI.SPRITES neu). Eigene Entwuerfe. */
window.KI = window.KI || {};
KI.SPRITES = KI.SPRITES || {};

KI.SPRITES.ai_quant = {
  palette: { k: '#1a1626', v: '#a26bff', V: '#6c3fc4', c: '#3ef0c8', C: '#1d93a8', w: '#ffffff' },
  rows: [
    '.......cc.......',
    '......c..c......',
    '......c..c......',
    '......c..c......',
    '......kkkk......',
    '.....kwvvck.....',
    '....kwvvvcVk....',
    '.CCCkvvvvcVkCCC.',
    'c...kvvvvcVk...w',
    '.cccccccccccccc.',
    '.....kVVVck.....',
    '......kkkk......',
    '......c..c......',
    '......w..c......',
    '......c..c......',
    '.......cc.......',
  ]
};

KI.SPRITES.ai_schwarm = {
  palette: { k: '#1a1626', y: '#ffd23f', Y: '#e0a419', w: '#fff6c2', o: '#ff9f43' },
  rows: [
    '.......kk.......',
    '......kyyk......',
    '.....okyYko.....',
    '..kk.o.kk.o.kk..',
    '.kyyk..oo..kyyk.',
    '.kyYk..oo..kyYk.',
    '..kk.o.kk.o.kk..',
    '..oo..kwyk..oo..',
    '..oo..kyYk..oo..',
    '..kk.o.kk.o.kk..',
    '.kyyk..oo..kyyk.',
    '.kyYk..oo..kyYk.',
    '..kk.o.kk.o.kk..',
    '.....okyyko.....',
    '......kyYk......',
    '.......kk.......',
  ]
};

KI.SPRITES.ai_sim = {
  palette: { k: '#1a1626', T: '#6b7a90', d: '#0f1a14', g: '#39ff88', G: '#1f7a48', w: '#e8fbff', c: '#3ed8f0', C: '#1d93a8' },
  rows: [
    '................',
    'kkkkkkkkkkkkkkkk',
    'kTTTTTTTTTTTTTTk',
    'kTdGdddwwdddddTk',
    'kTdGdwwwwwwdddTk',
    'kTdddccwwCCdGdTk',
    'kTdddcccCCCdGdTk',
    'kTdddcccCCCdddTk',
    'kTddddccCCddddTk',
    'kTGGGGGGGGGGGGTk',
    'kTgddgdggdgddgTk',
    'kTggggggggggggTk',
    'kTTTTTTTTTTTgTTk',
    'kkkkkkkkkkkkkkkk',
    '......kTTk......',
    '....kkkkkkkk....',
  ]
};

KI.SPRITES.ai_kosmos = {
  palette: { k: '#0a0614', w: '#ffffff', y: '#ffd23f', p: '#ff4fd8', P: '#ffb0f0', b: '#8a6bff', B: '#3b3fa8', c: '#5ff6ff' },
  rows: [
    '.w..........c...',
    '...Bbbbbb.......',
    '..B......bb.....',
    '.B.........p..w.',
    '.B.........pp...',
    '...........Pp...',
    '.....kkkkkkP....',
    '....kwywkywk....',
    '....kwykkywk....',
    '....Pkkkkkk.....',
    '...pP...........',
    '...pp.........B.',
    '.w..p.........B.',
    '.....bb......B..',
    '.......bbbbbB...',
    '...c..........w.',
  ]
};
