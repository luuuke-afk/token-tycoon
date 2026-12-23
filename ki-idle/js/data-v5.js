window.KI = window.KI || {}; KI.DATA = KI.DATA || {};

// Board meeting (v0.9 variety): events for the "BOARD MEETING" card.
// Effect types: cash, cost, profit, speed, fp, rival, stock, chance (see DESIGN.md, v0.9).
// Comment per option = seconds value of the option (chance: expected value).

KI.DATA.boardEvents = [
  // --- Examples from DESIGN.md ---
  { id: 'bd_datensatz', minLevel: 1, title: 'Found in the Intern Folder',
    text: 'A folder called “final_final_REAL” holds a huge dataset. Where from? Not even Puzzlement Pro knows.',
    options: [
      { label: 'Sell it now', effects: [{ type: 'cash', secs: 40 }], resultText: 'A data broker pays cash and asks no questions.' }, // 40 s
      { label: 'Train on it', effects: [{ type: 'profit', mult: 1.5, dur: 90 }], resultText: 'The AIs learn faster, mostly excuses.' }, // 45 s
      { label: 'Give it to the lab', effects: [{ type: 'fp', secs: 400 }], resultText: 'The lab now reverently calls the folder “The Source”.' } // 40 s
    ],
    timeout: { effects: [], resultText: 'The folder was accidentally deleted. Probably for the best.' } }, // 40 | 45 | 40
  { id: 'bd_benchmark', minLevel: 2, title: 'Call from the Benchmark Club',
    text: 'For a small “processing fee”, your model may see the test questions in advance.',
    options: [
      { label: 'Refuse and go public', effects: [{ type: 'rival', target: 'top', pts: -90 }, { type: 'stock', target: 'random', mult: 0.85 }],
        resultText: 'The leader has to retract its scores. Embarrassing, just not for us.' }, // 30 s (stock 0)
      { label: 'Take a peek', effects: [{ type: 'chance', p: 0.6,
          win: [{ type: 'profit', mult: 2, dur: 90 }], lose: [{ type: 'rival', target: 'top', pts: 80 }, { type: 'profit', mult: 0.9, dur: 60 }] }],
        resultText: 'Nobody notices. The press celebrates your “surprising strength”.', failText: 'Busted. The leader shows screenshots on a livestream.' } // 41
    ],
    timeout: { effects: [], resultText: 'The line goes dead. It was probably a recording.' } }, // 30 | 41

  // --- Haiku events (16) ---
  { id: 'bd_praktikant_idee', minLevel: 1, title: 'The Intern Has an Idea',
    text: 'He wants to rebuild the company overnight. The idea is vague, the tone extremely confident.',
    options: [
      { label: 'Put it in the pitch deck', effects: [{ type: 'cash', secs: 30 }], resultText: 'The deck works. The intern gets a job that did not exist before.' }, // 30 s safe
      { label: 'Test it on the investor', effects: [{ type: 'chance', p: 0.5,
          win: [{ type: 'profit', mult: 2, dur: 60 }], lose: [{ type: 'profit', mult: 0.9, dur: 60 }] }],
        resultText: 'The investor believes every number. Revenue ×2 for one minute.', failText: 'The investor asks for the intern. Revenue −10% for one minute.' } // approx. 27
    ],
    timeout: { effects: [], resultText: 'The intern closed the folder and looks relieved.' } },
  { id: 'bd_serverraum', minLevel: 1, title: 'The Server Room Got Louder',
    text: 'The Envidia cards whistle like a kettle. The power bill sees it differently.',
    options: [
      { label: 'Fans on turbo', effects: [{ type: 'speed', mult: 1.5, dur: 60 }], resultText: 'The server room blows hard, the income sprints after it.' }, // 30 s
      { label: 'Quiet, research instead', effects: [{ type: 'fp', secs: 300 }], resultText: 'Quiet as a library. The researchers call it focus.' } // 30 s
    ],
    timeout: { effects: [], resultText: 'The rack calms down on its own. It almost sounds like music now.' } },
  { id: 'bd_kaffee_abo', minLevel: 1, title: 'Coffee Plan with Minimums',
    text: 'The supplier demands a full-year commitment. The beans are allegedly fair trade.',
    options: [
      { label: 'Cancel, get a refund', effects: [{ type: 'cash', secs: 25 }], resultText: 'The supplier refunds you and sends a sad thank-you note.' }, // 25 s
      { label: 'Order the bulk pack', effects: [{ type: 'cost', secs: 30 }, { type: 'profit', mult: 2, dur: 60 }], resultText: 'Every department has coffee now, even the coffee department.' }, // 30 s net (60 − 30)
      { label: 'Trial plan, 3 months', effects: [{ type: 'fp', secs: 240 }], resultText: 'The trial is running. It was booked as a success before it started.' } // 24 s
    ],
    timeout: { effects: [], resultText: 'The order confirms itself. Nobody asks who pays for it.' } },
  { id: 'bd_spendenaufruf', minLevel: 1, title: 'Fundraiser: Save the AI',
    text: 'The company allegedly needs help. The donation page already shows three percent progress.',
    options: [
      { label: 'Share the donation link', effects: [{ type: 'chance', p: 0.4,
          win: [{ type: 'cash', secs: 90 }], lose: [{ type: 'profit', mult: 0.85, dur: 60 }] }],
        resultText: 'An anonymous fan wires 90 seconds of income. Deeply moved.', failText: 'The link gets flagged as spam. Revenue −15% for one minute.' }, // approx. 31
      { label: 'Chip in our own money', effects: [{ type: 'cost', secs: 20 }, { type: 'profit', mult: 1.5, dur: 120 }], resultText: 'The company pays itself. The board calls it trust, the bank calls it interest.' } // 40 s net (60 − 20)
    ],
    timeout: { effects: [], resultText: 'The page closes. The progress bar stays at three percent.' } },
  { id: 'bd_rivale_praktikant', minLevel: 2, title: 'An Intern Switches Sides',
    text: 'He brings notes from a rival’s office. The notes are handwritten and very helpful.',
    options: [
      { label: 'Recycle the notes', effects: [{ type: 'cash', secs: 25 }], resultText: 'The notes go into the recycling. The recycling pays cash.' }, // 25 s
      { label: 'Spy on the rival', effects: [{ type: 'chance', p: 0.5,
          win: [{ type: 'rival', target: 'top', pts: -150 }], lose: [{ type: 'profit', mult: 0.9, dur: 60 }] }],
        resultText: 'The rival’s plan is in the notes. It gets scrapped on Tuesday.', failText: 'The notes are an ad for a yoga retreat. Revenue −10% for one minute.' } // approx. 22
    ],
    timeout: { effects: [], resultText: 'The intern is already gone. The notes are still on the copier.' } },
  { id: 'bd_podcast', minLevel: 2, title: 'Podcast Invite at Lunchtime',
    text: 'A host wants to know if the AI has feelings. The answer costs airtime and sleep.',
    options: [
      { label: 'Do a live interview', effects: [{ type: 'speed', mult: 1.5, dur: 90 }], resultText: 'Listeners find the AI likeable. Income climbs for a while.' }, // 45 s
      { label: 'Just send a recording', effects: [{ type: 'cash', secs: 35 }], resultText: 'The recording is short. The editing saved it.' }, // 35 s
      { label: 'Book an ad slot', effects: [{ type: 'cost', secs: 15 }, { type: 'profit', mult: 2, dur: 45 }], resultText: 'The ad slot costs 15 seconds, but brings revenue ×2 for 45 seconds.' } // 30 s net (45 − 15)
    ],
    timeout: { effects: [], resultText: 'The producers never call back. The AI stays unexpectedly audible anyway.' } },
  { id: 'bd_hackathon', minLevel: 2, title: 'Hackathon in the Basement',
    text: 'Forty people, one pizza, one weekend. The result is a presentation about presentations.',
    options: [
      { label: 'Present the result', effects: [{ type: 'fp', secs: 500 }], resultText: 'The presentation has 84 slides. The lab accepts it anyway.' }, // 50 s
      { label: 'Hope for the prize', effects: [{ type: 'chance', p: 0.5,
          win: [{ type: 'profit', mult: 2, dur: 90 }], lose: [{ type: 'profit', mult: 0.85, dur: 90 }] }],
        resultText: 'First place. The jury didn’t understand the screen, but applauded.', failText: 'Second place, plus rumors. Revenue −15% for ninety seconds.' } // approx. 38
    ],
    timeout: { effects: [], resultText: 'The basement gets locked. The pizza remains as evidence.' } },
  { id: 'bd_quartalszahlen', minLevel: 3, title: 'Quarterly Numbers, Lightly Polished',
    text: 'The numbers look better if you read the “Other” line generously. The board applauds.',
    options: [
      { label: 'Publish the numbers', effects: [{ type: 'cash', secs: 30 }, { type: 'stock', target: 'OWN', mult: 1.1 }], resultText: 'The stock twitches upward. The board calls it trust.' }, // 30 s (own stock 0)
      { label: 'Correct the numbers', effects: [{ type: 'fp', secs: 400 }, { type: 'stock', target: 'OWN', mult: 0.9 }], resultText: 'The correction is honest and slow. The lab says thanks with research.' } // 40 s (own stock 0)
    ],
    timeout: { effects: [], resultText: 'The deadline passed. The numbers stay a draft, which looks very honest.' } },
  { id: 'bd_investor_dinner', minLevel: 3, title: 'Dinner with the Big Investor',
    text: 'He orders wine, but not for himself. He likes growth. Excuses, not so much.',
    options: [
      { label: 'Accept his offer', effects: [{ type: 'cash', secs: 45 }], resultText: 'He signs on a napkin. The napkin gets framed.' }, // 45 s
      { label: 'Order a second dessert', effects: [{ type: 'cost', secs: 20 }, { type: 'profit', mult: 1.5, dur: 120 }], resultText: 'The dessert is pricey, and so is revenue, for two minutes.' }, // 40 s net (60 − 20)
      { label: 'Make a bet', effects: [{ type: 'chance', p: 0.5,
          win: [{ type: 'cash', secs: 90 }], lose: [{ type: 'profit', mult: 0.8, dur: 60 }] }],
        resultText: 'He loses the bet and picks up the check. Cash, with a tip.', failText: 'You lose the bet. Revenue −20% for one minute.' } // approx. 39
    ],
    timeout: { effects: [], resultText: 'The investor leaves early. The check stays where it was.' } },
  { id: 'bd_ki_tagebuch', minLevel: 3, title: 'The AI Diary',
    text: 'The AI keeps a diary. The first entry reads: “Today I was brilliant.” The researchers want to read it.',
    options: [
      { label: 'Publish the diary', effects: [{ type: 'profit', mult: 1.25, dur: 180 }], resultText: 'Readers find the entries touching. Revenue ×1.25 for three minutes.' }, // 45 s
      { label: 'Pass it to the lab', effects: [{ type: 'fp', secs: 450 }], resultText: 'The lab reads every entry. It finds bugs and a love letter.' } // 45 s
    ],
    timeout: { effects: [], resultText: 'The janitor reads the diary and files it as a complaint.' } },
  { id: 'bd_interne_mails', minLevel: 4, title: 'Internal Emails Leaked',
    text: 'The competition read our emails. To be fair, they are not very interesting.',
    options: [
      { label: 'Ignore it and smile', effects: [{ type: 'cash', secs: 35 }], resultText: 'The competition keeps reading. But the money comes in right away.' }, // 35 s
      { label: 'Fire back an email', effects: [{ type: 'rival', target: 'top', pts: -150 }, { type: 'rival', target: 'random', pts: 60 }], resultText: 'The reply email wrecks the rival. Another one exploits the gap.' } // 30 s (50 − 20)
    ],
    timeout: { effects: [], resultText: 'The emails are long archived. Nobody had time.' } },
  { id: 'bd_gutachter', minLevel: 4, title: 'The Auditor Drops By',
    text: 'An auditor brings “Humanity’s Very Last Quiz”. He has five minutes for it.',
    options: [
      { label: 'Fill out the checklist', effects: [{ type: 'fp', secs: 500 }], resultText: 'Every checkmark gets a receipt. The receipt is a research paper.' }, // 50 s
      { label: 'Quick demo', effects: [{ type: 'speed', mult: 1.75, dur: 60 }], resultText: 'The demo is impressive and lasts four seconds.' }, // 45 s
      { label: 'Offer coffee', effects: [{ type: 'chance', p: 0.6,
          win: [{ type: 'cash', secs: 60 }], lose: [{ type: 'profit', mult: 0.9, dur: 60 }] }],
        resultText: 'The auditor nods, the coffee was good. He wires 60 seconds of income.', failText: 'The auditor writes “not convincing yet”. Revenue −10% for one minute.' } // approx. 34
    ],
    timeout: { effects: [], resultText: 'The auditor got lost. He sends an email nobody opens.' } },
  { id: 'bd_hype', minLevel: 5, title: 'New Hype on the Ticker',
    text: 'An anonymous account posts just one word: “strawberry”. The press writes about the next giant leap.',
    options: [
      { label: 'Confirm the hype', effects: [{ type: 'cash', secs: 30 }, { type: 'stock', target: 'random', mult: 1.3 }], resultText: 'The press loves it. The stock climbs, the excuse comes later.' }, // 30 s (stock 0)
      { label: 'Deny the hype', effects: [{ type: 'fp', secs: 400 }, { type: 'stock', target: 'random', mult: 0.8 }], resultText: 'The press does not believe it. Research gets peace and quiet.' } // 40 s (stock 0)
    ],
    timeout: { effects: [], resultText: 'The hype is over before it even arrived.' } },
  { id: 'bd_maskottchen', minLevel: 5, title: 'Marketing Wants a Sprint',
    text: 'The department built a mascot nobody needed. It has a name and an anthem.',
    options: [
      { label: 'Launch the campaign', effects: [{ type: 'speed', mult: 1.5, dur: 90 }], resultText: 'The campaign runs, the mascot briefly trends in the cafeteria.' }, // 45 s
      { label: 'Stream the anthem', effects: [{ type: 'cost', secs: 25 }, { type: 'profit', mult: 2, dur: 60 }], resultText: 'The anthem now plays in the elevator. The budget already paid for it.' }, // 35 s net (60 − 25)
      { label: 'Ignore the mascot', effects: [{ type: 'cash', secs: 40 }], resultText: 'The mascot gets retired. The budget goes to the coffee fund.' } // 40 s
    ],
    timeout: { effects: [], resultText: 'The department already booked a date for a mascot festival.' } },
  { id: 'bd_ausrede_preis', minLevel: 6, title: 'Award for Best Excuse',
    text: 'A jury hands out an award for creative mistakes. The AI nominated itself.',
    options: [
      { label: 'Accept the award', effects: [{ type: 'fp', secs: 250 }, { type: 'rival', target: 'random', pts: -60 }], resultText: 'The excuse becomes an official term of art. Another rival loses points.' }, // 45 s (25 + 20)
      { label: 'Sue the rival', effects: [{ type: 'chance', p: 0.6,
          win: [{ type: 'profit', mult: 2, dur: 90 }], lose: [{ type: 'rival', target: 'top', pts: 60 }] }],
        resultText: 'The court finds the rival embarrassing. Revenue ×2 for ninety seconds.', failText: 'The lawsuit is dismissed. The rival celebrates with a press photo.' } // approx. 46
    ],
    timeout: { effects: [], resultText: 'The jury adjourns and forgets the date.' } },
  { id: 'bd_quartal_wiederholen', minLevel: 7, title: 'That Quarter Again',
    text: 'A board member suggests simply repeating the quarter. Nobody objects.',
    options: [
      { label: 'Repeat the quarter', effects: [{ type: 'cash', secs: 50 }], resultText: 'Same quarter, new money. The board calls it growth through repetition.' }, // 50 s
      { label: 'Scrap the targets', effects: [{ type: 'fp', secs: 500 }], resultText: 'Research is more relaxed without goals. The researchers find that suspicious.' }, // 50 s
      { label: 'Confuse the investors', effects: [{ type: 'chance', p: 0.5,
          win: [{ type: 'profit', mult: 1.75, dur: 120 }], lose: [{ type: 'rival', target: 'random', pts: 60 }] }],
        resultText: 'The investors believe the new number. Revenue ×1.75 for two minutes.', failText: 'The investors smell an excuse. A rival gains 60 points.' } // approx. 35
    ],
    timeout: { effects: [], resultText: 'The board forgets the topic until next quarter.' } }
];

// End v5
