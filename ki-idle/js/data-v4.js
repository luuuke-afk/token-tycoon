window.KI = window.KI || {}; KI.DATA = KI.DATA || {};

// Singularity (2nd prestige layer)
KI.DATA.singularity = {
  keepInvestors: 0.5,                      // fallback if keepBySg is missing
  keepBySg: [0.5, 0.5, 0.5, 0.6, 0.7],     // share of investors that survives the singularity; index = previous singularities, last value repeats
  minInvestors: 2000,
  div: 24,
  exp: 1,
  coreBonus: 30,
  title: 'Singularity: The Company Becomes Itself',
  desc: 'You reset the company but keep everything you learned. The AI does not get smarter, just more confident.',
  warn: 'Warning: Research, office decor and some of your investors will be lost ({keep}% stay). Achievements, skins and cores remain. The company remains too, says the board.',
  headlines: [
    'Singularity triggered: The AI has overtaken the board, the board has not noticed.',
    'All investors withdrawn, the company stays out of habit.',
    'Office decor goes into storage, the coffee machine weeps quietly.',
    'Cores generated: Physics asks whether that is patented.',
    'Restart without investors: The garage waits, it knows how this story goes.'
  ]
};

// Core perks (buy once, cost singularity cores)
KI.DATA.corePerks = [
  { id: 'k_start_level', name: 'Head Start Certificate', desc: 'Every new run starts at company tier 2. The certificate is laminated, the office is not.', icon: '📜', cost: 10, effect: { type: 'start_level', value: 1 } },
  { id: 'k_start_auto', name: 'Autopilot DNA', desc: 'The first 3 AI types run on their own from the start. Nobody asked them.', icon: '🧬', cost: 10, effect: { type: 'start_auto', value: 3 } },
  { id: 'k_inv_power', name: 'Investor Charm', desc: 'Each investor gives +12% instead of +10%. He has heard the pitch three times now.', icon: '💼', cost: 50, effect: { type: 'inv_power', value: 0.12 } },
  { id: 'k_fp_mult', name: 'Double Thinking Time', desc: 'Research points ×2. The researchers got a second brain. Borrowed.', icon: '🧠', cost: 50, effect: { type: 'fp_mult', value: 2 } },
  { id: 'k_quarter_target', name: 'Modest Goals', desc: 'Quarterly target only 1.1 instead of 1.2. The board slowed itself down, out of compassion.', icon: '📉', cost: 50, effect: { type: 'quarter_target', value: 1.1 } },
  { id: 'k_offline_mult', name: 'Night Shift Module', desc: 'Offline income ×2. The AI works nights because it has never heard of clocking out.', icon: '🌙', cost: 50, effect: { type: 'offline_mult', value: 2 } },
  { id: 'k_halluc_autofix', name: 'Self-Correction Module', desc: '50% of hallucinations fix themselves, with a bonus. The correction hallucinates too.', icon: '🩹', cost: 250, effect: { type: 'halluc_autofix', value: 0.5 } },
  { id: 'k_keep_ceo', name: 'Loyal First CEO', desc: 'The first CEO stays on board after an exit. His suitcase is packed anyway.', icon: '👔', cost: 250, effect: { type: 'keep_ceo', value: 1 } },
  { id: 'k_rival_handicap', name: 'Rival Ankle Monitor', desc: 'Rival scores grow only ×0.7. The competition ordered the ankle monitor itself.', icon: '🔗', cost: 250, effect: { type: 'rival_handicap', value: 0.7 } },
  { id: 'k_speed_all', name: 'Turbo Tempo', desc: 'All cycles ×1.5 faster. The tempo is so high the time clocks count along.', icon: '⚡', cost: 500, effect: { type: 'speed_all', value: 1.5 } },
  { id: 'k_ipo_twice', name: 'Encore IPO', desc: 'You can go public twice per run. The bell got a spare hammer.', icon: '🔔', cost: 500, effect: { type: 'ipo_twice', value: 1 } },
  { id: 'k_global_profit', name: 'Universal Revenue', desc: 'All revenue ×3. Accounting now calculates in ALL CAPS, it looks more serious.', icon: '💰', cost: 500, effect: { type: 'global_profit', value: 3 } }
];

// Office decor (bought with money, once each, visible in the scene)
KI.DATA.deco = [
  { id: 'kaffee', name: 'Coffee Machine 9000', desc: 'Beeps when the coffee is ready, and when you just walk past.', sprite: 'deco_kaffee', cost: 2e3, reqLevel: 0, effect: { type: 'speed_all', value: 1.05 } },
  { id: 'pflanze', name: 'Office Plant Ficus Zero', desc: 'Filters the air and makes the hallucinations a little quieter.', sprite: 'deco_pflanze', cost: 1e5, reqLevel: 1, effect: { type: 'halluc_rate', value: 0.9 } },
  { id: 'sitzsack', name: 'Beanbag of Ideas', desc: 'Where the best ideas are born, usually right before falling asleep.', sprite: 'deco_sitzsack', cost: 2e5, reqLevel: 1, effect: { type: 'global_profit', value: 1.05 } },
  { id: 'arcade', name: 'Guess-o-Matic Arcade', desc: 'A game nobody ever wins, yet everyone plays it every day.', sprite: 'deco_arcade', cost: 5e6, reqLevel: 2, effect: { type: 'global_profit', value: 1.05 } },
  { id: 'whiteboard', name: 'Whiteboard Full of Formulas', desc: 'Nobody knows what the arrows mean. The investors nod anyway.', sprite: 'deco_whiteboard', cost: 2e7, reqLevel: 2, effect: { type: 'fp_mult', value: 1.25 } },
  { id: 'aquarium', name: 'Aquarium with Feedback Fish', desc: 'The fish gives feedback. Mostly just a blub, but an expensive one.', sprite: 'deco_aquarium', cost: 1e9, reqLevel: 3, effect: { type: 'offline_mult', value: 1.25 } },
  { id: 'kicker', name: 'Strategy Foosball Table', desc: 'Departments settle their quarterly goals here. A draw counts as success.', sprite: 'deco_kicker', cost: 5e11, reqLevel: 4, effect: { type: 'global_profit', value: 1.05 } },
  { id: 'statue', name: 'Golden Mascot Statue', desc: 'A solid gold mascot nobody is allowed to touch. The press loves it.', sprite: 'deco_statue', cost: 5e14, reqLevel: 5, effect: { type: 'global_profit', value: 1.08 } },
  { id: 'teleporter', name: 'Coffee Teleporter', desc: 'Delivers coffee to your desk before anyone has ordered it.', sprite: 'deco_teleporter', cost: 2e23, reqLevel: 6, effect: { type: 'speed_all', value: 1.05 } },
  { id: 'holo', name: 'Hologram Garden', desc: 'Virtual trees, real power bill. Sadly, the gardeners are just pictures.', sprite: 'deco_holo', cost: 2e28, reqLevel: 7, effect: { type: 'global_profit', value: 1.1 } }
];

