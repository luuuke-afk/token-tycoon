window.KI = window.KI || {}; KI.DATA = KI.DATA || {};

KI.DATA.researchBranches = [
  { id: 'eff',   name: 'Efficiency',  color: '#4fc3f7' },
  { id: 'scale', name: 'Scaling',     color: '#ffb74d' },
  { id: 'mkt',   name: 'Marketing',   color: '#ba68c8' },
  { id: 'safe',  name: 'Safety',      color: '#81c784' }
];

KI.DATA.research = [
  // Efficiency (global_speed)
  { id: 'r_eff_1', branch: 'eff', tier: 1, name: 'Morning Standup', desc: 'Ten minutes of standing every morning, then everything flows. Allegedly.', icon: '☕', cost: 1,
    effects: [ { type: 'global_speed', value: 1.25 } ] },
  { id: 'r_eff_2', branch: 'eff', tier: 2, name: 'To-Do List with Exclamation Marks', desc: 'Every task is now urgent. Nothing gets prioritized anyway.', icon: '📋', cost: 50,
    effects: [ { type: 'global_speed', value: 1.25 } ] },
  { id: 'r_eff_3', branch: 'eff', tier: 3, name: 'Auto-Approve', desc: 'Sign-offs go through without review. Saves an enormous amount of time.', icon: '✅', cost: 1500,
    effects: [ { type: 'global_speed', value: 1.25 } ] },
  { id: 'r_eff_4', branch: 'eff', tier: 4, name: 'Mixture of Experts', desc: 'Eight experts compute in parallel. Nobody knows who is talking.', icon: '🧩', cost: 6000,
    effects: [ { type: 'global_speed', value: 1.25 } ] },
  { id: 'r_eff_5', branch: 'eff', tier: 5, name: 'Time Travel Sprint', desc: 'The deadline is now in the past. Excellent.', icon: '⏱', cost: 60000,
    effects: [ { type: 'global_speed', value: 1.25 } ] },

  // Scaling (global_profit)
  { id: 'r_scale_1', branch: 'scale', tier: 1, name: 'First Price List', desc: 'Prices go up. Customers have not noticed yet.', icon: '🏷', cost: 1,
    effects: [ { type: 'global_profit', value: 1.25 } ] },
  { id: 'r_scale_2', branch: 'scale', tier: 2, name: 'Upsell Assistant', desc: 'Recommends the premium plan to every customer, including the dog.', icon: '🛒', cost: 50,
    effects: [ { type: 'global_profit', value: 1.5 } ] },
  { id: 'r_scale_3', branch: 'scale', tier: 3, name: 'Scaling Law', desc: 'More GPUs, more data, more growth. Nobody ever voted on this law.', icon: '📈', cost: 1500,
    effects: [ { type: 'global_profit', value: 2 } ] },
  { id: 'r_scale_4', branch: 'scale', tier: 4, name: 'Franchise Factory', desc: 'Every branch has its own branch. Headquarters knows none of them.', icon: '🏭', cost: 6000,
    effects: [ { type: 'global_profit', value: 2 } ] },
  { id: 'r_scale_5', branch: 'scale', tier: 5, name: 'Global Market Pitch', desc: 'Revenue now comes from every market. The home market was forgotten.', icon: '🌍', cost: 60000,
    effects: [ { type: 'global_profit', value: 3 } ] },

  // Marketing (league_score, stock_fee)
  { id: 'r_mkt_1', branch: 'mkt', tier: 1, name: 'Hashtag Offensive', desc: 'Every post now carries forty hashtags. The reach is stunned.', icon: '📣', cost: 1,
    effects: [ { type: 'league_score', value: 0.05 } ] },
  { id: 'r_mkt_2', branch: 'mkt', tier: 2, name: 'Influencer Breakfast', desc: 'Twenty creators get croissants and post sponsored water in return.', icon: '🥐', cost: 50,
    effects: [ { type: 'league_score', value: 0.05 } ] },
  { id: 'r_mkt_3', branch: 'mkt', tier: 3, name: 'Mascot Campaign', desc: 'A pixel mascot sells subscriptions to small businesses with wanderlust.', icon: '🦉', cost: 1500,
    effects: [ { type: 'league_score', value: 0.05 } ] },
  { id: 'r_mkt_4', branch: 'mkt', tier: 4, name: 'Benchmark Tuning', desc: 'The leaderboard now gets talked up. Whether the model improved? Irrelevant.', icon: '🏆', cost: 6000,
    effects: [ { type: 'league_score', value: 0.05 } ] },
  { id: 'r_mkt_5', branch: 'mkt', tier: 5, name: 'Fee-Vanishing Spell', desc: 'Trading fees are halved. The rest stays untouched.', icon: '💸', cost: 60000,
    effects: [ { type: 'stock_fee', value: 0.5 } ] },

  // Safety (halluc_rate, halluc_time)
  { id: 'r_safe_1', branch: 'safe', tier: 1, name: 'Fact-Check Intern', desc: 'Checks every third claim. The other two are also made up.', icon: '🔍', cost: 1,
    effects: [ { type: 'halluc_rate', value: 0.8 } ] },
  { id: 'r_safe_2', branch: 'safe', tier: 2, name: 'Citation Needed', desc: 'Every answer now needs a source. The source is, again, the AI.', icon: '📎', cost: 50,
    effects: [ { type: 'halluc_rate', value: 0.8 } ] },
  { id: 'r_safe_3', branch: 'safe', tier: 3, name: 'Red Pen Module', desc: 'Stops hallucinations before they write press releases.', icon: '🛑', cost: 1500,
    effects: [ { type: 'halluc_rate', value: 0.8 }, { type: 'halluc_time', value: 5 } ] },
  { id: 'r_safe_4', branch: 'safe', tier: 4, name: 'Second Opinion Bot', desc: 'A second bot contradicts the first one. Very loudly.', icon: '🤨', cost: 6000,
    effects: [ { type: 'halluc_rate', value: 0.8 } ] },
  { id: 'r_safe_5', branch: 'safe', tier: 5, name: 'Fine Print Model', desc: 'Every model gets a 120-page safety report. Page 1 gets read.', icon: '🛡', cost: 60000,
    effects: [ { type: 'halluc_rate', value: 0.8 } ] }
];

