window.KI = window.KI || {}; KI.DATA = KI.DATA || {};

// Company tiers (late game)
KI.DATA.levels.push(
  { id: 6, name: 'Moon Base',         cost: 3e21, mult: 2, scene: 'moon' },
  { id: 7, name: 'Dyson Compute Ring', cost: 3e28, mult: 2, scene: 'dyson' }
);

// New AI types (late game)
KI.DATA.ais.push(
  { id: 'quant',    name: 'Quantum Marjoram 1',    desc: 'A quantum chip named after a herb. Right and wrong at the same time, until you look at the bill.', sprite: 'ai_quant',    baseCost: 3e11,  growth: 1.15, cycle: 450,  revenue: 1.35e9, reqLevel: 5, autoCost: 1e13 },
  { id: 'schwarm',  name: 'Mixtrail 8×7',          desc: 'Eight experts in one bag, like trail mix from Paris. Everyone talks at once.', sprite: 'ai_schwarm',  baseCost: 1e14,  growth: 1.16, cycle: 600,  revenue: 2.7e10, reqLevel: 6, autoCost: 3e15 },
  { id: 'sim',      name: 'Sorry 2 World-Sim',     desc: 'Simulates entire worlds as video. Physics apologizes in every frame.', sprite: 'ai_sim',      baseCost: 5e16,  growth: 1.16, cycle: 900,  revenue: 6e11,   reqLevel: 6, autoCost: 1e18 },
  { id: 'kosmos',   name: 'Stargait 9000',         desc: 'A 500-billion data center. Plans quarterly numbers for entire galaxies.', sprite: 'ai_kosmos',   baseCost: 3e19,  growth: 1.17, cycle: 1200, revenue: 1.2e13, reqLevel: 7, autoCost: 5e20 }
);

