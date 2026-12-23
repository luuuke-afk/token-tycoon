window.KI = window.KI || {}; KI.DATA = KI.DATA || {};

// Company chronicle (v0.10): 12 chapters, 3 tasks each (types from E.check), reward in seconds of income.
// Tasks lock in. Trophy shape from TROPHY: cup, star, disk, rocket, gem, chip (no two neighbors alike).
// Text lengths: title <= 24, intro <= 120, doneText <= 100 characters.

KI.DATA.chronicle = [
  // --- Example from DESIGN.md ---
  { id: 'ch01', title: 'Garage Company', intro: 'One Paperclip Pete, three moving boxes and a dream. Time to get out of the garage.',
    tasks: [{ type: 'level', value: 1 }, { type: 'ceos', value: 1 }, { type: 'research', value: 1 }],
    reward: { secs: 60 }, trophy: { shape: 'cup', color: '#c8a256' },
    doneText: 'The garage is history. The oil stain stays as a monument.' },
  // --- More chapters ---
  { id: 'ch02', title: 'Office with a Plant', intro: 'A real desk, a plant, and the hope that it survives.',
    tasks: [{ type: 'level', value: 2 }, { type: 'deco', value: 3 }, { type: 'ai_count', target: 'agent', value: 10 }],
    reward: { secs: 90 }, trophy: { shape: 'star', color: '#ffe066' },
    doneText: 'The office is done. The plant is alive, at least on paper.' },
  { id: 'ch03', title: 'Ring the Bell', intro: 'The exchange is waiting, the press release is ready, the suit only half fits.',
    tasks: [{ type: 'level', value: 3 }, { type: 'ipo', value: 1 }, { type: 'research', value: 5 }],
    reward: { secs: 120 }, trophy: { shape: 'disk', color: '#7fd1ff' },
    doneText: 'Bell rung. The janitor hung it back up afterwards.' },
  { id: 'ch04', title: 'League Air', intro: 'The league notices us for the first time. We glance back, briefly and nervously.',
    tasks: [{ type: 'level', value: 5 }, { type: 'league_rank', value: 1 }, { type: 'quarters_beat', value: 5 }],
    reward: { secs: 150 }, trophy: { shape: 'gem', color: '#7dff9a' },
    doneText: 'Rank one in the league, at least for one Tuesday morning.' },
  { id: 'ch05', title: 'The First Exit', intro: 'Sell, start over, keep the investors. Sounds crazy, but it is a method.',
    tasks: [{ type: 'prestige', value: 1 }, { type: 'investors', value: 5 }, { type: 'halluc_fixed', value: 10 }],
    reward: { secs: 180 }, trophy: { shape: 'rocket', color: '#ff6a4a' },
    doneText: 'First exit celebrated. The garage took us back anyway.' },
  { id: 'ch06', title: 'Second Attempt', intro: 'New attempt, old mistakes, better slides. The challenge is already waiting.',
    tasks: [{ type: 'prestige', value: 2 }, { type: 'challenges', value: 1 }, { type: 'research', value: 10 }],
    reward: { secs: 240 }, trophy: { shape: 'chip', color: '#d7d7e0' },
    doneText: 'Second exit survived. The slides are finally typo-free.' },
  { id: 'ch07', title: 'Quarter Rush', intro: 'Beat twenty quarters, reach the Moon Base, count investors like stars.',
    tasks: [{ type: 'quarters_beat', value: 20 }, { type: 'level', value: 6 }, { type: 'investors', value: 50 }],
    reward: { secs: 300 }, trophy: { shape: 'cup', color: '#c8a256' },
    doneText: 'The quarterly report is poetry. Nobody read it.' },
  { id: 'ch08', title: 'The Packed Lobby', intro: 'A hundred and fifty investors, twenty-five visitors, six exits. The lobby gets crowded.',
    tasks: [{ type: 'investors', value: 150 }, { type: 'visitors', value: 25 }, { type: 'prestige', value: 6 }],
    reward: { secs: 360 }, trophy: { shape: 'star', color: '#ffe066' },
    doneText: 'The lobby is full. The coffee machine has requested backup.' },
  { id: 'ch09', title: 'Org Chart Overflow', intro: 'Eight executives, seven exits, twenty research nodes. The org chart needs space.',
    tasks: [{ type: 'ceos', value: 8 }, { type: 'prestige', value: 7 }, { type: 'research', value: 20 }],
    reward: { secs: 420 }, trophy: { shape: 'disk', color: '#7fd1ff' },
    doneText: 'The org chart broke the printer. The boxes are decoration now.' },
  { id: 'ch10', title: 'A Thousand Investors', intro: 'A thousand investors, ten decor items, forty-five achievements. The bank account is laughing.',
    tasks: [{ type: 'investors', value: 1000 }, { type: 'deco', value: 10 }, { type: 'achievements', value: 45 }],
    reward: { secs: 480 }, trophy: { shape: 'gem', color: '#7dff9a' },
    doneText: 'A thousand investors clap at once. It sounds like rain on a tin roof.' },
  { id: 'ch11', title: 'The Singularity', intro: 'The first singularity is mandatory. Four perks and three challenges are the bonus round.',
    tasks: [{ type: 'singularity', value: 1 }, { type: 'perks', value: 4 }, { type: 'challenges', value: 3 }],
    reward: { secs: 540 }, trophy: { shape: 'rocket', color: '#ff6a4a' },
    doneText: 'The company reinvented itself. The board will notice on Monday.' },
  { id: 'ch12', title: 'The End of the Curve', intro: 'Four singularities, twelve perks, six challenges. Now it becomes legend.',
    tasks: [{ type: 'singularity', value: 4 }, { type: 'perks', value: 12 }, { type: 'challenges', value: 6 }],
    reward: { secs: 600 }, trophy: { shape: 'chip', color: '#d7d7e0' },
    doneText: 'The curve has ended. Only the legend remains, and it is not talking.' }
];