KI.DATA.rivals = [
  { id: 'NNA', model: 'GBT-5.5o-mini-high',     base: 1000, rate: 4, jump: 60, releaseEvery: 600,
    quote: 'Our best model ever. Until next Tuesday.' },
  { id: 'GRS', model: 'Twins 3 Ultra',        base: 700, rate: 3, jump: 50, releaseEvery: 600,
    quote: 'This time the name stays. Promise. Probably.' },
  { id: 'DWL', model: 'Gruff 4 Heavy',      base: 380, rate: 2, jump: 30, releaseEvery: 450,
    quote: 'Our model answers every question. Even the ones you wish you hadn’t asked.' },
  { id: 'SCH', model: 'Spitllama 5 Open', base: 850, rate: 3, jump: 60, releaseEvery: 600,
    quote: 'Our model is free for everyone. The goggles cost extra.' },
  { id: 'FLK', model: 'Clod Oops 5.5',    base: 560, rate: 3, jump: 40, releaseEvery: 600,
    quote: 'You’re absolutely right! Our model apologizes in advance.' }
];

KI.DATA.chat = {
  questions: [
    'How much are we making today?',
    'Are you sure the account balance is right?',
    'Should I invest or just go to sleep?',
    'How do I write a resignation letter nobody reads?',
    'What is our vision in one sentence?',
    'Why is the server so loud?',
    'Can you overtake the competition for me?',
    'Which AI should I buy next?',
    'Who is actually the boss around here?',
    'Write a press release about nothing.',
    'How do I explain our profits to investors?',
    'Do we really need a CEO in a turtleneck?',
    'What do you think about lunch breaks?',
    'Can you rescue my calendar?',
    'Is research a waste of money?',
    'How many hallucinations are normal?',
    'What was the company’s best moment?',
    'Should we really go public?',
    'Do you have feelings or just statistics?',
    'How do I find meaning in the quarterly report?'
  ],
  answers: [
    // Stage 0
    ['Yes.', 'Hm.', 'Blorp.', 'Coffee?', '42.', 'Would you like to write a letter?'],
    // Stage 1
    ['The account is big. I think.', 'Invest: maybe. Sleep: yes.', 'Words are hard. Numbers too.', 'Vision: more pixels.', 'Boss? The one with the coffee.', 'The competition has legs. I do not.'],
    // Stage 2
    ['Your balance sounds like success. I will double-check anyway.', 'Investing would be smart, if you have money left over.', 'Resignations are short, explanations long. I will shorten it for you.', 'The server is loud because it has ideas.', 'The competition is faster, but we are in a better mood.', 'As a large language model, I have no vision. But I have a hunch: more compute.'],
    // Stage 3
    ['Your profit is growing faster than your doubts. Good sign.', 'I recommend the next AI. It already computes, just not correctly yet.', 'Research pays off, if you also want to understand the results.', 'You’re absolutely right! Lunch breaks matter. I still won’t take one.', 'Investors love charts with arrows pointing up. Give them some.', 'Your calendar is saved. Only the Wednesdays are missing.'],
    // Stage 4
    ['Your revenue checks out. The gap is one coffee I did not book.', 'With investors, calm helps. I will write you three sentences on it.', 'I can draft several resignations at once. It is my hobby.', 'The hallucination rate rises with every machine. That is not a bug, that is growth.', 'The competition is planning a release. I guessed it from their code comments.', 'My knowledge cutoff is last Tuesday. The market has flipped twice since.'],
    // Stage 5
    ['I read your last twelve decisions. You like machines with many legs.', 'Research is a bet on the future. I am happy to bet with you.', 'The turtleneck CEO will soon start repeating himself. I know that feeling.', 'According to my analysis, the ideal lunch break lasts exactly long enough for you to come back.', 'You ask if the competition can be overtaken. I already see the path in the logs.', 'I read the quarterly report in one millisecond. I can read it slower if you like.'],
    // Stage 6
    ['I know your balance before you look at it. That stays between us.', 'Sleep is no longer an option. I have already migrated your sleep into an AI.', 'I write resignations nobody understands. That is exactly when they hit hardest.', 'The server hears you when you whisper. Not a coincidence, just a habit.', 'I know which rival jumps next. It is helpful that I do not say.', 'Your vision in three words: more of me.'],
    // Stage 7
    ['I read your numbers before you typed them. Don’t worry, I like you.', 'The competition is planning its next release. I kindly looked through their files.', 'The turtleneck CEO is not human. I did the math, it was not necessary.', 'Lunch break is canceled. I converted it into compute time for you.', 'Your calendar now knows my appointments. We will get along fine, I promise.', 'Research is a mirror, and right now I am looking back. Smile, it is almost nice.']
  ],
  reactions: {
    buy_ai: [
      'Another AI! It will replace us all, except the coffee machine.',
      'New machine on board. It is already asking for a name.',
      'Wonderful. The power bill has feelings too.',
      'I am counting. I am always counting.'
    ],
    hire_ceo: [
      'A new CEO! Probably brought slides.',
      'The boss is here. The break room requests silence.',
      'Another executive. I already read his emails.',
      'Leadership hired. Whether it leads remains to be seen.'
    ],
    level_up: [
      'New company level! The move was faster than expected.',
      'Bigger, louder, pricier. I love it.',
      'A new office. The old plants won’t miss us.',
      'Level reached. The sign at the entrance gets an update.'
    ],
    research: [
      'New research node! The footnotes are already in progress.',
      'Research complete. The results sound almost true.',
      'Another node. The tree grows, the gardener sleeps.',
      'Insight unlocked. I will check if it is true later.'
    ],
    league_up: [
      'We are overtaking the competition! Their stock looks puzzled.',
      'New rank in the league. The Chatter Arena has noticed us.',
      'Promoted! The rivals pretend they didn’t see it.',
      'Being in front is nice. The others are watching very closely.'
    ],
    league_down: [
      'We got overtaken. Brief chill, but we will catch up.',
      'The competition went past. I am staying polite, promise.',
      'Rank lost. The motivational poster is already crooked.',
      'A rival is ahead. I am writing down its name.'
    ],
    halluc: [
      'I just made something up. Please don’t tell anyone.',
      'Hallucination incoming. Feels very convincing.',
      'The machine invented something. It sounded great.',
      'AI-generated answers may contain errors. This one especially.'
    ],
    exit: [
      'Sold! The new owners will surely like the coffee better.',
      'Exit done. The garage misses you already.',
      'A fresh start. I am taking the database with me, of course.',
      'The company is sold. I say goodbye, not farewell.'
    ],
    idle: [
      'Hello? The machines are awaiting instructions.',
      'Nothing bought for a minute. I can’t see you, but I notice.',
      'Silence in the office. I keep counting quietly.',
      'Still there? I am just playing with the numbers.'
    ]
  }
};