// Upgrades: 4 per new AI, following the pattern in data.js
// (thresholds 10/25/75/150; cost = 5e4 / 3e5 / 5e7 / 5e10 × baseCost)
KI.DATA.upgrades.push(
  // Quantum Marjoram (quant)
  { id: 'u_quant_profit_1', name: 'Superposition Turbo', desc: 'Marjoram revenue ×3. It is now faster and slower at the same time.', icon: '🌀', cost: 1.5e16,
    effect: { type: 'ai_profit', target: 'quant', value: 3 }, req: { type: 'ai_count', target: 'quant', value: 10 } },
  { id: 'u_quant_speed_1', name: 'Entanglement Clock', desc: 'Cycle time halved. Results arrive sooner, but are not any more reliable.', icon: '🔀', cost: 9e16,
    effect: { type: 'ai_speed', target: 'quant', value: 2 }, req: { type: 'ai_count', target: 'quant', value: 25 } },
  { id: 'u_quant_profit_2', name: 'Quantum Subscription', desc: 'Revenue ×3. The invoice sits in the mailbox in two states at once.', icon: '🧾', cost: 1.5e19,
    effect: { type: 'ai_profit', target: 'quant', value: 3 }, req: { type: 'ai_count', target: 'quant', value: 75 } },
  { id: 'u_quant_profit_3', name: 'Uncertainty Balance Sheet', desc: 'Revenue ×5. Whether the numbers are right is only known after the quarter.', icon: '🎲', cost: 1.5e22,
    effect: { type: 'ai_profit', target: 'quant', value: 5 }, req: { type: 'ai_count', target: 'quant', value: 150 } },

  // Mixtrail (schwarm)
  { id: 'u_schwarm_profit_1', name: 'Expert Bonus', desc: 'Mixtrail revenue ×3. Every expert now has its own department.', icon: '🐝', cost: 5e18,
    effect: { type: 'ai_profit', target: 'schwarm', value: 3 }, req: { type: 'ai_count', target: 'schwarm', value: 10 } },
  { id: 'u_schwarm_speed_1', name: 'Unison Beat', desc: 'Cycle time halved. Everyone now argues in the same rhythm.', icon: '🥁', cost: 3e19,
    effect: { type: 'ai_speed', target: 'schwarm', value: 2 }, req: { type: 'ai_count', target: 'schwarm', value: 25 } },
  { id: 'u_schwarm_profit_2', name: 'Herd Bonus', desc: 'Revenue ×3. Follow the herd and get a bonus nobody ordered.', icon: '🐑', cost: 5e21,
    effect: { type: 'ai_profit', target: 'schwarm', value: 3 }, req: { type: 'ai_count', target: 'schwarm', value: 75 } },
  { id: 'u_schwarm_profit_3', name: 'Shared Delusion', desc: 'Revenue ×5. The swarm unanimously agrees that it is right.', icon: '🦗', cost: 5e24,
    effect: { type: 'ai_profit', target: 'schwarm', value: 5 }, req: { type: 'ai_count', target: 'schwarm', value: 150 } },

  // Sorry 2 (sim)
  { id: 'u_sim_profit_1', name: 'Simulated Customers', desc: 'Sorry 2 revenue ×3. The customers are real, says the video.', icon: '🧪', cost: 2.5e21,
    effect: { type: 'ai_profit', target: 'sim', value: 3 }, req: { type: 'ai_count', target: 'sim', value: 10 } },
  { id: 'u_sim_speed_1', name: 'Time-Lapse Pitch', desc: 'Cycle time halved. The simulation skips the Q&A.', icon: '⏩', cost: 1.5e22,
    effect: { type: 'ai_speed', target: 'sim', value: 2 }, req: { type: 'ai_count', target: 'sim', value: 25 } },
  { id: 'u_sim_profit_2', name: 'Simulated Sponsorship', desc: 'Revenue ×3. The sponsors are simulated too. Scout’s honor.', icon: '🎭', cost: 2.5e24,
    effect: { type: 'ai_profit', target: 'sim', value: 3 }, req: { type: 'ai_count', target: 'sim', value: 75 } },
  { id: 'u_sim_profit_3', name: 'Reality in Beta', desc: 'Revenue ×5. Reality is still under review. Until then, the simulation runs.', icon: '🧬', cost: 2.5e27,
    effect: { type: 'ai_profit', target: 'sim', value: 5 }, req: { type: 'ai_count', target: 'sim', value: 150 } },

  // Stargait (kosmos)
  { id: 'u_kosmos_profit_1', name: 'Orbital Economics', desc: 'Stargait revenue ×3. The balance sheet now orbits the moon.', icon: '🛰️', cost: 1.5e24,
    effect: { type: 'ai_profit', target: 'kosmos', value: 3 }, req: { type: 'ai_count', target: 'kosmos', value: 10 } },
  { id: 'u_kosmos_speed_1', name: 'Light-Speed Meeting', desc: 'Cycle time halved. The meeting is over before the light arrives.', icon: '💡', cost: 9e24,
    effect: { type: 'ai_speed', target: 'kosmos', value: 2 }, req: { type: 'ai_count', target: 'kosmos', value: 25 } },
  { id: 'u_kosmos_profit_2', name: 'Galactic Roadmap', desc: 'Revenue ×3. The roadmap is printed in light-years, sadly upside down.', icon: '🌌', cost: 1.5e27,
    effect: { type: 'ai_profit', target: 'kosmos', value: 3 }, req: { type: 'ai_count', target: 'kosmos', value: 75 } },
  { id: 'u_kosmos_profit_3', name: 'Universal IPO', desc: 'Revenue ×5. The universe bought the stock. Details to follow.', icon: '🪐', cost: 1.5e30,
    effect: { type: 'ai_profit', target: 'kosmos', value: 5 }, req: { type: 'ai_count', target: 'kosmos', value: 150 } }
);