// Credits (chapter 12 done): title, 8 lines (<= 60 chars each), TOKI farewell (<= 160), legend intro.
KI.DATA.chronicleFinale = {
  title: 'CREDITS',
  lines: [
    'One garage, three moving boxes and a Paperclip Pete.',
    'They only wanted answers. We shipped ChattyGBT.',
    'Hundreds of prompts, zero sleep, one oil stain monument.',
    'The investors came, saw, and stayed for coffee.',
    'Exits were celebrated, the garage took us back.',
    'Hallucinations fixed. The excuses stayed anyway.',
    'The singularity came, saw, and stayed. As planned.',
    'Thanks for playing. The compute cycles keep running.'
  ],
  toki: 'TOKI: I made the coffee, polished the numbers and delivered the future on time. See you next quarter.',
  legendIntro: 'Legend Mode: From now on, it is only stars and records.'
};

// Tips (one-time each): chron = first look at the chronicle, cascade = backfill for old saves ({n} = chapters), legendStar = legend star ({n} = star number).
KI.DATA.chronicleTips = {
  chron: 'Tip: Completed tasks stay completed, even when an exit resets everything.',
  cascade: 'Old save detected: {n} chapters backfilled. The garage says hi.',
  legendStar: 'Legend Star {n}: A record without an asterisk is just a rumor.'
};

// Achievements (format like achievementsV3/V4; cond.type = chapters | stars).
KI.DATA.achievementsV6 = [
  { id: 'a6_chapters_1', name: 'First Chapter', desc: 'The garage company is history. The oil stain celebrates too.', icon: '📜', cond: { type: 'chapters', value: 1 } },
  { id: 'a6_chapters_6', name: 'Halftime in the Archive', desc: 'Six chapters written. The archive needs a second shelf.', icon: '🗂️', cond: { type: 'chapters', value: 6 } },
  { id: 'a6_chapters_12', name: 'Complete Chronicle', desc: 'All twelve chapters done. A publisher is asking about the rights.', icon: '🏛️', cond: { type: 'chapters', value: 12 } },
  { id: 'a6_stars_5', name: 'Serial Legend', desc: 'Five legend stars collected. The stars are useless, but they sparkle.', icon: '🌟', cond: { type: 'stars', value: 5 } }
];

// Headlines about the chronicle and legend mode.
KI.DATA.newsV6 = [
  'Company chronicle published, chapter one opens with an oil stain.',
  'Chapter complete, trophy placed on the shelf between two dust bunnies.',
  'History backfilled: The garage retroactively gets a door.',
  'The board reads the chronicle and asks for a version without footnotes.',
  'Credits roll, nobody in the audience cries, but many clear their throats.',
  'Legend star awarded, accounting asks what a star costs.',
  'One chapter closed, three new tasks opened, the coffee is cold.',
  'The chronicle keeps growing, so do the compute cycles, and the excuses.'
];