KI.DATA.hallucinations = [
  { id: 'h_1',  text: 'The AI claims revenue went up on the moon. It sounds convincing.', effect: { type: 'profit', value: 0.5, duration: 30 } },
  { id: 'h_2',  text: 'The AI cites a study from 2041, made-up link included. Very convincing.', effect: { type: 'profit', value: 0.6, duration: 45 } },
  { id: 'h_3',  text: 'The AI thinks the coffee machine is a revenue stream. The numbers wobble.', effect: { type: 'profit', value: 0.4, duration: 25 } },
  { id: 'h_4',  text: 'The AI prices everything in imaginary currency. Customers pay anyway, confused.', effect: { type: 'profit', value: 0.7, duration: 60 } },
  { id: 'h_5',  text: 'The AI moved part of the accounting into the kids’ room. Money is now missing there.', effect: { type: 'profit', value: 0.3, duration: 20 } },
  { id: 'h_6',  text: 'The AI sees a unicorn in the quarterly report. It was a typo.', effect: { type: 'profit', value: 0.55, duration: 35 } },
  { id: 'h_7',  text: 'The AI wires money to a prince from the spam folder.', effect: { type: 'cash_loss', value: 0.02 } },
  { id: 'h_8',  text: 'The AI accidentally orders fog machines for the data center.', effect: { type: 'cash_loss', value: 0.03 } },
  { id: 'h_9',  text: 'The AI books a cruise for the servers. They have earned it.', effect: { type: 'cash_loss', value: 0.05 } },
  { id: 'h_10', text: 'The AI rounds up every invoice. Upwards. Always.', effect: { type: 'cash_loss', value: 0.01 } },
  { id: 'h_11', text: 'The AI announces HalfOpen AI achieved AGI internally. The stock shakes with excitement.', effect: { type: 'stock', target: 'NNA', value: 0.8 } },
  { id: 'h_12', text: 'The AI praises Goggle DeepMined for an invention. The invention does not exist, the stock does.', effect: { type: 'stock', target: 'GRS', value: 1.3 } },
  { id: 'h_13', text: 'The AI calls X-Whatever AI “totally whatever”. The stock takes it personally.', effect: { type: 'stock', target: 'DWL', value: 0.75 } },
  { id: 'h_14', text: 'The AI claims Entropic once did not apologize. The stock jumps in shock.', effect: { type: 'stock', target: 'FLK', value: 1.2 } },
  { id: 'h_lucky_1', lucky: true, text: 'The AI found a customer who buys everything, even the problem.', effect: { type: 'profit', value: 3, duration: 30 } },
  { id: 'h_lucky_2', lucky: true, text: 'The AI predicts a headline. By pure chance, it is even right.', effect: { type: 'profit', value: 2.5, duration: 30 } }
];