// Challenges
KI.DATA.challenges = [
  { id: 'c_no_ceo', rule: 'no_ceo', recInv: 15, name: 'Solo Founder Mode',
    desc: 'Rule: No CEOs. The founders do everything themselves, including being the boss.',
    goal: { type: 'level', value: 4 }, rewards: [ { type: 'global_profit', value: 1.5 } ],
    rewardText: 'All revenue ×1.5, permanently. The founders never needed a boss.' },
  { id: 'c_no_auto', rule: 'no_auto', recInv: 50, name: 'Manual Mode Hype',
    desc: 'Rule: No autopilot, not even the bundle. Every AI is cranked by hand.',
    goal: { type: 'runEarned', value: 5e21 }, rewards: [ { type: 'auto_cost', value: 0.5 } ],
    rewardText: 'Autopilot cost ×0.5, permanently. Handcraft pays off, at least on paper.' },
  { id: 'c_halluc_x3', rule: 'halluc_x3', recInv: 200, name: 'Triple Fantasy',
    desc: 'Rule: Hallucination rate tripled. The AI makes up twice as much, and you are proud of it.',
    goal: { type: 'runEarned', value: 3e23 }, rewards: [ { type: 'halluc_rate', value: 0.7 } ],
    rewardText: 'Hallucination rate ×0.7, permanently. Learned from everyone else’s mistakes.' },
  { id: 'c_cost_x2', rule: 'cost_x2', recInv: 500, name: 'Expensive Dreams',
    desc: 'Rule: All AI costs doubled. Hardware knows no discount and no shame.',
    goal: { type: 'runEarned', value: 1e25 }, rewards: [ { type: 'cost_mult', value: 0.9 } ],
    rewardText: 'AI costs ×0.9, permanently. The supplier took pity on you.' },
  { id: 'c_max_tier3', rule: 'max_tier3', recInv: 900, name: 'Three Kinds, Three Wonders',
    desc: 'Rule: Only the first three AI types can be bought. No more choice, just more enthusiasm.',
    goal: { type: 'runEarned', value: 5e18 },
    rewards: [ { type: 'ai_profit', target: 'mini', value: 5 }, { type: 'ai_profit', target: 'chat', value: 5 }, { type: 'ai_profit', target: 'code', value: 5 } ],
    rewardText: 'Revenue ×5 for Paperclip Pete, ChattyGBT and GitPassenger, permanently. The basics were always good.' },
  { id: 'c_rivals_x2', rule: 'rivals_x2', recInv: 1500, name: 'Rivals on Turbo',
    desc: 'Rule: Rivals start at 80% of your best league score and grow twice as fast. Hold rank 1 for 25 minutes straight. The competition found an energy drink.',
    goal: { type: 'league_hold', value: 1, secs: 1500 }, rewards: [ { type: 'league_score', value: 0.25 } ],
    rewardText: 'League score +25%, permanently. Winners write the leaderboard themselves.' }
];

// Skins (options tab)
KI.DATA.skins = [
  { id: 'classic', name: 'Classic',   desc: 'The default look. Blue, gold and a hint of overconfidence.', unlock: null,
    colors: ['#1a1f4a', '#f5c542', '#4fc3f7'] },
  { id: 'matrix',  name: 'Matrix Green', desc: 'Black and green, so everything looks like hacking, even the accounting.', unlock: { type: 'achievements', value: 10 },
    colors: ['#050805', '#00ff41', '#008f11'] },
  { id: 'amber',   name: 'Amber Terminal', desc: 'Warm orange like an eighties terminal. The headaches are retro too.', unlock: { type: 'achievements', value: 20 },
    colors: ['#1a0e00', '#ffb000', '#ff8c00'] },
  { id: 'handheld', name: 'Handheld Green', desc: 'Four shades of green like an old handheld display. Batteries included.', unlock: { type: 'challenges', value: 1 },
    colors: ['#9bbc0f', '#8bac0f', '#306230'] },
  { id: 'vapor',   name: 'Vaporwave', desc: 'Pink and teal for everyone who thought 1985 was the future.', unlock: { type: 'challenges', value: 3 },
    colors: ['#ff71ce', '#01cdfe', '#b967ff'] }
];

