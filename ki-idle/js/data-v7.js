window.KI = window.KI || {}; KI.DATA = KI.DATA || {};

// Exit with stage (v0.17): term sheets, late board events, exit headlines, achievements.
// Perk/catch ranges: DESIGN.md v0.17 section 1. Board effect types and ranges: DESIGN.md v0.9.
// Option comments: seconds value of the option (chance: expected value).

// Term sheets: 12 buyers. minExits: 3x 0, then 1..9 one each. Exactly 1 perk per card, 0-1 catch.
KI.DATA.termSheets = [
  // --- Examples from DESIGN.md ---
  { id: 'ts_halfopen', buyer: 'HalfOpen AI', title: 'Capped-Profit Merger', minExits: 0,
    text: 'They promise to stay a nonprofit. The profit cap is 100× and negotiable.',
    perks: [{ type: 'global_profit', value: 1.4 }], catch: [{ type: 'cost_mult', value: 1.15 }] },
  { id: 'ts_goggle', buyer: 'Goggle DeepMined', title: 'Acqui-Rename', minExits: 0,
    text: 'Your product lives on. Under a new name every quarter.',
    perks: [{ type: 'fp_mult', value: 2 }], catch: [] },
  // --- More buyers ---
  { id: 'ts_xwhatever', buyer: 'X-Whatever AI', title: 'Platform Pivot', minExits: 0,
    text: 'Your logo is now a single letter. Nobody is sure which one, including the board.',
    perks: [{ type: 'start_auto', value: 2 }], catch: [{ type: 'auto_cost', value: 1.5 }] },
  { id: 'ts_metaphor', buyer: 'Metaphor Platforms', title: 'Virtual HQ Buyout', minExits: 1,
    text: 'Your office moves into a headset. The rent is paid in avatars.',
    perks: [{ type: 'global_speed', value: 1.27 }], catch: [{ type: 'cost_mult', value: 1.15 }] },
  { id: 'ts_entropic', buyer: 'Entropic', title: 'Helpful Acquisition', minExits: 2,
    text: 'Your model gets a safety team. Your invoices get a safety team too.',
    perks: [{ type: 'global_profit', value: 1.27 }], catch: [{ type: 'cost_mult', value: 1.2 }] },
  { id: 'ts_envidia', buyer: 'Envidia', title: 'GPU Handshake', minExits: 3,
    text: 'Your servers get priority chips. Everyone else gets a waitlist and a podcast.',
    perks: [{ type: 'cost_mult', value: 0.85 }], catch: [{ type: 'global_speed', value: 0.85 }] },
  { id: 'ts_huggy', buyer: 'Huggy Face Hub', title: 'Open-Weight Cuddle', minExits: 4,
    text: 'Your model goes open. The community fixes it, renames it and posts it on Tuesday.',
    perks: [{ type: 'league_score', value: 0.15 }], catch: [{ type: 'global_profit', value: 0.85 }] },
  { id: 'ts_deepsnoop', buyer: 'DeepSnoop', title: 'Consent Paragraph Forty', minExits: 5,
    text: 'Your users become training data. Consent was in paragraph forty, under the cookie banner.',
    perks: [{ type: 'global_profit', value: 1.55 }], catch: [{ type: 'auto_cost', value: 1.8 }] },
  { id: 'ts_fund', buyer: 'Quarterly Lighthouse Fund', title: 'Exit-Forward Fund', minExits: 6,
    text: 'Your payout comes in cash and in future promises. Mostly the promises.',
    perks: [{ type: 'offline', value: 1.5 }], catch: [] },
  { id: 'ts_sovereign', buyer: 'Sovereign Compute Wealth Fund', title: 'Nation-Scale Ambition', minExits: 7,
    text: 'Your AI becomes a national priority. So do your taxes.',
    perks: [{ type: 'fp_mult', value: 2.25 }], catch: [{ type: 'cost_mult', value: 1.2 }] },
  { id: 'ts_brainrot', buyer: 'Brainrot Holdings', title: 'Viral Roll-Up', minExits: 8,
    text: 'Your name becomes a meme on a trading app. Nobody checks the numbers.',
    perks: [{ type: 'exit_inv', value: 1.15 }], catch: [{ type: 'global_profit', value: 0.85 }] },
  { id: 'ts_bayside', buyer: 'Bayside Cognition Group', title: 'Pilot Forever', minExits: 9,
    text: 'Your pilot becomes a permanent contract. Legal calls it temporary.',
    perks: [{ type: 'start_auto', value: 3 }], catch: [{ type: 'auto_cost', value: 1.8 }] }
];