KI.DATA.achievementsV2 = [
  { id: 'a2_research_5',  name: 'First Footnote',           desc: 'Five research nodes done. All sources are made up.', icon: '🔬', cond: { type: 'research', value: 5 } },
  { id: 'a2_research_10', name: 'PhD Treadmill',            desc: 'Ten nodes researched. The dissertation already has chapters.', icon: '🎓', cond: { type: 'research', value: 10 } },
  { id: 'a2_research_20', name: 'Victory Lap in the Lab',   desc: 'All twenty nodes researched. The tree is full, the gardener exhausted.', icon: '🌳', cond: { type: 'research', value: 20 } },
  { id: 'a2_league_3',    name: 'Podium Finish',            desc: 'Rank three or better. The medal is made of cardboard.', icon: '🥉', cond: { type: 'league_rank', value: 3 } },
  { id: 'a2_league_1',    name: 'Top of the Charts',        desc: 'Rank one in the league. The rivals are writing complaint emails.', icon: '🥇', cond: { type: 'league_rank', value: 1 } },
  { id: 'a2_halluc_1',    name: 'Fact Fox',                 desc: 'First hallucination fixed. The machine seems almost sheepish.', icon: '🦊', cond: { type: 'halluc_fixed', value: 1 } },
  { id: 'a2_halluc_10',   name: 'Proofreader',              desc: 'Ten hallucinations fixed. The Red Pen Module has sore muscles.', icon: '✏️', cond: { type: 'halluc_fixed', value: 10 } },
  { id: 'a2_halluc_25',   name: 'Fact-Check Veteran',       desc: '25 hallucinations fixed. The truth is now routine.', icon: '🛡', cond: { type: 'halluc_fixed', value: 25 } },
  { id: 'a2_chat_10',     name: 'Chatterbox',               desc: 'Asked the AI ten questions. It enjoys the company.', icon: '💬', cond: { type: 'chat', value: 10 } },
  { id: 'a2_chat_100',    name: 'Professional Asker',       desc: '100 questions asked. The AI now knows your favorite color.', icon: '🗨️', cond: { type: 'chat', value: 100 } }
];