// IPO
KI.DATA.ipo = {
  title: 'Garage Intelligence Goes Public',
  desc: 'The company goes public. You sell a stake, the market buys the story. From now on, every quarter counts.',
  beatHeadlines: [
    'Record quarter: The stock climbs, the garage becomes a legend.',
    'Analysts call the report “surprisingly concrete”. That’s new.',
    'The exchange celebrates with a bell nobody could find.',
    'Earnings beat the plan, the board is already rehearsing its moon speech.',
    'Investors applaud. Some applaud twice, by accident.',
    'Price target doubled, price reality acknowledged and ignored.'
  ],
  missHeadlines: [
    'Profit warning: The quarter was honest, and it hurts.',
    'The stock falls, the board says “volatility” and means “panic”.',
    'Analysts find a hole in the balance sheet. It has a name.',
    'Earnings missed. The press officer missed the deadline too.',
    'Price slide: Investors ask about the vision, the vision is on vacation.',
    'Profit warning with glitter. Glitter does nothing against losses.'
  ]
};

// Achievements v3
KI.DATA.achievementsV3 = [
  { id: 'a3_ipo_1', name: 'Bell Rung', desc: 'The company is public. The bell sounds like an alarm clock.', icon: '🔔', cond: { type: 'ipo', value: 1 } },
  { id: 'a3_quarters_5', name: 'Quarter Runner', desc: 'Beat five quarters in total. The report now gets read aloud.', icon: '📅', cond: { type: 'quarters_beat', value: 5 } },
  { id: 'a3_quarters_20', name: 'Eternal Record Quarter', desc: 'Beat 20 quarters in total. The analysts have stopped doubting.', icon: '🏆', cond: { type: 'quarters_beat', value: 20 } },
  { id: 'a3_challenge_1', name: 'First Challenge', desc: 'Beat a challenge. The coach is proud, and so is the stapler.', icon: '🎯', cond: { type: 'challenges', value: 1 } },
  { id: 'a3_challenge_6', name: 'Challenge Master', desc: 'All six challenges done. The trophy is made of cardboard.', icon: '🥇', cond: { type: 'challenges', value: 6 } },
  { id: 'a3_level_7', name: 'In the Ring', desc: 'Dyson Compute Ring reached. The sun now pays the power bill, in theory.', icon: '☀️', cond: { type: 'level', value: 7 } },
  { id: 'a3_kosmos_1', name: 'Rising Star', desc: 'First Stargait deployed. It has already promoted itself.', icon: '🌠', cond: { type: 'ai_count', target: 'kosmos', value: 1 } },
  { id: 'a3_skin_3', name: 'Color Theory', desc: 'Three skins unlocked. The design team finally has a job.', icon: '🎨', cond: { type: 'skins', value: 3 } }
];

// New headlines (moon, Dyson, stock market)
KI.DATA.newsV3 = [
  'Moon base opens, cafeteria serves only crater soup.',
  'The moon confirms receipt of the parcel, the invoice remains unrequested.',
  'Dyson Compute Ring completed, power bill accidentally issued in watts.',
  'Sunlight now converted into quarterly numbers, critics are dazzled.',
  'Stargait 9000 takes over oversight, Earth asks for feedback.',
  'Analysts: The moon is a key location, says moon marketing.',
  'Exchange reports all-time high, bell sounds like whistling.',
  'Quarterly report reaches the moon, reply comes from orbit.',
  'Lunar-level profit warning: gravity was not in the budget.',
  'Compute ring casts a shadow on Earth, gardener calls the company.',
  'Investor buys shares in a company on the moon, delivery in three quarters.',
  'Stargait 9000 publishes annual report in light-years, reading time unknown.'
];

// End v3