// Late board events (10): minExits 3 ×4, minLevel 6 ×3, minSg 1 ×3. Schema like boardEvents (data-v5).
// Option values in comments (seconds). Spread per event <= 25 s, >= 1 risk-free option, >= 5 events with chance.
KI.DATA.boardEventsV7 = [
  { id: 'bd_v7_second_exit', minLevel: 3, minExits: 3, title: 'The Lawyer Wants a Second Exit',
    text: 'Legal found a clause that lets you sell the company twice. Nobody read the other clauses.',
    options: [
      { label: 'Sign the Sequel', effects: [{ type: 'cash', secs: 40 }], resultText: 'The second signature is a bit shaky. It still counts.' }, // 40 s
      { label: 'Negotiate Hard', effects: [{ type: 'chance', p: 0.5,
          win: [{ type: 'profit', mult: 1.6, dur: 90 }], lose: [{ type: 'profit', mult: 0.9, dur: 60 }] }],
        resultText: 'The lawyer wins and asks for a bonus. Revenue ×1.6 for 90 seconds.',
        failText: 'The lawyer loses the clause and the coffee. Revenue ×0.9 for a minute.' } // 24 s
    ],
    timeout: { effects: [], resultText: 'The clause was in a different PDF. Nobody can find it now.' } },
  { id: 'bd_v7_cloud_credits', minLevel: 3, minExits: 3, title: 'The Cloud Bill Has a Friend',
    text: 'A cloud provider offers credits in exchange for a logo on your homepage. The logo is very large.',
    options: [
      { label: 'Accept the Credits', effects: [{ type: 'chance', p: 0.5,
          win: [{ type: 'speed', mult: 1.6, dur: 90 }], lose: [{ type: 'profit', mult: 0.9, dur: 60 }] }],
        resultText: 'The logo goes up, the servers go up. Speed ×1.6 for 90 seconds.',
        failText: 'The logo is too big for the footer. Revenue ×0.9 for a minute.' }, // 24 s
      { label: 'Decline, Keep the Pride', effects: [{ type: 'cash', secs: 25 }],
        resultText: 'The pride is free. The invoice is not, but it is later.' } // 25 s
    ],
    timeout: { effects: [], resultText: 'The credits expire at midnight. So do the servers, briefly.' } },
  { id: 'bd_v7_doomer_podcast', minLevel: 4, minExits: 3, title: 'The Doomer Podcast Wants a Guest',
    text: 'They want the CEO to explain, in one hour, why the world will be fine. Fine.',
    options: [
      { label: 'Send the CEO', effects: [{ type: 'rival', target: 'random', pts: -60 }],
        resultText: 'The CEO says “trust us” for an hour. A rival gets the bad review.' }, // 20 s
      { label: 'Pay for the Slot', effects: [{ type: 'cash', secs: 40 }],
        resultText: 'The slot is sponsored. The podcast thanks you with a jingle.' } // 40 s
    ],
    timeout: { effects: [], resultText: 'The podcast books a different expert, who agrees with everything.' } },
  { id: 'bd_v7_offsite', minLevel: 4, minExits: 3, title: 'HR Wants an Offsite Retreat',
    text: 'The offsite is a hiking trip. The team is not hiking. The team is in a hotel lobby.',
    options: [
      { label: 'Approve the Offsite', effects: [{ type: 'fp', secs: 300 }],
        resultText: 'The team bonds over a slide deck about bonding. Research gets a boost.' }, // 30 s
      { label: 'Cancel It, Keep the Budget', effects: [{ type: 'cash', secs: 35 }],
        resultText: 'The budget survives the meeting. The hotel lobby does not.' } // 35 s
    ],
    timeout: { effects: [], resultText: 'The offsite moved to a video call. Nobody noticed the difference.' } },
  { id: 'bd_v7_analyst_upgrade', minLevel: 6, title: 'An Analyst Loves Your Ticker',
    text: 'A famous analyst upgrades your stock to “probably a ten-bagger”. Nobody asks what a bagger is.',
    options: [
      { label: 'Ride the Upgrade', effects: [{ type: 'stock', target: 'random', mult: 1.25 }, { type: 'cash', secs: 30 }],
        resultText: 'The upgrade is real, the ten-bagger is not. The stock rises a bit anyway.' }, // 30 s
      { label: 'Sell Into the Hype', effects: [{ type: 'cash', secs: 50 }],
        resultText: 'You sell into the hype. The analyst later writes about someone else.' } // 50 s
    ],
    timeout: { effects: [], resultText: 'The analyst downgrades you before lunch. Standard procedure.' } },
  { id: 'bd_v7_benchmark_v2', minLevel: 6, title: 'The Benchmark Has a New Version',
    text: 'Nobody read the old one, so the new one is harder to cheat on. Mostly.',
    options: [
      { label: 'Train for the New Test', effects: [{ type: 'chance', p: 0.5,
          win: [{ type: 'speed', mult: 2, dur: 60 }], lose: [{ type: 'profit', mult: 0.85, dur: 60 }] }],
        resultText: 'The new test is harder. Your model memorized it anyway. Speed ×2 for a minute.',
        failText: 'The test changed on Friday. Revenue ×0.85 for a minute.' }, // 25.5 s
      { label: 'Stick to the Old Numbers', effects: [{ type: 'cash', secs: 30 }],
        resultText: 'The old numbers still look great in the deck.' } // 30 s
    ],
    timeout: { effects: [], resultText: 'The new benchmark was delayed to next year. Like everything else.' } },
  { id: 'bd_v7_hype_cycle', minLevel: 6, title: 'Hype Cycle, Season Two',
    text: 'The hype cycle is back. It has new arrows and a sound effect.',
    options: [
      { label: 'Ride the Arrow Up', effects: [{ type: 'speed', mult: 1.5, dur: 60 }],
        resultText: 'The arrow points up. Speed ×1.5 for a minute.' }, // 30 s
      { label: 'Sell the Arrows', effects: [{ type: 'chance', p: 0.6,
          win: [{ type: 'cash', secs: 60 }], lose: [{ type: 'cash', secs: 20 }] }],
        resultText: 'The arrow points up. You sold near the top, which is luck.',
        failText: 'The arrow points down. You sold near the bottom, which is also luck.' } // 44 s
    ],
    timeout: { effects: [], resultText: 'The arrows stopped moving. Everyone blames the Wi-Fi.' } },
  { id: 'bd_v7_singularity_memo', minLevel: 5, minSg: 1, title: 'Memo About the Singularity',
    text: 'The memo has one sentence: “We are fine.” A model wrote it, which is not reassuring.',
    options: [
      { label: 'Circulate It', effects: [{ type: 'fp', secs: 500 }],
        resultText: 'The team reads it twice and calls it strategy. Research gets a boost.' }, // 50 s
      { label: 'Hide It in the Drive', effects: [{ type: 'profit', mult: 1.4, dur: 90 }],
        resultText: 'Nobody opens the drive. Revenue ×1.4 for ninety seconds.' } // 36 s
    ],
    timeout: { effects: [], resultText: 'The memo expired. Nobody wanted to be the one who read it.' } },
  { id: 'bd_v7_robot_pension', minLevel: 5, minSg: 1, title: 'The Agents Want a Pension Plan',
    text: 'The fleet of agents asks for benefits. Legal says they do not exist, and the agents agree.',
    options: [
      { label: 'Grant a Vacation', effects: [{ type: 'profit', mult: 1.6, dur: 90 }, { type: 'cost', secs: 20 }],
        resultText: 'The agents take a day off. Output rises anyway, which is the scary part.' }, // 34 s
      { label: 'Deny Politely', effects: [{ type: 'cash', secs: 30 }],
        resultText: 'The agents reply with a very polite spreadsheet.' } // 30 s
    ],
    timeout: { effects: [], resultText: 'The request is still under review. It may stay there.' } },
  { id: 'bd_v7_reply_all', minLevel: 5, minSg: 1, title: 'Reply-All From the Future',
    text: 'A message from the next version of you arrives. It says “do not reply-all”. Everyone does.',
    options: [
      { label: 'Reply-All Anyway', effects: [{ type: 'chance', p: 0.5,
          win: [{ type: 'fp', secs: 500 }], lose: [{ type: 'profit', mult: 0.85, dur: 60 }] }],
        resultText: 'The reply goes to everyone. Somehow research gets a grant.',
        failText: 'The reply goes to everyone. Revenue ×0.85 while the thread continues.' }, // 20.5 s
      { label: 'Archive the Message', effects: [{ type: 'cash', secs: 25 }],
        resultText: 'The message archived itself. It is still there. Always.' } // 25 s
    ],
    timeout: { effects: [], resultText: 'Nobody answers. The thread keeps going without you.' } }
];