// Visitors (walk through the office, clicking rewards)
KI.DATA.visitors = [
  { id: 'investor', name: 'Suit', sprite: 'visitor_investor', reward: { type: 'cash', seconds: 45 },
    lines: [
      'I have an idea. The idea has money.',
      'Good quarter. Show me the slide.',
      'I bring capital. And a smile.',
      'Five minutes, then we sign.'
    ] },
  { id: 'journalist', name: 'Reporter', sprite: 'visitor_journalist', reward: { type: 'buff_profit', mult: 2, seconds: 20 },
    lines: [
      'One photo, please don’t blink.',
      'Is the AI intelligent? Say yes.',
      'I only write what I have seen.',
      'Put that in three sentences for me.'
    ] },
  { id: 'intern', name: 'Intern', sprite: 'visitor_intern', reward: { type: 'buff_speed', mult: 2, seconds: 15 },
    lines: [
      'Coffee for the boss, coffee for the team.',
      'I’m new, but I learn everything.',
      'Slides done, just missing the numbers.',
      'I asked the AI. It says yes.'
    ] }
];

// Overheating (rack glows, click in time or it stalls)
KI.DATA.overheat = {
  fixedLines: [
    'Cooled! The rack hums happily and cools itself a little more.',
    'Blown out in time. The fan briefly praised itself for it.',
    'Cooled! The fan was actually used properly today.',
    'No fire department needed. A bucket of water and some courage did it.',
    'Glowing stopped. The AI says it knew that all along.'
  ],
  missedLines: [
    'Too late: The rack made smoke and is now sulking.',
    'Missed. The rack stands still and counts the seconds.',
    'The rack gave up and is waiting for a maintenance ticket.',
    'Cooled too late. The silence in the office is suddenly very loud.',
    'Smoke rises, cycles pause. Someone is calling the janitor.'
  ]
};

// Achievements v4
KI.DATA.achievementsV4 = [
  { id: 'a4_singularity_1', name: 'Born Again', desc: 'First singularity triggered. The company barely recognizes itself.', icon: '✨', cond: { type: 'singularity', value: 1 } },
  { id: 'a4_singularity_3', name: 'Serial Reincarnation', desc: 'Three singularities done. The board believes it was a plan.', icon: '🔄', cond: { type: 'singularity', value: 3 } },
  { id: 'a4_cores_10', name: 'Core Meltdown', desc: 'Ten cores spent. The balance sheet has scorch marks.', icon: '💠', cond: { type: 'cores_spent', value: 10 } },
  { id: 'a4_deco_5', name: 'Interior Enthusiast', desc: 'Five office decor items bought. The interior designer is already writing the invoice.', icon: '🪴', cond: { type: 'deco', value: 5 } },
  { id: 'a4_deco_10', name: 'Showroom Office', desc: 'All ten decor items bought. Visitors ask if this is a museum.', icon: '🖼️', cond: { type: 'deco', value: 10 } },
  { id: 'a4_visitors_10', name: 'Volunteer Doorman', desc: 'Ten visitors greeted. The door now squeaks in a friendly way.', icon: '🚪', cond: { type: 'visitors', value: 10 } },
  { id: 'a4_visitors_50', name: 'Unpaid Concierge', desc: '50 visitors greeted. The welcome works, the front desk sleeps.', icon: '🎫', cond: { type: 'visitors', value: 50 } },
  { id: 'a4_overheat_25', name: 'On-Call Fire Brigade', desc: '25 overheats cooled in time. Fire safety gets a place of honor.', icon: '🧯', cond: { type: 'overheat_fixed', value: 25 } }
];

// New headlines (singularity, office, visitors)
KI.DATA.newsV4 = [
  'Singularity triggered: The company stays, only the past is gone.',
  'Cores distributed, Envidia immediately asks if they can be turned into GPUs.',
  'Company reborn: The garage kept the key.',
  'Office decor reaches museum level, janitor demands admission.',
  'Visitors report it smells of coffee and the future.',
  'Overheated rack triggers alarm, alarm gets reused as press release.',
  'Smoke cloud over the office, the board calls it cloud storage.',
  'Intern fixes the coffee machine, it asks for a salary.',
  'Reporter writes: “The AI thinks faster, the office runs behind.”',
  'Investor arrives with briefcase, leaves with notes, forgets business card.',
  'Head Start Certificate laminated, expires at the end of the quarter.',
  'Goggle DeepMined and HalfOpen AI release on the same day, the leaderboard gives up.'
];

// End v4
