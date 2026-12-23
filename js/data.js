window.DH = window.DH || {};
DH.DATA = {
  epochs: [
    { id: 0, name: 'Die Höhle',     minRunEarned: 0,   theme: 'cave' },
    { id: 1, name: 'Das Bankhaus',  minRunEarned: 1e6, theme: 'bank' },
    { id: 2, name: 'Der Glasturm',  minRunEarned: 1e9, theme: 'tower' }
  ],

  generators: [
    { id: 'kobold', name: 'Gieriger Kobold', icon: '👺', baseCost: 10, baseProd: 0.1,
      desc: 'Klein, gierig und unbezahlt, aber stolz auf jeden einzelnen Taler.' },
    { id: 'jungdrache', name: 'Brandschatzender Jungdrache', icon: '🦎', baseCost: 120, baseProd: 1,
      desc: 'Hat gerade erst fliegen gelernt und trotzdem schon Brandschatzen im Lebenslauf.' },
    { id: 'schmelze', name: 'Zinsfeuer-Schmelze', icon: '🔥', baseCost: 1500, baseProd: 10,
      desc: 'Glüht vor Ehrgeiz und verzinst jede Glut mit einem kleinen Aufschlag.' },
    { id: 'loesegeld', name: 'Ritter-Lösegeld-Büro', icon: '🛡️', baseCost: 18000, baseProd: 90,
      desc: 'Verhandelt hart, droht freundlich und hat eine Warteschleife mit Trompeten.' },
    { id: 'filiale', name: 'Drachenbank-Filiale', icon: '🏦', baseCost: 220000, baseProd: 800,
      desc: 'Kundenberatung mit Feuerspeien inklusive, Termine nur nach Schatzvorlage.' },
    { id: 'orakel', name: 'Kristallkugel-Börse', icon: '🔮', baseCost: 2700000, baseProd: 7200,
      desc: 'Die Zukunft steckt in der Kugel, der Kontostand leider nicht.' },
    { id: 'hedgefonds', name: 'Hort-Hedgefonds', icon: '📈', baseCost: 33000000, baseProd: 66000,
      desc: 'Wettet auf steigende Kurse, fallende Nachbarn und den Mittagsschlaf des Chefs.' },
    { id: 'zentralbank', name: 'Drachen-Zentralbank', icon: '👑', baseCost: 400000000, baseProd: 570000,
      desc: 'Druckt Scheine nach Bedarf und bewahrt den Generalschlüssel im eigenen Maul auf.' }
  ],

  upgrades: [
    // gen_mult: Kobold
    { id: 'u_kobold_1', name: 'Kobold-Frühschicht', icon: '☕', desc: 'Gieriger Kobold: Produktion ×2. Der Wecker klingelt nur noch zweimal.',
      cost: 100, effect: { type: 'gen_mult', target: 'kobold', value: 2 }, req: { type: 'gen', target: 'kobold', value: 1 } },
    { id: 'u_kobold_2', name: 'Kobold-Gewerkschaft', icon: '🤝', desc: 'Gieriger Kobold: Produktion ×2. Streik erst nach dem zweiten Frühstück.',
      cost: 1000, effect: { type: 'gen_mult', target: 'kobold', value: 2 }, req: { type: 'gen', target: 'kobold', value: 10 } },
    { id: 'u_kobold_3', name: 'Kobold-Akkordlohn', icon: '🧮', desc: 'Gieriger Kobold: Produktion ×2. Jeder Kobold zählt jetzt sogar bis drei.',
      cost: 10000, effect: { type: 'gen_mult', target: 'kobold', value: 2 }, req: { type: 'gen', target: 'kobold', value: 25 } },
    { id: 'u_kobold_4', name: 'Kobold-Konzern', icon: '🏢', desc: 'Gieriger Kobold: Produktion ×2. Mit eigener Vorstandsetage im Keller.',
      cost: 100000, effect: { type: 'gen_mult', target: 'kobold', value: 2 }, req: { type: 'gen', target: 'kobold', value: 50 } },

    // gen_mult: Jungdrache
    { id: 'u_jungdrache_1', name: 'Streichholz-Strategie', icon: '🔥', desc: 'Brandschatzender Jungdrache: Produktion ×2. Feuer nur noch auf Bestellung.',
      cost: 1200, effect: { type: 'gen_mult', target: 'jungdrache', value: 2 }, req: { type: 'gen', target: 'jungdrache', value: 1 } },
    { id: 'u_jungdrache_2', name: 'Doppelte Flügelschläge', icon: '💨', desc: 'Brandschatzender Jungdrache: Produktion ×2. Mehr Wind, mehr Asche, mehr Umsatz.',
      cost: 12000, effect: { type: 'gen_mult', target: 'jungdrache', value: 2 }, req: { type: 'gen', target: 'jungdrache', value: 10 } },
    { id: 'u_jungdrache_3', name: 'Rauchzeichen-Abteilung', icon: '☁️', desc: 'Brandschatzender Jungdrache: Produktion ×2. Die Rauchwolke ist jetzt Marketing.',
      cost: 120000, effect: { type: 'gen_mult', target: 'jungdrache', value: 2 }, req: { type: 'gen', target: 'jungdrache', value: 25 } },
    { id: 'u_jungdrache_4', name: 'Flächenbrand GmbH', icon: '🌋', desc: 'Brandschatzender Jungdrache: Produktion ×2. Die Versicherung hat schon gekündigt.',
      cost: 1200000, effect: { type: 'gen_mult', target: 'jungdrache', value: 2 }, req: { type: 'gen', target: 'jungdrache', value: 50 } },

    // gen_mult: Zinsfeuer-Schmelze
    { id: 'u_schmelze_1', name: 'Doppelter Schmelzpunkt', icon: '🌡️', desc: 'Zinsfeuer-Schmelze: Produktion ×2. Die Glut hat jetzt eine Heizkostenabrechnung.',
      cost: 15000, effect: { type: 'gen_mult', target: 'schmelze', value: 2 }, req: { type: 'gen', target: 'schmelze', value: 1 } },
    { id: 'u_schmelze_2', name: 'Zinsen mit Zunder', icon: '📈', desc: 'Zinsfeuer-Schmelze: Produktion ×2. Die Zinsen brennen jetzt auch am Wochenende.',
      cost: 150000, effect: { type: 'gen_mult', target: 'schmelze', value: 2 }, req: { type: 'gen', target: 'schmelze', value: 10 } },
    { id: 'u_schmelze_3', name: 'Feuerfeste Bilanz', icon: '🧱', desc: 'Zinsfeuer-Schmelze: Produktion ×2. Die Zahlen bleiben selbst bei Hitze stabil.',
      cost: 1500000, effect: { type: 'gen_mult', target: 'schmelze', value: 2 }, req: { type: 'gen', target: 'schmelze', value: 25 } },
    { id: 'u_schmelze_4', name: 'Glühende Bilanzsitzung', icon: '🕯️', desc: 'Zinsfeuer-Schmelze: Produktion ×2. Die Sitzung dauert, die Flammen bleiben.',
      cost: 15000000, effect: { type: 'gen_mult', target: 'schmelze', value: 2 }, req: { type: 'gen', target: 'schmelze', value: 50 } },

    // gen_mult: Ritter-Lösegeld-Büro
    { id: 'u_loesegeld_1', name: 'Erpressungsbrief in Schönschrift', icon: '📜', desc: 'Ritter-Lösegeld-Büro: Produktion ×2. Die Briefe bekommen jetzt einen Goldrand.',
      cost: 180000, effect: { type: 'gen_mult', target: 'loesegeld', value: 2 }, req: { type: 'gen', target: 'loesegeld', value: 1 } },
    { id: 'u_loesegeld_2', name: 'Ritter-Hotline', icon: '☎️', desc: 'Ritter-Lösegeld-Büro: Produktion ×2. Warteschleife mit Trompetenmusik inklusive.',
      cost: 1800000, effect: { type: 'gen_mult', target: 'loesegeld', value: 2 }, req: { type: 'gen', target: 'loesegeld', value: 10 } },
    { id: 'u_loesegeld_3', name: 'Rüstungs-Leasing', icon: '⚔️', desc: 'Ritter-Lösegeld-Büro: Produktion ×2. Die Rüstung wird monatlich abgestottert.',
      cost: 18000000, effect: { type: 'gen_mult', target: 'loesegeld', value: 2 }, req: { type: 'gen', target: 'loesegeld', value: 25 } },
    { id: 'u_loesegeld_4', name: 'Pfändung des Helms', icon: '🪙', desc: 'Ritter-Lösegeld-Büro: Produktion ×2. Sogar der Helm wird inzwischen gepfändet.',
      cost: 180000000, effect: { type: 'gen_mult', target: 'loesegeld', value: 2 }, req: { type: 'gen', target: 'loesegeld', value: 50 } },

    // gen_mult: Drachenbank-Filiale
    { id: 'u_filiale_1', name: 'Zweigstelle im Keller', icon: '🚪', desc: 'Drachenbank-Filiale: Produktion ×2. Der Eingang ist klein, das Konto riesig.',
      cost: 2200000, effect: { type: 'gen_mult', target: 'filiale', value: 2 }, req: { type: 'gen', target: 'filiale', value: 1 } },
    { id: 'u_filiale_2', name: 'Schalterhalle mit Goldteppich', icon: '🧾', desc: 'Drachenbank-Filiale: Produktion ×2. Der Teppich ist aus echtem Gold, leider rutschig.',
      cost: 22000000, effect: { type: 'gen_mult', target: 'filiale', value: 2 }, req: { type: 'gen', target: 'filiale', value: 10 } },
    { id: 'u_filiale_3', name: 'Franchise-Drachenbank', icon: '🤝', desc: 'Drachenbank-Filiale: Produktion ×2. Jeder Ableger zahlt Lizenzgebühr in Schätzen.',
      cost: 220000000, effect: { type: 'gen_mult', target: 'filiale', value: 2 }, req: { type: 'gen', target: 'filiale', value: 25 } },
    { id: 'u_filiale_4', name: 'Börsengang der Filiale', icon: '🔔', desc: 'Drachenbank-Filiale: Produktion ×2. Die Eröffnungsglocke ist aus Gold, natürlich.',
      cost: 2200000000, effect: { type: 'gen_mult', target: 'filiale', value: 2 }, req: { type: 'gen', target: 'filiale', value: 50 } },

    // gen_mult: Kristallkugel-Börse
    { id: 'u_orakel_1', name: 'Glaskugel mit WLAN', icon: '📶', desc: 'Kristallkugel-Börse: Produktion ×2. Die Prognosen laden jetzt schneller.',
      cost: 27000000, effect: { type: 'gen_mult', target: 'orakel', value: 2 }, req: { type: 'gen', target: 'orakel', value: 1 } },
    { id: 'u_orakel_2', name: 'Vorhersage-Abo', icon: '🗓️', desc: 'Kristallkugel-Börse: Produktion ×2. Die Zukunft gibt es jetzt im Monatsabo.',
      cost: 270000000, effect: { type: 'gen_mult', target: 'orakel', value: 2 }, req: { type: 'gen', target: 'orakel', value: 10 } },
    { id: 'u_orakel_3', name: 'Kaffeesatz-Algorithmus', icon: '☕', desc: 'Kristallkugel-Börse: Produktion ×2. Der Kaffeesatz wird jetzt maschinell gelesen.',
      cost: 2700000000, effect: { type: 'gen_mult', target: 'orakel', value: 2 }, req: { type: 'gen', target: 'orakel', value: 25 } },
    { id: 'u_orakel_4', name: 'Orakel-Hotline Premium', icon: '📞', desc: 'Kristallkugel-Börse: Produktion ×2. Wahrsagen kostet jetzt 900 Gold pro Minute.',
      cost: 27000000000, effect: { type: 'gen_mult', target: 'orakel', value: 2 }, req: { type: 'gen', target: 'orakel', value: 50 } },

    // gen_mult: Hort-Hedgefonds
    { id: 'u_hedgefonds_1', name: 'Leerverkauf der Nachbarkiste', icon: '📉', desc: 'Hort-Hedgefonds: Produktion ×2. Man wettet, dass der Nachbar pleitegeht.',
      cost: 330000000, effect: { type: 'gen_mult', target: 'hedgefonds', value: 2 }, req: { type: 'gen', target: 'hedgefonds', value: 1 } },
    { id: 'u_hedgefonds_2', name: 'Schatzkarte als Derivat', icon: '🗺️', desc: 'Hort-Hedgefonds: Produktion ×2. Die Karte ist offiziell ein Finanzprodukt.',
      cost: 3300000000, effect: { type: 'gen_mult', target: 'hedgefonds', value: 2 }, req: { type: 'gen', target: 'hedgefonds', value: 10 } },
    { id: 'u_hedgefonds_3', name: 'Hebelwirkung', icon: '🏋️', desc: 'Hort-Hedgefonds: Produktion ×2. Mit Hebel geht alles, auch der Rücken.',
      cost: 33000000000, effect: { type: 'gen_mult', target: 'hedgefonds', value: 2 }, req: { type: 'gen', target: 'hedgefonds', value: 25 } },
    { id: 'u_hedgefonds_4', name: 'Nachtschicht in Übersee', icon: '🌙', desc: 'Hort-Hedgefonds: Produktion ×2. Der Drache schläft, die Gewinne nicht.',
      cost: 330000000000, effect: { type: 'gen_mult', target: 'hedgefonds', value: 2 }, req: { type: 'gen', target: 'hedgefonds', value: 50 } },

    // gen_mult: Drachen-Zentralbank
    { id: 'u_zentralbank_1', name: 'Druckerpresse aus Schuppen', icon: '🖨️', desc: 'Drachen-Zentralbank: Produktion ×2. Die Scheine knistern verdächtig gut.',
      cost: 4000000000, effect: { type: 'gen_mult', target: 'zentralbank', value: 2 }, req: { type: 'gen', target: 'zentralbank', value: 1 } },
    { id: 'u_zentralbank_2', name: 'Leitzins mit Feuerfaktor', icon: '🔥', desc: 'Drachen-Zentralbank: Produktion ×2. Der Leitzins wird jetzt persönlich angehaucht.',
      cost: 40000000000, effect: { type: 'gen_mult', target: 'zentralbank', value: 2 }, req: { type: 'gen', target: 'zentralbank', value: 10 } },
    { id: 'u_zentralbank_3', name: 'Goldreserve mit Hintertür', icon: '🚪', desc: 'Drachen-Zentralbank: Produktion ×2. Die Hintertür hat ihrerseits eine Hintertür.',
      cost: 400000000000, effect: { type: 'gen_mult', target: 'zentralbank', value: 2 }, req: { type: 'gen', target: 'zentralbank', value: 25 } },
    { id: 'u_zentralbank_4', name: 'Ewiger Dracheneid', icon: '📜', desc: 'Drachen-Zentralbank: Produktion ×2. Der Eid gilt bis zum Ende des Universums, Gebühren extra.',
      cost: 4000000000000, effect: { type: 'gen_mult', target: 'zentralbank', value: 2 }, req: { type: 'gen', target: 'zentralbank', value: 50 } },

    // click_mult
    { id: 'u_click_1', name: 'Fingerfertigkeit', icon: '👆', desc: 'Klick-Wert ×2. Der Daumen hat Muskelkater, aber viel Stolz.',
      cost: 100, effect: { type: 'click_mult', value: 2 }, req: { type: 'runEarned', value: 50 } },
    { id: 'u_click_2', name: 'Goldfingerhandschuh', icon: '🧤', desc: 'Klick-Wert ×2. Eine Schatzklaue reicht nicht mehr, es braucht Handschuhe.',
      cost: 2000, effect: { type: 'click_mult', value: 2 }, req: { type: 'runEarned', value: 1000 } },
    { id: 'u_click_3', name: 'Klickmaschine', icon: '⚙️', desc: 'Klick-Wert ×2. Ein Hebel, der nie müde wird und nie bezahlt wird.',
      cost: 100000, effect: { type: 'click_mult', value: 2 }, req: { type: 'runEarned', value: 50000 } },
    { id: 'u_click_4', name: 'Klick-Strategieberatung', icon: '📊', desc: 'Klick-Wert ×2. Die Beratung kostet ein Vermögen, bringt aber doppelt Klick.',
      cost: 4000000, effect: { type: 'click_mult', value: 2 }, req: { type: 'runEarned', value: 2000000 } },
    { id: 'u_click_5', name: 'Klick-Börsengang', icon: '🔔', desc: 'Klick-Wert ×2. Der Daumen geht an die Börse und bringt Aktien mit.',
      cost: 200000000, effect: { type: 'click_mult', value: 2 }, req: { type: 'runEarned', value: 100000000 } },
    { id: 'u_click_6', name: 'Klick-Weltherrschaft', icon: '🌍', desc: 'Klick-Wert ×2. Der Drache klickt jetzt auch mit den Flügeln.',
      cost: 20000000000, effect: { type: 'click_mult', value: 2 }, req: { type: 'runEarned', value: 10000000000 } },

    // click_gps_pct
    { id: 'u_clickgps_1', name: 'Klick mit Dividende', icon: '💸', desc: 'Klick bringt zusätzlich 1 % der Gold/s. Die Aktie zahlt sich aus.',
      cost: 500000, effect: { type: 'click_gps_pct', value: 1 }, req: { type: 'runEarned', value: 100000 } },
    { id: 'u_clickgps_2', name: 'Klickrendite', icon: '📊', desc: 'Klick bringt zusätzlich 1 % der Gold/s. Ergebnisorientiert gedacht, endlich.',
      cost: 500000000, effect: { type: 'click_gps_pct', value: 1 }, req: { type: 'runEarned', value: 100000000 } },
    { id: 'u_clickgps_3', name: 'Klick-Sparplan', icon: '🏦', desc: 'Klick bringt zusätzlich 1 % der Gold/s. Kleine Beträge, große Ehrfurcht.',
      cost: 500000000000, effect: { type: 'click_gps_pct', value: 1 }, req: { type: 'runEarned', value: 100000000000 } },

    // global_mult
    { id: 'u_global_1', name: 'Hortverwaltung', icon: '🗃️', desc: 'Gesamte Produktion ×1,25. Ordnung im Hort, Ordnung im Kopf.',
      cost: 3000000, effect: { type: 'global_mult', value: 1.25 }, req: { type: 'runEarned', value: 1000000 } },
    { id: 'u_global_2', name: 'Drache im Anzug', icon: '🎩', desc: 'Gesamte Produktion ×1,25. Seit heute trägt der Chef sogar eine Krawatte.',
      cost: 300000000, effect: { type: 'global_mult', value: 1.25 }, req: { type: 'runEarned', value: 100000000 } },
    { id: 'u_global_3', name: 'Strategie-Wochenende', icon: '📋', desc: 'Gesamte Produktion ×1,1. Retreat mit Flipchart, das Gold steigt dabei.',
      cost: 30000000000, effect: { type: 'global_mult', value: 1.1 }, req: { type: 'runEarned', value: 10000000000 } },
    { id: 'u_global_4', name: 'Drachen-Hauptversammlung', icon: '🎤', desc: 'Gesamte Produktion ×1,1. Die Aktionäre klatschen, der Hort singt.',
      cost: 3000000000000, effect: { type: 'global_mult', value: 1.1 }, req: { type: 'runEarned', value: 1000000000000 } },

    // cost_mult
    { id: 'u_cost_1', name: 'Verhandlung mit dem Schmied', icon: '🤝', desc: 'Alle Generator-Kosten ×0,95. Der Schmied bekommt Dank in Form von Rabatt.',
      cost: 2000000, effect: { type: 'cost_mult', value: 0.95 }, req: { type: 'runEarned', value: 500000 } },
    { id: 'u_cost_2', name: 'Großeinkauf bei Zwergen', icon: '🛒', desc: 'Alle Generator-Kosten ×0,95. Der Zwergenmarkt hat Mengenrabatt und lange Bärte.',
      cost: 20000000000, effect: { type: 'cost_mult', value: 0.95 }, req: { type: 'runEarned', value: 5000000000 } },

    // bonus_freq
    { id: 'u_bonus_1', name: 'Schatzspürnase', icon: '👃', desc: 'Bonus-Edelstein erscheint ×1,5 so oft. Riechen konnte der Drache sie schon immer.',
      cost: 50000, effect: { type: 'bonus_freq', value: 1.5 }, req: { type: 'bonusClicked', value: 3 } },
    { id: 'u_bonus_2', name: 'Edelstein-Radar', icon: '📡', desc: 'Bonus-Edelstein erscheint ×1,5 so oft. Pieps, Glitzer, Gier.',
      cost: 50000000, effect: { type: 'bonus_freq', value: 1.5 }, req: { type: 'bonusClicked', value: 15 } },

    // offline_mult
    { id: 'u_offline_1', name: 'Nachtwächter-Vertrag', icon: '🌙', desc: 'Offline-Anteil ×1,5. Der Wächter schläft, der Hort nicht.',
      cost: 20000000, effect: { type: 'offline_mult', value: 1.5 }, req: { type: 'runEarned', value: 10000000 } },
    { id: 'u_offline_2', name: 'Schlafwandel-Patent', icon: '💤', desc: 'Offline-Anteil ×1,5. Die Kobolde arbeiten weiter, während der Drache träumt.',
      cost: 200000000000, effect: { type: 'offline_mult', value: 1.5 }, req: { type: 'runEarned', value: 100000000000 } }
  ],

  achievements: [
    { id: 'a_clicks_100', name: 'Fingerübung', icon: '🏅', desc: 'Den Hort 100 Mal geklickt.', cond: { type: 'clicks', value: 100 } },
    { id: 'a_clicks_1000', name: 'Daumenkrampf', icon: '👆', desc: 'Den Hort 1.000 Mal geklickt.', cond: { type: 'clicks', value: 1000 } },
    { id: 'a_clicks_10000', name: 'Klick-Kommandant', icon: '💪', desc: 'Den Hort 10.000 Mal geklickt.', cond: { type: 'clicks', value: 10000 } },

    { id: 'a_total_1e3', name: 'Erstes Pfandgeld', icon: '🪙', desc: 'Insgesamt Tausend Gold verdient.', cond: { type: 'totalEarned', value: 1e3 } },
    { id: 'a_total_1e6', name: 'Goldmillionär, Drache', icon: '💰', desc: 'Insgesamt eine Million Gold verdient.', cond: { type: 'totalEarned', value: 1e6 } },
    { id: 'a_total_1e9', name: 'Milliardenmaul', icon: '🐲', desc: 'Insgesamt eine Milliarde Gold verdient.', cond: { type: 'totalEarned', value: 1e9 } },
    { id: 'a_total_1e12', name: 'Billionenbauch', icon: '🐉', desc: 'Insgesamt eine Billion Gold verdient.', cond: { type: 'totalEarned', value: 1e12 } },
    { id: 'a_total_1e15', name: 'Billiardenschnarcher', icon: '😴', desc: 'Insgesamt eine Billiarde Gold verdient.', cond: { type: 'totalEarned', value: 1e15 } },

    { id: 'a_run_1e5', name: 'Schuldenfrei im Schlafsack', icon: '🛏️', desc: 'Im aktuellen Lauf 100.000 Gold verdient.', cond: { type: 'runEarned', value: 1e5 } },
    { id: 'a_run_1e7', name: 'Hortwächter', icon: '🛡️', desc: 'Im aktuellen Lauf zehn Millionen Gold verdient.', cond: { type: 'runEarned', value: 1e7 } },
    { id: 'a_run_1e10', name: 'Vorstandsvorsitzender', icon: '🎩', desc: 'Im aktuellen Lauf zehn Milliarden Gold verdient.', cond: { type: 'runEarned', value: 1e10 } },

    { id: 'a_gps_10', name: 'Kleiner Umsatz', icon: '📈', desc: 'Mindestens 10 Gold pro Sekunde erreicht.', cond: { type: 'gps', value: 10 } },
    { id: 'a_gps_1000', name: 'Dividendenschwein', icon: '🐷', desc: 'Mindestens 1.000 Gold pro Sekunde erreicht.', cond: { type: 'gps', value: 1000 } },
    { id: 'a_gps_1e6', name: 'Börsenliebling', icon: '🚀', desc: 'Mindestens eine Million Gold pro Sekunde erreicht.', cond: { type: 'gps', value: 1e6 } },

    { id: 'a_gen_kobold_1', name: 'Personalabteilung', icon: '👺', desc: 'Mindestens 1 Gieriger Kobold eingestellt.', cond: { type: 'gen', target: 'kobold', value: 1 } },
    { id: 'a_gen_jungdrache_1', name: 'Erste Flammenschicht', icon: '🦎', desc: 'Mindestens 1 Brandschatzender Jungdrache.', cond: { type: 'gen', target: 'jungdrache', value: 1 } },
    { id: 'a_gen_schmelze_1', name: 'Heißer Start', icon: '🔥', desc: 'Mindestens 1 Zinsfeuer-Schmelze.', cond: { type: 'gen', target: 'schmelze', value: 1 } },
    { id: 'a_gen_loesegeld_1', name: 'Erste Lösegeldforderung', icon: '🛡️', desc: 'Mindestens 1 Ritter-Lösegeld-Büro.', cond: { type: 'gen', target: 'loesegeld', value: 1 } },
    { id: 'a_gen_filiale_1', name: 'Erste Filiale', icon: '🏦', desc: 'Mindestens 1 Drachenbank-Filiale.', cond: { type: 'gen', target: 'filiale', value: 1 } },
    { id: 'a_gen_orakel_1', name: 'Erste Prophezeiung', icon: '🔮', desc: 'Mindestens 1 Kristallkugel-Börse.', cond: { type: 'gen', target: 'orakel', value: 1 } },
    { id: 'a_gen_hedgefonds_1', name: 'Erster Leerverkauf', icon: '📈', desc: 'Mindestens 1 Hort-Hedgefonds.', cond: { type: 'gen', target: 'hedgefonds', value: 1 } },
    { id: 'a_gen_zentralbank_1', name: 'Notenbankgeheimnis', icon: '👑', desc: 'Mindestens 1 Drachen-Zentralbank.', cond: { type: 'gen', target: 'zentralbank', value: 1 } },
    { id: 'a_gen_kobold_50', name: 'Kobold-Kompanie', icon: '👺', desc: 'Mindestens 50 Gierige Kobolde.', cond: { type: 'gen', target: 'kobold', value: 50 } },
    { id: 'a_gen_jungdrache_50', name: 'Flammenbataillon', icon: '🔥', desc: 'Mindestens 50 Brandschatzende Jungdrachen.', cond: { type: 'gen', target: 'jungdrache', value: 50 } },
    { id: 'a_gen_filiale_50', name: 'Filialnetz', icon: '🏦', desc: 'Mindestens 50 Drachenbank-Filialen.', cond: { type: 'gen', target: 'filiale', value: 50 } },

    { id: 'a_prestige_1', name: 'Ausgeschlafen', icon: '😴', desc: 'Einmal den Jahrhundertschlaf gehalten.', cond: { type: 'prestige', value: 1 } },
    { id: 'a_prestige_5', name: 'Ewiger Winterschlaf', icon: '🛌', desc: 'Fünfmal den Jahrhundertschlaf gehalten.', cond: { type: 'prestige', value: 5 } },

    { id: 'a_bonus_1', name: 'Glitzerauge', icon: '💎', desc: 'Einen Bonus-Edelstein eingesammelt.', cond: { type: 'bonusClicked', value: 1 } },
    { id: 'a_bonus_10', name: 'Edelsteinsammler', icon: '💍', desc: 'Zehn Bonus-Edelsteine eingesammelt.', cond: { type: 'bonusClicked', value: 10 } },
    { id: 'a_bonus_50', name: 'Schatzsucht', icon: '🧲', desc: 'Fünfzig Bonus-Edelsteine eingesammelt.', cond: { type: 'bonusClicked', value: 50 } },

    { id: 'a_upg_10', name: 'Shoppingtour', icon: '🛍️', desc: 'Zehn Upgrades gekauft.', cond: { type: 'upgrades', value: 10 } },
    { id: 'a_upg_30', name: 'Rundum-Verbesserer', icon: '🧰', desc: 'Dreißig Upgrades gekauft.', cond: { type: 'upgrades', value: 30 } },

    { id: 'a_genall_10', name: 'Vollbelegung', icon: '🏗️', desc: 'Von jedem Generator mindestens 10 besitzen.', cond: { type: 'genAll', value: 10 } }
  ],

  bonusEffects: [
    { id: 'frenzy', name: 'Goldrausch', desc: 'Produktion ×7 für 30 s', kind: 'prod_mult', value: 7, duration: 30 },
    { id: 'click_fever', name: 'Klickfieber', desc: 'Klick ×10 für 15 s', kind: 'click_mult', value: 10, duration: 15 },
    { id: 'lucky_find', name: 'Glücksfund', desc: 'Sofort 2 Minuten Produktion', kind: 'instant', value: 120, duration: 0 },
    { id: 'treasure_storm', name: 'Schatzsturm', desc: 'Produktion ×3 für 60 s', kind: 'prod_mult', value: 3, duration: 60 }
  ],

  news: {
    cave: [
      'Ritter sucht Drachen, Gehalt: ein Schwert, Ehre nicht inklusive.',
      'Dorfbewohner fordern Schatzanteil, Drache bietet Hüpfburg an.',
      'Ritter-Gewerkschaft droht mit Lanzenstreik vor der Höhle.',
      'Bauer tauscht Ziege gegen angeblich wertvollen Kieselstein.',
      'Drache verliest Gold-Bilanz, Dorfbewohner fallen in Ohnmacht.',
      'Ritter klagt: Drache hat seine Burg „zur Sicherheit“ verwahrt.',
      'Dorfgasthaus hängt Schild auf: Drachenbesuch nur mit Schatzbeleg.',
      'Knappe entdeckt Goldader, Drache entdeckt den Knappen gleich mit.',
      'Höhlen-Bürgermeister fordert mehr Fackeln und weniger Gier.',
      'Ritter verlangt Lösegeld für die eigene Rüstung, Drache zahlt in Raten.',
      'Umfrage: Neun von zehn Kobolden zählen Münzen lieber als Schafe.',
      'Zauberer verkauft Goldmacher-Trank, Wirkung: leicht gelblicher Husten.',
      'Dorfchronik lobt Drachen: vorbildlich geizig und sehr pünktlich.',
      'Maus wurde beim Stehlen von Münzen erwischt, Berufung läuft.'
    ],
    bank: [
      'Gilde der Kaufleute gründet Zinsausschuss, Sitzungen im Keller.',
      'Bankhaus senkt Zinsen, Drache erhöht die Lautstärke.',
      'Gilden-Tagung: Wer zuletzt lacht, zahlt Gebühren.',
      'Kreditprüfer fragt nach Sicherheiten, Drache zeigt seinen Schatz.',
      'Gildenmeister verkündet: Bonus nur für Gold mit Stempel.',
      'Kobold reichte Antrag auf Frühstückskredit ein, abgelehnt.',
      'Zinsexperte warnt vor Dauerschlaf auf Goldhaufen.',
      'Tresorraum-Tour endet im Gift, Direktor entschuldigt sich schuppig.',
      'Gilden-Kartell beschließt Kaffeepreis-Stabilität, Drache trinkt Tee.',
      'Sonderschalter für Schätze ohne Quittung eröffnet, Schlange lang.',
      'Bank bietet Festgeld an: Drache hält fest, Kunden fliehen.',
      'Gilde feiert 300 Jahre Zinsen mit Kuchen aus Goldstaub.',
      'Studie: Wer Gold horte, schläft schlechter, aber reicher.',
      'Bankberater empfiehlt Feuerversicherung, Drache lacht laut auf.'
    ],
    tower: [
      'Glasturm-Aktie steigt 400 Prozent, Grund: ein Drache hustete.',
      'Aktionäre fordern Dividende in Schuppen, Drache prüft Lieferkette.',
      'Algorithmus kauft Gold, verkauft Gold, bereut Gold, Milliarden fließen.',
      'Börsenhandel stoppt nach Gerücht über Hort-Quartalszahlen.',
      'Analysten raten zum Kauf, Drache fragt nach Gebühren.',
      'Hedgefonds meldet Rekordgewinn, Erklärung steht in Fußnote 47.',
      'Algorithmus lernt Drachenknurren und bucht Gewinne im Schlaf.',
      'Glasturm-Lift steckt fest, Aktionäre schreiben trotzdem Prognosen.',
      'Börsenguru prophezeit Crash, Drache schläft seit Tagen durch.',
      'Quartalsbericht: mehr Gold, mehr Glas, mehr Hoffnung der Anleger.',
      'Aktionärsversammlung endet mit Applaus und einer Feuer-Warnung.',
      'Algorithmus berechnet Drachenlaune, Ergebnis: dauerhaft gierig.',
      'Neuer Hochfrequenzhandel: Drache ist zu langsam, schimpft trotzdem.',
      'Glasturm-Nachtschicht: Algorithmen glühen, Chef hält Mittagsschlaf.'
    ]
  },

  offlineHeadlines: [
    'Drache verschläft Sensation – Hort wächst um {gold} Gold!',
    'Nachtwächter schwört, Gold kam von allein: {gold} Stück!',
    'Börse bestätigt: Hort rentierte sich im Schlaf um {gold} Gold.',
    'Schlafmützen-Rekord: Drache gewinnt in Abwesenheit {gold} Gold.',
    'Kobolde melden Ehrlichkeit – Hort wuchs um {gold} Gold.',
    'Sensation im Schatzkeller: {gold} Gold entstanden, niemand weiß warum.',
    'Drachenkurier: Während Sie fort waren, flossen {gold} Gold herein.',
    'Ihr Hort arbeitete ohne Sie weiter – Ergebnis: {gold} Gold.'
  ]
};
