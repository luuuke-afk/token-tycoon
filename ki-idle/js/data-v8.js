window.KI = window.KI || {}; KI.DATA = KI.DATA || {};

// Rivals & Promotions (v0.18): feud cards, rank titles, promotion lines, achievements.
// Feud chains: DWL -> FLK -> GRS -> SCH -> NNA, 3 cards each (sting -> action -> showdown).
// Effect types and ranges: DESIGN.md v0.9 (rival target: 'top' | 'random' | rival id).
// Option comments: seconds value of the option (chance: expected value).

// Feud cards: 15 = 5 rivals x 3. Showdown (_3) carries trophy: true and minExits (0 if omitted).
KI.DATA.boardEventsV8 = [ // 15 = 5 Rivalen × 3
  { id: 'fd_dwl_1', rival: 'DWL', minLevel: 2, title: 'Subtweet Detected',
    text: 'X-Whatever AI posts that your model "types like a fax machine". 40 likes, 3 of them bots.',
    options: [
      { label: 'Post a Meme Back', effects: [{ type: 'profit', mult: 1.5, dur: 60 }], resultText: 'The meme lands. Revenue ×1.5 for a minute.' },
      { label: 'Stay Classy', effects: [{ type: 'fp', secs: 300 }], resultText: 'You research instead. Mature. Boring. Effective.' } ],
    timeout: { effects: [], resultText: 'The thread dies on its own.' } },
  { id: 'fd_dwl_2', rival: 'DWL', after: 'fd_dwl_1', minLevel: 2, title: 'Meme Wars, Round Two',
    text: 'X-Whatever AI replies with a meme of your model as a fax machine. The meme now has a stock ticker.',
    options: [
      { label: 'Trend It', effects: [{ type: 'profit', mult: 1.5, dur: 45 }], resultText: 'Your reply trends. Revenue ×1.5 for 45 seconds.' },
      { label: 'Ignore the Meme', effects: [{ type: 'fp', secs: 200 }], resultText: 'You ignore it. The meme dies. Research gets a bonus.' } ],
    timeout: { effects: [], resultText: 'Nobody remembers who started it.' } },
  { id: 'fd_dwl_3', rival: 'DWL', after: 'fd_dwl_2', trophy: true, minLevel: 2, title: 'Benchmark at High Noon',
    text: 'X-Whatever AI challenges you to a live benchmark. They trained on the answers. Probably.',
    options: [
      { label: 'Counter-Launch', effects: [{ type: 'cost', secs: 40 }, { type: 'rival', target: 'DWL', pts: -120 }], resultText: 'Your demo works. Theirs answers in all caps.' },
      { label: 'Wing It', effects: [{ type: 'chance', p: 0.6, win: [{ type: 'fp', secs: 400 }], lose: [{ type: 'profit', mult: 0.85, dur: 60 }] }],
        resultText: 'Pure luck, sold as strategy.', failText: 'The demo crashes live. Revenue ×0.85 for a minute.' } ],
    timeout: { effects: [], resultText: 'You do not show up. They declare victory in 400 posts.' } },

  { id: 'fd_flk_1', rival: 'FLK', minLevel: 2, title: 'Politely Unhinged',
    text: 'Entropic publishes a blog post titled "Our Ethics Are Load-Bearing". It is three pages and says nothing.',
    options: [
      { label: 'Quote It Back', effects: [{ type: 'profit', mult: 1.4, dur: 60 }], resultText: 'You quote their blog in a slide. It sounds smarter in your voice.' },
      { label: 'Ignore Politely', effects: [{ type: 'fp', secs: 240 }], resultText: 'You ignore it with great manners. Research goes on.' } ],
    timeout: { effects: [], resultText: 'They apologize for the silence in advance.' } },
  { id: 'fd_flk_2', rival: 'FLK', after: 'fd_flk_1', minLevel: 2, title: 'Apology Tour',
    text: 'Entropic apologizes for a model that was never released. The apology was also generated.',
    options: [
      { label: 'Match the Apology', effects: [{ type: 'speed', mult: 1.3, dur: 40 }], resultText: 'Your team apologizes faster. Efficiency is also a feeling.' },
      { label: 'Counter With Facts', effects: [{ type: 'cash', secs: 35 }], resultText: 'A reporter pays for the facts. Small cash, big smile.' } ],
    timeout: { effects: [], resultText: 'The apology tour moves on to another city.' } },
  { id: 'fd_flk_3', rival: 'FLK', after: 'fd_flk_2', trophy: true, minLevel: 2, minExits: 0, title: 'Politest Model Shootout',
    text: 'Entropic challenges you to a politeness benchmark. The judges are also Entropic.',
    options: [
      { label: 'Sharpen the Tone', effects: [{ type: 'cost', secs: 20 }, { type: 'profit', mult: 1.5, dur: 60 }],
        resultText: 'Your model is polite and devastating. Both are on the record.' },
      { label: 'Be Gracious', effects: [{ type: 'chance', p: 0.6, win: [{ type: 'fp', secs: 400 }], lose: [{ type: 'profit', mult: 0.85, dur: 60 }] }],
        resultText: 'Grace under pressure. Judges weep softly.', failText: 'Grace loses on points. Revenue ×0.85 for a minute.' } ],
    timeout: { effects: [], resultText: 'They award themselves the trophy by default.' } },

  { id: 'fd_grs_1', rival: 'GRS', minLevel: 3, title: 'Renamed Again',
    text: 'Goggle DeepMined renames its assistant for the fourth time. The old name is now a cautionary tale.',
    options: [
      { label: 'Pick a Fun Name', effects: [{ type: 'profit', mult: 1.3, dur: 50 }], resultText: 'Your model now has a name a child can spell.' },
      { label: 'Keep Yours', effects: [{ type: 'cash', secs: 30 }], resultText: 'You keep your name. Investors call it consistency.' } ],
    timeout: { effects: [], resultText: 'The rename is delayed. Again.' } },
  { id: 'fd_grs_2', rival: 'GRS', after: 'fd_grs_1', minLevel: 3, title: 'Search, But Smarter',
    text: 'Goggle DeepMined says its new search answers everything. It answers with a link to another link.',
    options: [
      { label: 'Demo Your Answers', effects: [{ type: 'speed', mult: 1.4, dur: 45 }], resultText: 'Your demo is quick. Nobody checks the links.' },
      { label: 'Run Your Own Search', effects: [{ type: 'fp', secs: 200 }], resultText: 'Your research beats their links. Slowly.' } ],
    timeout: { effects: [], resultText: 'The search index is still loading.' } },
  { id: 'fd_grs_3', rival: 'GRS', after: 'fd_grs_2', trophy: true, minLevel: 3, minExits: 1, title: 'Showdown at Search Day',
    text: 'Goggle DeepMined calls its launch "a small step". It is a giant step for their marketing budget.',
    options: [
      { label: 'Ship the Big Demo', effects: [{ type: 'cost', secs: 30 }, { type: 'profit', mult: 1.5, dur: 60 }],
        resultText: 'Your demo is larger, louder and it works.' },
      { label: 'Roll the Dice', effects: [{ type: 'chance', p: 0.55, win: [{ type: 'profit', mult: 2, dur: 60 }], lose: [{ type: 'profit', mult: 0.9, dur: 60 }] }],
        resultText: 'The crowd cheers. Revenue ×2 for a minute.', failText: 'The search returns a 404. Revenue ×0.9 for a minute.' } ],
    timeout: { effects: [], resultText: 'Goggle calls the launch a "soft preview".' } },

  { id: 'fd_sch_1', rival: 'SCH', minLevel: 3, title: 'Free Model, Paid Goggles',
    text: 'Metaphor Platforms gives its model away for free and sells the headset it runs on. A coincidence, obviously.',
    options: [
      { label: 'Cheer Loudly', effects: [{ type: 'speed', mult: 1.3, dur: 40 }], resultText: 'Your avatars cheer on schedule.' },
      { label: 'Post a Complaint', effects: [{ type: 'fp', secs: 180 }], resultText: 'You write a thread. It gets one reply: from your cat.' } ],
    timeout: { effects: [], resultText: 'The goggles were on sale. Nobody noticed.' } },
  { id: 'fd_sch_2', rival: 'SCH', after: 'fd_sch_1', minLevel: 3, title: 'Virtual Office Tour',
    text: 'Metaphor Platforms invites your team to a virtual office. The meeting room has no door and no exit.',
    options: [
      { label: 'Attend in Avatar', effects: [{ type: 'cash', secs: 40 }], resultText: 'The avatars get paid per nod.' },
      { label: 'Send a Hologram', effects: [{ type: 'profit', mult: 1.4, dur: 45 }], resultText: 'The hologram is cute. Engagement doubles, briefly.' } ],
    timeout: { effects: [], resultText: 'The tour ends in a room with no chairs.' } },
  { id: 'fd_sch_3', rival: 'SCH', after: 'fd_sch_2', trophy: true, minLevel: 3, minExits: 2, title: 'The Goggle Standoff',
    text: 'Metaphor Platforms challenges you to a live hackathon in the metaverse. The chairs have no gravity.',
    options: [
      { label: 'Build in Real Life', effects: [{ type: 'cost', secs: 25 }, { type: 'fp', secs: 300 }],
        resultText: 'Your team codes on actual keyboards. Shocking. It works.' },
      { label: 'Teleport In', effects: [{ type: 'chance', p: 0.6, win: [{ type: 'fp', secs: 400 }], lose: [{ type: 'profit', mult: 0.85, dur: 60 }] }],
        resultText: 'You appear mid-demo, fully rendered.', failText: 'Your avatar has no legs. Revenue ×0.85 for a minute.' } ],
    timeout: { effects: [], resultText: 'Your avatar waits in the lobby. Forever.' } },

  { id: 'fd_nna_1', rival: 'NNA', minLevel: 4, title: 'Our Open Door Is Ajar',
    text: 'HalfOpen AI says its next model will be open. The door is ajar and the model is in a vault.',
    options: [
      { label: 'Ask Nicely', effects: [{ type: 'cash', secs: 35 }], resultText: 'They reply with a pinned post about safety.' },
      { label: 'Leak the Model', effects: [{ type: 'profit', mult: 1.5, dur: 50 }], resultText: 'Your leak trends for an hour. Revenue up, lawyers too.' } ],
    timeout: { effects: [], resultText: 'The vault stays closed. As expected.' } },
  { id: 'fd_nna_2', rival: 'NNA', after: 'fd_nna_1', minLevel: 4, title: 'Safety Paragraph Sixteen',
    text: 'HalfOpen AI publishes a 90-page safety report. Page 61 says the report is also a model.',
    options: [
      { label: 'Read All 90 Pages', effects: [{ type: 'fp', secs: 300 }], resultText: 'You read every page. Your team is inspired and tired.' },
      { label: 'Skim and Post', effects: [{ type: 'speed', mult: 1.5, dur: 40 }], resultText: 'You skim fast and post faster. Engagement surges.' } ],
    timeout: { effects: [], resultText: 'Page 61 remains the most quoted page.' } },
  { id: 'fd_nna_3', rival: 'NNA', after: 'fd_nna_2', trophy: true, minLevel: 4, minExits: 3, title: 'Open Weights, Closed Doors',
    text: 'HalfOpen AI challenges you to a public model release. The weights are free, the API is not.',
    options: [
      { label: 'Release Yours First', effects: [{ type: 'cost', secs: 35 }, { type: 'profit', mult: 1.6, dur: 60 }],
        resultText: 'You ship first. Their API returns a 503 error.' },
      { label: 'Lock the Doors', effects: [{ type: 'chance', p: 0.5, win: [{ type: 'profit', mult: 2, dur: 60 }], lose: [{ type: 'profit', mult: 0.85, dur: 60 }] }],
        resultText: 'Closed model, open wallet. Investors call it prudent.', failText: 'They leak your leak. Revenue ×0.85 for a minute.' } ],
    timeout: { effects: [], resultText: 'HalfOpen AI declares the release "ongoing".' } } ];