// Exit headlines: placeholders {buyer} and {inv}, max 90 characters.
KI.DATA.exitHeadlines = [
  'Sold to {buyer}! {inv} investors toast with tap water.',
  '{buyer} buys the company. The garage is on the balance sheet now.',
  'Acquisition by {buyer} closed. {inv} investors still think it was their idea.',
  'Exit to {buyer}: {inv} investors, one pizza, zero questions asked.',
  '{buyer} signs the papers. The coffee machine goes with the deal.',
  'Sold for vibes to {buyer}. {inv} investors clap on a video call.',
  'Term sheet accepted by {buyer}. Legal has already started the sequel.',
  '{buyer} takes the company private. The press release has three exclamation marks.'
];

// Achievements (format like achievementsV3/V6). cond.type = deals (n) | deals_unique (distinct buyers).
KI.DATA.achievementsV7 = [
  { id: 'a7_deals_1', name: 'First Offer', desc: 'Your first term sheet. Nobody reads the fine print, including you.', icon: '📝', cond: { type: 'deals', value: 1 } },
  { id: 'a7_unique_6', name: 'Shopping Cart Full', desc: 'Six different buyers tried to take you home. You stay loyal to none.', icon: '🛒', cond: { type: 'deals_unique', value: 6 } },
  { id: 'a7_deals_10', name: 'Repeat Vendor', desc: 'Ten deals signed. The lawyers have a dedicated coffee budget.', icon: '🤝', cond: { type: 'deals', value: 10 } }
];