// Rank titles for promoted models (rank 1 to 8).
KI.DATA.rankTitles = ['Intern Model', 'Junior Model', 'Senior Model', 'Staff Model', 'Principal Model', 'Distinguished Model', 'Model Fellow', 'Legendary Weights'];

// Promotion headlines, {ai} = model name.
KI.DATA.promoLines = [
  '{ai} got promoted. Nobody asked what it wanted.',
  '{ai} now has a title, a desk and a worrying amount of confidence.',
  '{ai} moves up. The old role gets a farewell email.',
  '{ai} earned it by answering every question. Even the wrong ones.',
  '{ai} is promoted. The org chart needed a new box.',
  '{ai} got a title with more syllables than the last one.',
  '{ai} is promoted to a role that did not exist until Tuesday.',
  '{ai} now reports to nobody and approves everything.'
];

// Achievements (format like achievementsV7). cond.type = promotions (rank sum) | feuds (rival showdowns won).
KI.DATA.achievementsV8 = [
  { id: 'a8_promo_10', name: 'Career Path', desc: 'Ten promotions. HR has started a spreadsheet.', icon: '📈', cond: { type: 'promotions', value: 10 } },
  { id: 'a8_promo_40', name: 'Corner Office Model', desc: 'Forty promotions. The models now have a parking space.', icon: '🏢', cond: { type: 'promotions', value: 40 } },
  { id: 'a8_feud_1', name: 'Trophy Shelf', desc: 'Your first rival showdown won. The trophy is a plastic cup.', icon: '🏆', cond: { type: 'feuds', value: 1 } },
  { id: 'a8_feud_5', name: 'Feud Dynasty', desc: 'All five rivals outplayed. Their group chat has gone very quiet.', icon: '⚔', cond: { type: 'feuds', value: 5 } }
];
