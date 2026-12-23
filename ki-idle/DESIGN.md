# TOKEN TYCOON – Design (v0.1)

Incremental Idle Game im Browser. Du gründest eine KI-Firma in der Garage, kaufst KIs, lässt sie Rechenzyklen fahren, verdienst pro Zyklus Geld, erweiterst die Firma, stellst CEOs ein und zockst an der Börse.
Sprache: **Deutsch**. Ton: satirisch über KI-Hype. Optik: **8-Bit-Pixel-Tycoon** (Retro-Büro, Pixel-Figuren, Pixel-Schrift).

> **Namen:** Alle Firmen, KIs und CEOs sind **fiktiv** (Archetypen statt echter Personen). Sie stehen gesammelt in `js/data.js` und lassen sich dort leicht umbenennen.

## Kern-Loop (kein Cookie-Clicker!)
1. Jede gekaufte KI-Sorte hat einen **Rechenzyklus** (Fortschrittsbalken, z. B. 1,5 s).
2. Am Anfang **klickt** man auf die KI → ein Zyklus läuft → am Ende gibt es **Geld** (Umsatz × Anzahl × Multiplikatoren).
3. Mit dem Upgrade **„Autopilot“** (pro KI-Sorte, relativ günstig) laufen die Zyklen von selbst, endlos.
4. Geld → mehr KIs derselben Sorte (mehr Umsatz pro Zyklus) → **Meilensteine** (bei 25/50/100 Stück halbiert sich die Zykluszeit) → neue, größere KI-Sorten.
5. Große KIs sind **schwer zu bekommen**: hohe Kosten UND sie brauchen eine bestimmte **Firmenstufe** (Firma erweitern).
6. **Upgrades** (Geld ×2/×3, schneller), **CEOs** (Gewinn ×2, ×3, …), **Börse** (Aktien kaufen/verkaufen), **Prestige** „Exit“.

## Technik (verbindlich)
- HTML/CSS/JS, **klassische `<script>`-Tags, keine ES-Module**, keine Libraries, keine Bilddateien. Läuft per Doppelklick auf `ki-idle/index.html`.
- Globaler Namensraum **`window.KI`** (nicht `DH`, das ist Drachenhort).
- Ladereihenfolge (Stand v0.5, maßgeblich ist `index.html`): `data.js`, `data-v2.js`, `data-v3.js`, `data-v4.js`, `sprites.js`, `sprites-v3.js`, `sprites-v4.js`, `format.js`, `state.js`, `economy.js`, `market.js`, `research.js`, `league.js`, `halluc.js`, `chat.js`, `ipo.js`, `challenges.js`, `skins.js`, `singularity.js`, `office.js`, `audio.js`, `pixel.js`, `ui.js`, **`tutorial.js`**, `main.js` (alle unter `js/`).
- Logik-Tick 10×/s per `Date.now()`-Differenz, Rendering per `requestAnimationFrame`. Hintergrund-Tabs laufen voll weiter (dt in Schritten abarbeiten, keine Kappung); nur Lücken ≥ 180 s gelten als Offline.
- Speichern: `localStorage['token_tycoon_save_v1']`, Autosave 15 s + `beforeunload`, Export/Import Base64, Reset mit Bestätigung. Laden fehlertolerant.
- Zahlenformat Deutsch wie Drachenhort (`../js/format.js` als Vorlage nehmen, kopieren und an `KI` anpassen): `1.234`, `1,23 Mio.`, `Mrd.`, `Bio.`, `Brd.`, `Trio.`, `Trd.`, `Quadr.`, `Quadrd.`, danach `1,23e33`.
- Schrift: Google Font **„Press Start 2P“** per `<link>` mit Fallback `monospace` (Spiel muss auch offline funktionieren).
- Alles Pixelige: `image-rendering: pixelated`, Sprites per Canvas aus `KI.SPRITES` gezeichnet (siehe unten), skaliert mit ganzzahligem Faktor.

## Dateien
| Datei | Inhalt | Zuständig |
|---|---|---|
| `index.html`, `css/style.css` | Layout, 8-Bit-UI (v0.6: Vollbild-Szene `#scene-box`, `#hud-cards`, `#hq`, `#right`, `#bottom-bar`; CSS-Block „v0.6“ am Ende überschreibt ältere Layout-Regeln) | Sonnet |
| `js/data.js` | Alle Inhalte/Zahlen (Schema unten) | Haiku |
| `js/sprites.js` | Pixel-Sprites (Schema unten) | Opus |
| `js/format.js`, `state.js`, `economy.js`, `market.js`, `audio.js`, `pixel.js`, `ui.js`, `main.js` | Engine, Börse, Sounds, Sprite-Renderer, UI | Sonnet |
| `js/pixel.js` (v0.6) | zusätzlich `P.resize` (Vollbild, ganzzahliger Faktor), `buildEnv`/`drawEnvAnim` (Umgebung je Stufe), `P.room`/`P.toScreen`, Rack-Labels, `#scene-focus` | Sonnet |
| `js/pixel.js` (v0.7) | zusätzlich Partikel-Pool (`P.burst`, 120), Meilenstein-Ringe, Umbau-Wipe/Konfetti/Wackeln (`P.levelup`), Mitarbeiter (`P.staff`), Rack-Hover (`P.rackAt`), bewegte Umgebung (`movers`) + Tag/Nacht, gecachtes `rackPositions`; `audio.js`: `milestone`/`fanfare`/`whoosh`/Klick-Combo/Überhitzungs-Piep; `ui.js`: Geldzähler, Banner, Füllstand-Knöpfe; `economy.js`: nur Event `milestone` | Sonnet |
| `js/tutorial.js` (v0.5, nach `ui.js`) | Einführung mit TOKI: Tab-Freischaltung, `#goal`-Leiste, Spotlight-Schritte, Kontext-Tipps | Sonnet |

## Schema `KI.DATA`
```js
window.KI = window.KI || {};
KI.DATA = {
  company: 'Garagen-Intelligenz GmbH',          // Startname, im Spiel umbenennbar
  levels: [ // Firmenstufen = "Firma erweitern"
    { id: 0, name: 'Garage',            cost: 0,    mult: 1,   scene: 'garage' },
    { id: 1, name: 'Hinterhof-Büro',    cost: 5e3,  mult: 1.5, scene: 'office' },
    { id: 2, name: 'Startup-Loft',      cost: 5e5,  mult: 1.5, scene: 'loft' },
    { id: 3, name: 'Tech-Campus',       cost: 5e7,  mult: 1.5, scene: 'campus' },
    { id: 4, name: 'Mega-Rechenzentrum',cost: 5e9,  mult: 2,   scene: 'datacenter' },
    { id: 5, name: 'Orbitale Station',  cost: 5e11, mult: 2,   scene: 'orbit' }
  ],
  ais: [ // genau 8, Zahlen siehe Tabelle unten
    { id: 'mini', name: '…', desc: '…', sprite: 'ai_mini', baseCost: 5, growth: 1.08, cycle: 1.5, revenue: 1, reqLevel: 0, autoCost: 100 }
  ],
  upgrades: [
    { id: 'u_mini_speed1', name: '…', desc: '…', icon: '⚡', cost: 500,
      effect: { type: 'ai_speed', target: 'mini', value: 2 },   // Zykluszeit ÷ value
      req: { type: 'ai_count', target: 'mini', value: 10 } }
  ],
  ceos: [
    { id: 'ceo_1', name: '…', title: '…', desc: '…', quote: '…', sprite: 'ceo_1',
      cost: 1e4, mult: 2, reqLevel: 1,
      bonus: { type: 'ai_profit', target: 'chat', value: 2 } }   // optional
  ],
  stocks: [ // fiktive Konkurrenten; die eigene Firma (id 'OWN') ergänzt die Engine
    { id: 'NNA', name: 'NeuroNeid AG', price: 40, vol: 0.02, desc: '…' }
  ],
  events: [ // Zufallsereignisse, alle 90–240 s eins
    { id: 'ev_hype', text: '…', kind: 'profit', value: 2, duration: 30 }
  ],
  news: ['…'],                // Ticker-Schlagzeilen (30+)
  achievements: [
    { id: 'a_cycles_100', name: '…', desc: '…', icon: '🏅', cond: { type: 'cycles', value: 100 } }
  ],
  offlineHeadlines: ['… {money} …']
};
```

### Effekt-Typen (`upgrades[].effect`, `ceos[].bonus`)
- `ai_profit` – Umsatz der KI `target` × value
- `ai_speed` – Zykluszeit der KI `target` ÷ value
- `global_profit` – alle Umsätze × value
- `global_speed` – alle Zykluszeiten ÷ value
- `auto_all` – alle KIs bekommen Autopilot (value ignoriert)
- `offline` – Offline-Ertrag × value
- `stock_fee` – Börsengebühr × value (z. B. 0 = gebührenfrei)
- `cost_mult` – KI-Kaufkosten × value (z. B. 0.9)

### Bedingungs-Typen (`req`, `cond`)
`ai_count` (target, value), `ai_all` (value = von jeder KI mind. so viele), `level` (Firmenstufe ≥ value), `runEarned`, `totalEarned`, `cycles` (Zyklen gesamt), `ceos` (Anzahl eingestellt), `trades` (Börsengeschäfte), `stockProfit` (Börsengewinn gesamt), `prestige`, `money` (Kontostand).

### Event-`kind`
`profit` (alle Umsätze × value für duration s), `speed` (Zyklen ÷ value), `stock` (Aktie `target` × value sofort, z. B. 1.3 oder 0.7), `cash` (sofort value Sekunden Einkommen).

## KI-Sorten (Zahlen verbindlich, Namen/Texte von Haiku)
| # | id | Typ (für Namen) | baseCost | growth | cycle s | revenue | reqLevel | autoCost |
|---|---|---|---|---|---|---|---|---|
| 1 | mini | Mini-Chatbot | 5 | 1.08 | 1.5 | 1 | 0 | 100 |
| 2 | chat | Sprachmodell | 60 | 1.12 | 4 | 30 | 0 | 2 000 |
| 3 | code | Code-KI | 800 | 1.13 | 8 | 300 | 1 | 25 000 |
| 4 | bild | Bild-KI | 10 000 | 1.13 | 15 | 2 500 | 1 | 300 000 |
| 5 | agent | Agenten-Schwarm | 150 000 | 1.14 | 30 | 30 000 | 2 | 4 Mio. |
| 6 | forscher | Forschungs-KI | 2,5 Mio. | 1.14 | 60 | 400 000 | 3 | 60 Mio. |
| 7 | super | Superintelligenz (Beta) | 50 Mio. | 1.15 | 120 | 6 Mio. | 4 | 1 Mrd. |
| 8 | agi | „AGI“ (angeblich) | 1,2 Mrd. | 1.15 | 300 | 120 Mio. | 5 | 30 Mrd. |

- Kosten für die n-te KI: `baseCost × growth^n × cost_mult`. Erste KI „mini“ besitzt man zum Start (1 Stück).
- Umsatz pro Zyklus: `revenue × Anzahl × alle Multiplikatoren`.
- **Meilensteine** (fest in Engine): bei 25, 50, 100 Stück Zykluszeit ÷ 2; bei 200, 300, 400 Umsatz × 2. Anzeige „Nächster Meilenstein bei X“.
- Ist die Zykluszeit < 0,1 s, wird kontinuierlich ausgezahlt (Balken bleibt voll/flimmert), keine Mikro-Zyklen pro Frame.

## CEOs
8 CEOs, jeder **fiktiv** (Archetyp-Karikaturen der Tech-Welt, z. B. Hoodie-Visionär, vorsichtige Sicherheits-Forscherin, Raketen-Milliardär-Typ), eigener Pixel-Sprite, Zitat, Gesamt-Multiplikator:
| # | cost | mult | reqLevel |
|---|---|---|---|
| 1 | 2,5 Tsd. | 2 | 0 |
| 2 | 250 Tsd. | 2 | 1 |
| 3 | 25 Mio. | 3 | 2 |
| 4 | 2,5 Mrd. | 3 | 3 |
| 5 | 250 Mrd. | 3 | 3 |
| 6 | 25 Bio. | 5 | 4 |
| 7 | 2,5 Brd. | 5 | 5 |
| 8 | 250 Trio. | 10 | 5 |
Alle eingestellten CEOs wirken multiplikativ. Optionaler `bonus` als zweiter Effekt. Eingestellte CEOs laufen als Pixel-Figuren durchs Büro.

## Börse
- Ticker: 5 fiktive Konkurrenten aus `stocks` + eigene Firma `OWN` (Name = Firmenname).
- Kurse: alle 2 s geometrischer Zufallsschritt mit `vol`, leichte Rückkehr zum Ausgangswert (Mean Reversion), Untergrenze 1. Events können Kurse springen lassen.
- `OWN`-Kurs = 10 × (Einkommen pro Sekunde)^0,5 × Rauschen, mindestens 1 – wächst also mit der Firma.
- Kaufen/Verkaufen ×1 / ×10 / ×100 / Max; Gebühr 1 % pro Geschäft (× stock_fee). Depot-Wert, Gewinn/Verlust je Aktie, Börsengewinn gesamt.
- Pixel-Linienchart der letzten 60 Kurspunkte pro Aktie.
- Börse wird ab Firmenstufe 1 freigeschaltet.

## Prestige „Exit“
- Firma verkaufen → **Investoren** = `floor(sqrt(totalEarned / 1e9))` − bisher erhaltene. Jeder Investor: +10 % Umsatz (additiv).
- Reset: Geld, KIs (wieder 1× mini), Autopiloten, Upgrades, CEOs, Firmenstufe, Depot. Behalten: Investoren, Erfolge, Statistik, totalEarned.
- Möglich ab 1 neuem Investor.

## Offline
100 % des Ertrags aller **Autopilot**-KIs, max. 8 h (× offline). Rückkehr ≥ 180 s → Pixel-Zeitung „Der Token-Kurier“ mit Schlagzeile aus `offlineHeadlines`.

## Look & Layout (8-Bit-Tycoon)
- Dunkelblauer Pixel-Hintergrund, Panels mit **Pixel-Rahmen** (harte Kanten, 4-px-Stufen per box-shadow), Akzentfarben Gold/Grün (Geld) und Cyan (Tech). Keine runden Ecken, keine weichen Verläufe.
- **Oben:** Firmenname + Stufe, großer Geld-Zähler, Einkommen/s, Investoren, Ton/Speichern.
- **Mitte links:** **Büro-Szene** (Canvas): Raum passend zur Firmenstufe (Garage → Orbit) aus Pixel-Kacheln, Server-Racks mit blinkenden LEDs für jede besessene KI-Sorte, **Maskottchen** und eingestellte CEOs laufen herum. Klick-Feedback: Pixel-Münzen fliegen hoch.
- **Mitte rechts/Hauptbereich:** **KI-Liste** – je Karte: Sprite, Name, Anzahl, Fortschrittsbalken des Zyklus (Pixel-Segmente), Umsatz pro Zyklus, Kaufen-Button mit Kosten (Menge ×1/×10/×100/Max), Autopilot-Button. Klick auf Karte/Balken startet den Zyklus. Gesperrte KIs zeigen „Benötigt: Startup-Loft“ und Silhouette.
- **Tabs:** KIs · Upgrades · CEOs · Firma (erweitern) · Börse · Exit · Optionen.
- **Unten:** Nachrichten-Ticker (Pixel-Laufschrift).
- Sounds per WebAudio im **Chiptune-Stil** (Rechteck-Welle): Kassen-Pling bei Zyklus-Ende (gedrosselt, max. 8/s), Kauf, Erfolg-Fanfare, CEO-Einstellung. Stumm-Schalter.
- **Handy (< 800 px):** Geld oben, Büro-Szene kleiner, Tabs unten als Leiste.

## Schema `KI.SPRITES` (Opus)
```js
KI.SPRITES = {
  ceo_1: { palette: { k: '#000000', s: '#f1c27d', h: '#3b2a1a', … }, rows: [ '....kkkk....', … ] }, // '.' = transparent
  …
};
```
Benötigt: `mascot` (Firmen-Maskottchen: ein freundlicher, eigener Pixel-KI-Roboter, ca. 16×16, plus `mascot_walk` als 2. Frame), `ceo_1` … `ceo_8` (ca. 16×24, Ganzkörper, je 2. Frame `ceo_N_walk`), `ai_mini` … `ai_agi` (ca. 16×16 Icons, je unverwechselbar), `coin` (8×8), `rack` (Server-Rack 12×20), `rack_led` Farben in der Engine. Breite/Höhe ergeben sich aus `rows`.

## Balancing-Stand (nach Opus-Simulation, 16.12.2026)
Die Zahlen in `js/data.js` sind maßgeblich, sie weichen von den Tabellen oben ab: revenue chat 15 … agi 6e7, Stufen 3e4/5e6/5e8/1e11/5e13, CEO-Kosten 1e5/3e7/1.5e10/2e12/1e15/1e19/1e22/1e26 bei mult 2/2/2/3/3/3/5/10. Investoren = cbrt(totalEarned/1e9). Börse: Gebühr 2 %, leicht negativer Erwartungswert, eigene Aktie nur als „Firmenwert“ (nicht handelbar).
Perfekter Spieler: Autopilot 1,1 Min., Stufe 1 4 Min., Stufe 2 15 Min., 1. Investor 31 Min. Offen: Investoren wachsen danach evtl. zu stark (≈2.700 nach 1 h).

**v0.2-Balancing (Opus-Simulation, 16.12.2026; perfekter Spieler, 6 Seeds, Forschung 20 %, 50 % sobald nichts mehr zu kaufen, 70 % Halluzinationen korrigiert, Exit alle 60 Min.)** – diese Werte gelten, Abweichungen von der Spezifikation oben sind beabsichtigt:
- Investoren = `floor((totalEarned / 1e11)^0.1)` (zehnte Wurzel), weiter +10 % je Investor. Exit-Tab-Text und „Nächster Investor“ (`ui.js`) angepasst.
- FP/s = `Anteil × 0.01 × Einkommen^0.15`. Forschungskosten je Stufe: 5 / 200 / 1.500 / 6.000 / 60.000 FP. `r_scale_1` = global_profit **1.25** (statt 1.5).
- Liga-Score = `100 × log10(1 + Einkommen/s) × (1 + league_score) + 5 × Knoten` (statt 15). Rivalen (base/rate/jump/releaseEvery): NNA 1000/4/60/600, SCH 850/3/60/600, GRS 700/3/50/600, FLK 560/3/40/600, DWL 380/2/30/450 (flach, hohe Basis; ca. 1 Release alle 2 Min.).
- Halluzinationen: h = clamp(0.18 + 0.025 × log2(1 + KIs), 0, 0.4) × Sicherheit; Würfelwurf alle 40–80 s.
- Messwerte 1. Lauf: Stufe 1–5 ≈ 4 / 17 / 30 / 41 / 48 Min., CEO 1–5 ≈ 6,5 / 24 / 37 / 45 / 50 Min., 1. Investor 35–43 Min., Liga ab Stufe 1 Platz 6, Platz 3 ≈ 40 Min., Platz 1 ≈ 44–53 Min.; 2. Lauf ≈ 3× schneller (Platz 1 nach ≈ 14 Min.). Forschung: erster Knoten ≈ 15 Min., nach Exit 1/2/3: 5 / 9 / 12 Knoten (Stufe 3 komplett), Stufe 4 ab Exit 3–4, Stufe 5 Langzeitziel. Investoren nach Exit 1/2/3: 4–5 / 7–8 / 10. Halluzinations-Pop-ups im mittleren Spiel ≈ 1 pro 3–4 Min.
- Offen: Ab ca. 1e21–1e22 Einkommen ist der v0.1-Inhalt erschöpft (alles gekauft, CEO 8 unbezahlbar), Investoren wachsen ab Exit 3 nur noch um +1 je Lauf → v0.3 braucht weitere Inhalte bzw. eine Investoren-Kurve, die darauf abgestimmt ist.

**v0.3-Balancing (Opus-Simulation, 16.12.2026; perfekter Spieler, 6 Seeds, 9 Läufe à 60 Min., IPO 49 % sobald möglich, Forschung 20 % (nach IPO konstant), ab Exit 2 die Herausforderungen in Datenreihenfolge)** – diese Werte gelten, Abweichungen von der v0.3-Spezifikation sind beabsichtigt:
- Investoren = `floor((totalEarned / 2e16)^0.2)` (fünfte Wurzel), weiter +10 % je Investor, IPO-Bonus ×1,5 (economy.js, state.js-Migration, ui.js „Nächster Investor“ + Exit-Text).
- Stufe 6 Mond-Basis **1e24**, Stufe 7 Dyson-Ring **3e28** (statt 1e17/1e21). Umsatz neue KIs: quant **1,35e9**, schwarm **2,7e10**, sim **6e11**, kosmos **1,2e13** (statt 1,2e10/3e12/1e15/5e17; ≈ ×15 je Stufe wie v0.1). Kosten/Upgrades/Autopilot unverändert.
- Herausforderungs-Ziele: no_ceo Stufe 5 · no_auto runEarned 5e21 · halluc_x3 runEarned 3e23 · cost_x2 runEarned 1e25 · max_tier3 runEarned 5e18 · rivals_x2 unverändert (Platz 1).
- IPO-Faktor 900 und Quartalsziel 1,2 unverändert (49 % = 7,3 Min. Einkommen; Trefferquote hängt praktisch nicht vom Zielwert ab, weil das Einkommen zwischen Toren stufig wächst).
- Messwerte: Investoren nach Exit 1–8 ≈ 4–9 / 16–18 / 31–35 / 43–47 / 63–90 / 178–241 / 268–368 / 473–618. Vorheriges Laufende erreicht nach 18–20 / 30–34* / 38–44* / 28–34 / 23–27 / 43–46* / 20–28 / 32–37 Min. (≈ 1,6–3× schneller; * = Herausforderungslauf). Stufe 6 erstmals nach Exit 4 (Min. 52–57), Stufe 7 + kosmos nach Exit 7 (Min. 40–56). Quartale bis zum sinnvollen Exit 54 % (Lauf 1: 90 %, später 36–72 %). Herausforderungen: no_ceo 17–20, no_auto 27–32, halluc_x3 21–25, cost_x2 21–30, max_tier3 23–28 Min.; rivals_x2 trivial (< 1 Min.) – braucht Code-Änderung.
- Ab ca. Exit 9 (Gesamtverdienst ~1e30, alle kosmos-Upgrades) beginnt das Plateau → v0.4 braucht weitere Inhalte.

**v0.4-Balancing (Opus-Simulation, 16.12.2026; perfekter Spieler, 8 Seeds, Läufe à 60 Min. wie v0.3, Deko sobald sie sich lohnt, 70 % der Besucher/Überhitzungen erwischt, Singularität sobald ein Exit < 25 % neue Investoren bringt, Kern-Perks nach Kosten-Nutzen)** – diese Werte gelten, Abweichungen von der v0.4-Spezifikation sind beabsichtigt:
- Singularität ab **2.000** Investoren, Kerne = `floor(Investoren / 24)` (div 24, exp 1), **+3.000 %** Umsatz je unverbrauchtem Kern (coreBonus 30; Fallbacks in singularity.js/economy.js angepasst). Kern-Perk-Kosten in Datenreihenfolge: 10 / 10 / 50 / 50 / 50 / 50 / 250 / 250 / 250 / 500 / 500 / 500.
- Deko (Kosten, Effekt): kaffee 2e3 Tempo ×1,05 · pflanze 1e5 Halluz. ×0,9 · sitzsack 2e5 ×1,05 · arcade 5e6 ×1,05 · whiteboard 2e7 FP ×1,25 · aquarium 1e9 Offline ×1,25 · kicker 5e11 ×1,05 · statue 5e14 ×1,08 · teleporter 2e23 Tempo ×1,05 · holo 2e28 ×1,1 (jeder dauerhafte Multiplikator beschleunigt die Exit-Kette stark, daher klein).
- Überhitzung alle 150–240 s, Kühlen = 15 s Einkommen; Besucher alle 180–300 s (office.js). Belohnungen: Investor 45 s Einkommen, Reporterin Umsatz ×2 für 20 s, Praktikant Zyklen ×2 für 15 s.
- Messwerte: 1. Singularität möglich nach Exit 8–9, sinnvoll nach Exit 9 (9 h), 92–97 Kerne; danach ≈ 840 / 1.700 / 2.800 / 3.500 / 4.250 Kerne je Singularität (alle ≈ 4 h). 1. Lauf nach SG1 erreicht den Ertrag des letzten Laufs nach 24–26 Min. (mit Kurz-Exit nach 15 Min.: 15 Min.) und endet ×8 höher. Alle 12 Perks nach SG4 (≈ 21 h). Laufertrag am Ende jeder Ära 7e31 → 5e36 → 2e38 → 2e39 → 6e39 (ohne Singularität Plateau bei 1–1,7e32, +3–10 % Investoren je Exit). Besucher + Überhitzung 10–11 % des Einkommens (Stillstand −0,3 %), Deko ≈ 30 % (×1,43), Deko-Kauf 1–8 Min. nach Freischaltung.
- Offen: Ab SG2 dauert der Wiedereinstieg 35–150 Min., weil der Kernbonus additiv wächst, die verlorenen Investoren aber multiplikativ wirken; ab SG5 nur noch ×2,7 je Ära.

## v0.2 – Spezifikation

Neue Inhalte stehen in einer **eigenen Datei `js/data-v2.js`** (Haiku), die `KI.DATA` erweitert: `KI.DATA.research = …` usw. (nach data.js laden). Neue Engine-Dateien (Sonnet): `js/research.js`, `js/league.js`, `js/chat.js`, `js/halluc.js` (nach economy.js laden). Neue State-Felder mit Defaults (alte Spielstände müssen weiter laden).

### 1. Forschung (neuer Tab „Labor“, ab Firmenstufe 1)
- Neue Ressource **Forschungspunkte (FP)**. Ein **Regler „Rechenzeit für Forschung“ 0–50 %** (Schritte 5 %): Umsatz × (1 − Anteil), dafür `FP/s = Anteil × 0.02 × Einkommen^0.4` (Einkommen = Umsatz/s VOR Abzug).
- **Forschungsbaum:** 4 Äste × 5 Knoten, linear pro Ast (Knoten n braucht n−1). Kosten pro Ast-Stufe: 10, 100, 1.000, 10.000, 100.000 FP.
  - **Effizienz** (Tempo): `global_speed` 1.25 je Knoten.
  - **Skalierung** (Gewinn): `global_profit` 1.5, 1.5, 2, 2, 3.
  - **Marketing** (Liga + Börse): Knoten 1–4 `league_score` +5 % je Knoten, Knoten 5 `stock_fee` 0.5.
  - **Sicherheit** (Halluzinationen): `halluc_rate` −20 % je Knoten (multiplikativ), Knoten 3 zusätzlich `halluc_time` (+5 s Korrekturzeit).
- **Forschung bleibt beim Exit erhalten** (Meta-Fortschritt); FP werden zurückgesetzt.
- Darstellung: 4 Spalten mit Pixel-Knoten (gesperrt grau, erforschbar blinkend, erforscht grün), Verbindungslinien.

### 2. Benchmark-Liga (neuer Tab „Liga“, ab Firmenstufe 1)
- 5 Rivalen = dieselben Firmen wie die Börsen-Aktien (gleiche ids). Jeder hat `score(t) = base + rate × Minuten im aktuellen Lauf`, plus gelegentliche **Modell-Releases** (+`jump` Punkte, Schlagzeile, Aktie des Rivalen +15 %).
- **Dein Score** = `100 × log10(1 + Einkommen/s) × (1 + league_score)` + 15 × erforschte Knoten.
- **Platzierung → Marktanteil-Multiplikator** auf allen Umsatz: Platz 1 ×2, 2 ×1.5, 3 ×1.25, 4 ×1.1, 5–6 ×1.
- Überholen / überholt werden → Toast + Ticker-Meldung. Tabelle mit Pixel-Balken, eigene Zeile hervorgehoben, „Nächster Rivale: noch X Punkte“.

### 3. KI-Chat (Panel in der linken Spalte unter dem Firmenbericht, einklappbar)
- Chat mit „deiner KI“ = höchste besessene KI-Sorte (Sprite + Name). **Intelligenz-Stufe** = Index dieser Sorte (0–7).
- 3 Frage-Buttons, zufällig aus `chat.questions` (nach jeder Antwort neu gemischt). Antwort = zufällig aus `chat.answers[stufe]`, Tipp-Animation (Zeichen für Zeichen).
- Ungefragte Kommentare (max. 1 pro 45 s) bei Ereignissen aus `chat.reactions`: `buy_ai`, `hire_ceo`, `level_up`, `research`, `league_up`, `league_down`, `halluc`, `exit`, `idle` (60 s nichts gekauft).

### 4. Halluzinationen
- **Halluzinationsrate h** = clamp(0.05 + 0.01 × log2(1 + KIs gesamt), 0, 0.4) × halluc_rate-Faktoren. Anzeige als Pixel-Warnbalken im Firmenbericht.
- Alle 60–120 s Würfelwurf mit Chance h → **Halluzination**: Pop-up mit witzigem Text + Button **„Korrigieren!“** und 10 s Countdown (+ halluc_time).
  - Korrigiert → kein Schaden, kleiner Bonus (Ereignis „Faktencheck-Held“: 30 s Einkommen sofort).
  - Nicht korrigiert → Effekt aus `hallucinations[].effect`: `profit` (Umsatz × value für duration s, value < 1), `cash_loss` (value Anteil des Kontostands verlieren, max. 0.05), `stock` (Rivalen-Aktie target × value).
- 10 % der Halluzinationen sind **glücklich** (`lucky: true`): kein Korrigieren-Button, sondern positiver Effekt (z. B. `profit` 3 für 30 s).
- Halluzinationen erst ab Firmenstufe 1. Offline gibt es keine.

### 5. Balancing-Korrektur
- Investoren-Wachstum nach dem ersten Exit dämpfen (Opus prüft per Simulation; Vorschlag: `cbrt(totalEarned / 1e11)`, +10 % je Investor).

### Schema `js/data-v2.js`
```js
window.KI = window.KI || {}; KI.DATA = KI.DATA || {};
KI.DATA.research = [ // 20 Knoten
  { id: 'r_eff_1', branch: 'eff', tier: 1, name: '…', desc: '…', icon: '⚙', cost: 10,
    effects: [ { type: 'global_speed', value: 1.25 } ] }
];
KI.DATA.researchBranches = [ { id: 'eff', name: 'Effizienz', color: '#4fc3f7' }, … ]; // eff, scale, mkt, safe
KI.DATA.rivals = [ { id: 'NNA', model: 'Modellname', base: 120, rate: 6, jump: 40, releaseEvery: 240, quote: '…' } ]; // ids = stocks-ids
KI.DATA.chat = {
  questions: ['…'],                 // 20 Fragen des Spielers
  answers: [ ['…'], … ],            // 8 Stufen × 6 Antworten, von dumm bis unheimlich schlau
  reactions: { buy_ai: ['…'], hire_ceo: ['…'], level_up: ['…'], research: ['…'], league_up: ['…'], league_down: ['…'], halluc: ['…'], exit: ['…'], idle: ['…'] } // je 4
};
KI.DATA.hallucinations = [ // 16, davon 2 lucky
  { id: 'h_1', text: '…', effect: { type: 'profit', value: 0.5, duration: 30 } },
  { id: 'h_lucky_1', lucky: true, text: '…', effect: { type: 'profit', value: 3, duration: 30 } }
];
KI.DATA.achievementsV2 = [ … ]; // 10 neue Erfolge, cond-Typen: research (Anzahl Knoten), league_rank (Platz ≤ value), halluc_fixed (Anzahl), chat (Anzahl Fragen)
```

## v0.3 – Spezifikation

Inhalte: neue Datei **`js/data-v3.js`** (Haiku), lädt nach `data-v2.js` und **erweitert** bestehende Arrays per `push` (`KI.DATA.ais.push(...)`, `KI.DATA.levels.push(...)`, `KI.DATA.upgrades.push(...)`) und setzt neue Felder (`KI.DATA.challenges`, `KI.DATA.skins`, `KI.DATA.ipo`, `KI.DATA.achievementsV3`, `KI.DATA.newsV3`).
Sprites: neue Datei **`js/sprites-v3.js`** (Opus), lädt nach `sprites.js`, ergänzt `KI.SPRITES` per Zuweisung.
Engine: neue Dateien **`js/ipo.js`**, **`js/challenges.js`**, **`js/skins.js`** (Sonnet). Die Engine darf nirgends „8 KIs“ / „6 Stufen“ hart annehmen.

### 1. Neue Firmenstufen und KI-Sorten (Late Game)
| Stufe | id | Name | cost | mult | scene |
|---|---|---|---|---|---|
| 6 | 6 | Mond-Basis | 1e17 | 2 | moon |
| 7 | 7 | Dyson-Rechenring | 1e21 | 2 | dyson |

| # | id | Typ | baseCost | growth | cycle s | revenue | reqLevel | autoCost |
|---|---|---|---|---|---|---|---|---|
| 9 | quant | Quanten-KI | 3e11 | 1.15 | 450 | 1.2e10 | 5 | 1e13 |
| 10 | schwarm | Schwarm-Bewusstsein | 1e14 | 1.16 | 600 | 3e12 | 6 | 3e15 |
| 11 | sim | Simulations-KI | 5e16 | 1.16 | 900 | 1e15 | 6 | 1e18 |
| 12 | kosmos | Kosmische KI | 3e19 | 1.17 | 1200 | 5e17 | 7 | 5e20 |
Je neue KI 4 Upgrades nach demselben Muster wie in data.js (gleiche Schwellen 10/25/75/150, Kostenfaktoren wie die bestehenden – aus data.js ablesen). Sprites `ai_quant`, `ai_schwarm`, `ai_sim`, `ai_kosmos`. Büro-Szenen `moon` (grauer Kraterboden, Erde im Fenster) und `dyson` (Weltraum, leuchtender Ring).

### 2. Börsengang (IPO) – im Börsen-Tab, ab Firmenstufe 3, einmal pro Lauf
- **Marktkapitalisierung** MK = Einkommen/s × 900.
- Spieler wählt 10 %, 25 % oder 49 % → erhält sofort `Anteil × MK` Geld; Run-Bonus „Börsennotiert“: Umsatz × 1.1 für den Rest des Laufs.
- Danach alle 300 s (nur online) **Quartalsbericht**: Ziel = Einkommen ≥ 1,2 × Einkommen beim letzten Bericht.
  - Erreicht → „Rekordquartal“: Umsatz × 1.5 für 120 s, OWN-Kurs +10 %, Pixel-Zeitungsmeldung.
  - Verfehlt → „Gewinnwarnung“: Umsatz × 0.85 für 60 s, OWN-Kurs −10 %.
- Anzeige: Countdown zum nächsten Quartal, Zielwert, Fortschritt (Pixel-Balken), Historie der letzten 4 Quartale (✔/✘).
- **Exit-Bonus:** War die Firma in diesem Lauf börsennotiert → Investoren-Gewinn × 1.5.
- OWN bleibt nicht handelbar (nur Anzeige).

### 3. Herausforderungen (neuer Tab „Chall.“, ab dem 1. Exit)
- Start einer Herausforderung = Exit (Investoren werden normal gutgeschrieben) + Spezialregel für den neuen Lauf. Abbrechen jederzeit möglich (Regel fällt weg, Lauf geht normal weiter, kein Reward).
- Ziel erreicht → Regel fällt weg, **Belohnung dauerhaft** (bleibt über alle Exits), Toast + Fanfare. Jede Herausforderung nur einmal.
- 6 Herausforderungen (Regel-id → Ziel → Belohnung):
  1. `no_ceo` (keine CEOs) → Firmenstufe 3 → `global_profit` 1.5
  2. `no_auto` (kein Autopilot, auch nicht `auto_all`) → runEarned 1e9 → `auto_cost` 0.5 (neuer Effekt: Autopilot-Kosten × value)
  3. `halluc_x3` (Halluzinationsrate × 3) → Firmenstufe 3 → `halluc_rate` 0.7
  4. `cost_x2` (KI-Kosten × 2) → Firmenstufe 4 → `cost_mult` 0.9
  5. `max_tier3` (nur die ersten 3 KI-Sorten kaufbar) → runEarned 1e10 → `ai_profit` ×5 für mini, chat, code (3 Effekte)
  6. `rivals_x2` (Rivalen-Score wächst doppelt so schnell) → league_rank 1 → `league_score` 0.25
- Darstellung: Karten mit Regel, Ziel, Belohnung, Status (gesperrt / verfügbar / aktiv mit Fortschritt / geschafft ✔).

### 4. Skins (in „Opt.“-Tab, Abschnitt „Skins“)
- 5 Farbthemen über CSS-Variablen auf `body.skin-<id>`: `classic` (Standard), `matrix` (Schwarz/Grün), `amber` (Bernstein-Terminal), `handheld` (4-Ton-Grün wie alte Handhelds), `vapor` (Pink/Türkis).
- Freischaltung: `classic` immer; sonst per Bedingung `{ type: 'achievements', value: N }` oder `{ type: 'challenges', value: N }`. Gewählter Skin wird gespeichert.
- Vorschau-Kachel je Skin (Farbfelder), gesperrte grau mit Bedingung.

### 5. Prestige-Skalierung
- Ab Exit 3 bringt jeder Lauf kaum Investoren. Opus prüft per Simulation mit den neuen KI-Stufen, IPO-Bonus und Herausforderungs-Belohnungen und passt die Investoren-Formel an (Ziel: jeder weitere Lauf ~1,5–2× schneller, nicht 1,0×).

### Schema `js/data-v3.js`
```js
KI.DATA.levels.push({ id: 6, name: 'Mond-Basis', cost: 1e17, mult: 2, scene: 'moon' }, { id: 7, … });
KI.DATA.ais.push({ id: 'quant', name: '…', desc: '…', sprite: 'ai_quant', baseCost: 3e11, growth: 1.15, cycle: 450, revenue: 1.2e10, reqLevel: 5, autoCost: 1e13 }, …);
KI.DATA.upgrades.push(…); // 16 neue
KI.DATA.challenges = [ { id: 'c_no_ceo', rule: 'no_ceo', name: '…', desc: '…', goal: { type: 'level', value: 3 }, rewards: [ { type: 'global_profit', value: 1.5 } ], rewardText: '…' }, … ];
KI.DATA.skins = [ { id: 'classic', name: 'Klassik', desc: '…', unlock: null, colors: ['#1a1f4a','#f5c542','#4fc3f7'] }, … ];
KI.DATA.ipo = { title: '…', desc: '…', beatHeadlines: ['…'], missHeadlines: ['…'] }; // je 6 Schlagzeilen
KI.DATA.achievementsV3 = [ … ]; // 8 neue: ipo (1), quarters_beat (5, 20), challenges (1, 6), level (7), ai_count kosmos 1, skins (3)
KI.DATA.newsV3 = [ '…' ]; // 12 Late-Game-Schlagzeilen (Mond, Dyson, Börse)
```
Neue Bedingungs-Typen: `ipo`, `quarters_beat`, `challenges`, `skins`, `achievements`.

## Layout-Rework (v0.3.1, Nutzerwunsch: „die Firma soll im Mittelpunkt stehen und riesig sein“, „übersichtlicher“)

**Desktop ≥ 1200 px – App füllt das ganze Fenster** (kein max-width-Kasten, `height: 100vh`, Seite selbst scrollt nicht, jede Spalte scrollt für sich):
```
┌ Header (schlank, eine Zeile): Logo | Firmenname · Stufe | KONTOSTAND groß + /s | Investoren | Ton | Speichern ┐
├ Links 300 px ─────┬ MITTE (Rest, mind. 50 %) ──────────────────────┬ Rechts 440 px ──────────┤
│ Firmenbericht     │ HUD-Leiste: Stufe ▸ nächste Stufe [Balken] [Erweitern-Button]    │ Tabs: 2 Reihen à 5,   │
│ (kompakt)         │ ┌──────────────────────────────────────────┐   │ Icon + Text immer     │
│                   │ │  BÜRO-SZENE – so groß wie möglich,       │   │ sichtbar              │
│ KI-Chat           │ │  ganzzahlig skaliert, pixelscharf        │   │                       │
│ (füllt den Rest,  │ │  (image-rendering: pixelated)            │   │ Panel (scrollt)       │
│  einklappbar)     │ └──────────────────────────────────────────┘   │                       │
│                   │ Ereignis-Leiste · KI-Übersicht: je gekaufte KI │                       │
│                   │ Icon, Anzahl, Zyklusbalken (kompakt, 2–3 Spalten)│                       │
└───────────────────┴────────────────────────────────────────────────┴───────────────────────┘
└ News-Ticker ┘
```
- **Die Szene ist „die Firma“:** Racks zeigen die gekauften KI-Sorten (Sprite der KI auf dem Rack, mehr Rack-Einheiten bei mehr Anzahl, Lämpchen blinken bei Zyklen, Münzen steigen aus dem Rack, wenn ein Zyklus fertig ist). CEOs und Maskottchen laufen herum. Interne Auflösung darf größer werden (z. B. 480×270), damit mehr Platz für Racks ist.
- **800–1199 px:** Szene oben über volle Breite (max. 55vh), darunter zwei Spalten (Panel | Bericht+Chat). **< 800 px:** eine Spalte.
- **Lesbarkeit:** Überschriften, Zahlen und Buttons in „Press Start 2P“. Fließtext (Beschreibungen, Chat, Erklärungen) in „VT323“ (Google Fonts, Fallback monospace) mit ca. 18–20 px.
- **KI-Karten kompakter:** eine Zeile mit Icon, Name ×Anzahl, Zyklusbalken, Kaufen/Autopilot. Die Beschreibung steht klein darunter. Gesperrte KIs erscheinen als eine schmale Zeile „??? – benötigt: X“.
- **Keine Texte außerhalb von Containern:** Alle Grid/Flex-Kinder bekommen `min-width: 0` und `overflow-wrap: anywhere`.
- **Exit-Tab:** neu als senkrechte Karte: Titel, 3–4 kurze Stichpunkte, Werte-Tabelle (Investoren jetzt / bei Exit / nächster Investor ab) und ein großer Button.
- **Chat:** gleiche Idle-Meldung nicht mehrfach hintereinander.

## v0.4 – Spezifikation

Dateien: Inhalte **`js/data-v4.js`** (Haiku, lädt nach data-v3.js, setzt `KI.DATA.singularity`, `KI.DATA.corePerks`, `KI.DATA.deco`, `KI.DATA.visitors`, `KI.DATA.overheat`, `KI.DATA.achievementsV4`, `KI.DATA.newsV4`). Sprites **`js/sprites-v4.js`** (Opus, nach sprites-v3.js). Engine **`js/singularity.js`**, **`js/office.js`** (Sonnet). Zahlen in Klammern sind Startwerte, Opus balanciert danach.

### 1. Singularität (2. Prestige-Ebene, gegen das Plateau ab Exit ~9)
- Freigeschaltet, sobald Investoren ≥ (500). Karte im Exit-Tab unter dem normalen Exit, eigener Bestätigungsdialog mit großer Warnung.
- **Setzt zurück:** alles, was ein Exit zurücksetzt, **plus** Investoren, Forschung, Büro-Deko. **Bleibt:** Erfolge, Herausforderungs-Belohnungen, Skins, Statistik, Kerne, Kern-Perks.
- Gewinn: **Singularitätskerne** = floor((Investoren / 500)^0.5) (Opus balanciert). Anzeige „Kerne bei Singularität: X“ und „nächster Kern ab Y Investoren“.
- Jeder unverbrauchte Kern gibt passiv +25 % Umsatz (Kerne zählen wie ein Konto: ausgeben senkt den Bonus).
- **Kern-Perks** (`KI.DATA.corePerks`, 12 Stück, einmal kaufbar, kosten Kerne): Effekte
  1. `start_level` 1: jeder Lauf startet auf Firmenstufe 2 (1 Kern)
  2. `start_auto` 3: Autopilot für die ersten 3 KI-Sorten von Beginn an (1)
  3. `inv_power` 0.12: jeder Investor gibt +12 % statt +10 % (2)
  4. `fp_mult` 2: Forschungspunkte ×2 (2)
  5. `quarter_target` 1.1: Quartalsziel 1,1 statt 1,2 (2)
  6. `offline_mult` 2: Offline-Einkommen ×2 (2)
  7. `halluc_autofix` 0.5: 50 % der Halluzinationen korrigieren sich selbst (mit Bonus) (3)
  8. `keep_ceo` 1: der erste CEO bleibt bei Exit erhalten (3)
  9. `rival_handicap` 0.7: Rivalen-Score ×0,7 (3)
  10. `speed_all` 1.5: alle Zyklen ×1,5 schneller (4)
  11. `ipo_twice` 1: Börsengang zweimal pro Lauf möglich (4)
  12. `global_profit` 3: alle Umsätze ×3 (5)
- Neuer Tab-Abschnitt: Kern-Perk-Baum als Kartenraster (gekauft ✔ / kaufbar / zu teuer), im Exit-Tab unter der Singularitäts-Karte (nur sichtbar ab 1. Singularität oder wenn freigeschaltet).
- Effekt beim Auslösen: weißer Bildschirm-Blitz, Fanfare, Zeitungs-Toast.

### 2. Lebendige Firma (Interaktion in der Büro-Szene)
- **Überhitzung:** alle (90–150 s, nur online, nicht bei offenem Modal) glüht ein zufälliges Rack einer gekauften KI-Sorte rot, Rauch steigt auf, Warnsymbol blinkt. Klick aufs Rack innerhalb von 15 s → „Gekühlt!“: Bonus = 60 s Einkommen. Verpasst → diese KI-Sorte steht 30 s still (Zyklen pausieren), Anzeige im Ereignis-Balken.
- **Besucher:** alle (120–240 s) läuft eine Figur von der Tür (links) durchs Büro und wieder raus (ca. 12 s). Klick darauf → Belohnung, Sprechblase, Toast. 3 Typen (`KI.DATA.visitors`):
  - `investor` (Anzugträger): sofort 120 s Einkommen
  - `journalist` (mit Kamera): Umsatz ×2 für 30 s
  - `intern` (Praktikant mit Kaffee): alle Zyklen ×2 schneller für 20 s
- Klickfläche großzügig (Sprite + 4 px Rand), Mauszeiger wird zur Hand über klickbaren Dingen.

### 3. Büro-Deko (neuer Tab „Büro“)
- 10 Deko-Objekte, kaufbar mit Geld, je einmal, ab Firmenstufe X. Gekaufte Deko ist **in der Szene sichtbar** an festen Plätzen (Szene 192×112, Boden ab y=58). **Bleibt bei Exit**, wird nur bei Singularität zurückgesetzt.
  | id | Objekt | Effekt | cost | reqLevel |
  |---|---|---|---|---|
  | kaffee | Kaffeemaschine | `speed_all` 1.05 | 5e3 | 0 |
  | pflanze | Büropflanze | `halluc_rate` 0.95 | 2e5 | 1 |
  | sitzsack | Sitzsack | `global_profit` 1.1 | 5e6 | 1 |
  | arcade | Arcade-Automat | `global_profit` 1.15 | 1e9 | 2 |
  | whiteboard | Whiteboard voller Formeln | `fp_mult` 1.25 | 1e11 | 2 |
  | aquarium | Aquarium | `offline_mult` 1.25 | 1e14 | 3 |
  | kicker | Tischkicker | `global_profit` 1.2 | 1e17 | 4 |
  | statue | Goldene Maskottchen-Statue | `global_profit` 1.25 | 1e21 | 5 |
  | teleporter | Kaffee-Teleporter | `speed_all` 1.1 | 1e25 | 6 |
  | holo | Hologramm-Garten | `global_profit` 1.3 | 1e29 | 7 |
- Karten mit Sprite-Vorschau, Effekt, Preis, Status. Sprites `deco_<id>` (16×16, teleporter/arcade/aquarium dürfen 16×24 sein).

### Sprites v0.4 (Opus)
`deco_kaffee` … `deco_holo` (10), `visitor_investor`, `visitor_journalist`, `visitor_intern` (je + `_walk`-Frame, Größe wie CEO-Sprites), `fx_smoke` (8×8), `fx_warn` (8×8 Warndreieck).

### Schema `js/data-v4.js`
```js
KI.DATA.singularity = { minInvestors: 500, div: 500, exp: 0.5, coreBonus: 0.25, title: '…', desc: '…', warn: '…', headlines: ['…'] /* 5 */ };
KI.DATA.corePerks = [ { id: 'k_start_level', name: '…', desc: '…', icon: '…', cost: 1, effect: { type: 'start_level', value: 1 } }, … ]; // 12, Reihenfolge wie oben
KI.DATA.deco = [ { id: 'kaffee', name: '…', desc: '…', sprite: 'deco_kaffee', cost: 5e3, reqLevel: 0, effect: { type: 'speed_all', value: 1.05 } }, … ]; // 10
KI.DATA.visitors = [ { id: 'investor', name: '…', sprite: 'visitor_investor', reward: { type: 'cash', seconds: 120 }, lines: ['…'] /* 4 Sprechblasen */ },
                     { id: 'journalist', …, reward: { type: 'buff_profit', mult: 2, seconds: 30 } }, { id: 'intern', …, reward: { type: 'buff_speed', mult: 2, seconds: 20 } } ];
KI.DATA.overheat = { fixedLines: ['…'] /* 5 */, missedLines: ['…'] /* 5 */ };
KI.DATA.achievementsV4 = [ … ]; // 8: singularity (1, 3), cores_spent (10), deco (5, 10), visitors (10, 50), overheat_fixed (25)
KI.DATA.newsV4 = [ '…' ]; // 12
```
Neue Bedingungs-Typen: `singularity`, `cores_spent`, `deco`, `visitors`, `overheat_fixed`.

## Roadmap
- **v0.1:** alles oben.
- **v0.2:** Forschungsbaum, Rivalen-Rangliste, KI-Chat-Fenster mit Antworten je Firmenstufe, Halluzinations-Ereignisse.
- **v0.3:** Mini-Börsengang der eigenen Firma (Aktien ausgeben), Herausforderungen, Skins.

## v0.5 – Übersicht & Einführung (Spezifikation)

Ziel: lesbar, anfangs aufgeräumt, Neulinge wissen in 10 s, was zu tun ist. Maskottchen **TOKI** (Sprite `mascot`) führt durchs Spiel.

### A) Lesbarkeit
**Umkehrung:** `body` wird **VT323 20 px** (line-height 1.15), „Press Start 2P“ nur per Whitelist. Regel: **PS2P nie < 10 px, VT323 nie < 18 px.**
- **PS2P:** `.brand-title` 16 · `.money` 26 · Titel (`.section`, `.rep-title`, `.ov-title`, `.modal-title`, `.lv-name`, `.g-lbl`) 11 · Kartennamen (`.ai-name`, `.up-name`, `.ceo-name`, `.ach-name`, `.skin-name`, `.perk-head`) 10.
- **VT323:** `.btn` 22 (`.small` 20) · `.tab .tl` 20 (Icon `.ti` 18) · Fließtext, `.rep-row`, `.chip`, `.money-sub` 20 · `.mk-row`, `.lg-row`, `.bar-label` 18.
- **Kontrast:** `--dim` (classic) `#8a94d0` → `#a9b2ec`; jeden Skin `--dim` auf `--panel2` ≥ 4,5:1 (handheld heute ~3:1). Gesperrte Karten ohne `opacity`, nur Graustufen-Icon + `--bd-lo`-Rahmen.

### B) Übersicht
**Tabs schrittweise** (einmal frei = bleibt frei, auch nach Exit; `state.tutorial.tabs`): ais immer · office `totalEarned` ≥ 2.500 · company `runEarned` ≥ 5.000 oder Stufe ≥ 1 · ceos `totalEarned` ≥ 25.000 · upgrades/market/research Stufe ≥ 1 · league Stufe ≥ 2 · challenges `prestigeCount` ≥ 1 · exit `eraEarned` ≥ 2e15 oder Exit/Singularität ≥ 1. **options** wird ⚙-Button `#btn-opt` in `.top-actions` → max. 10 Tabs, Grid 5 Spalten, Höhe 48 px. Neuer Tab: `.tab.new` mit blinkendem goldenem „NEU!“ + Toast „TOKI: Neuer Bereich: Börse!“, weg nach erstem Öffnen (`tutorial.seen`).

**KI-Tab:** nur die **erste** gesperrte KI als Vorschaukarte `.card.ai.locked.preview` (Silhouette, „Als Nächstes: ??? – benötigt Hinterhof-Büro“, Button „Zur Firma“), Rest ausblenden + `.note` „+N weitere KIs warten auf größere Räume.“

**Linke Spalte:** Firmenbericht → 2×2-Kacheln (Einkommen/s, KIs, CEOs, Investoren +%); Zyklen/Spielzeit → Opt-Statistik, „Nächste Stufe“ entfällt (HUD), Halluzinationsrate ab Stufe 1. Chat bis Stufe 1 eingeklappt (zeigt letzte KI-Zeile), offen `max-height: 220px`. `#overview` erst ab 3 KI-Sorten.

**Nächstes Ziel:** Leiste `#goal` zwischen `#hud` und `#scene-box`: „🎯 ZIEL“ + Text + Balken + Button „Zeig mir“ (Spotlight). Erstes unerfülltes aus `GOALS`: Plapperbot anklicken → 5 Plapperbots → Quasselmaschine → Autopilot → Hinterhof-Büro → erster CEO → erstes Upgrade → 25 Plapperbots; danach „Erweitere zu {Stufe}“, zuletzt „Nächster Investor (Exit)“.

### C) Szene (192×112 bleibt, nur Canvas-Rechtecke + vorhandene Sprites)
1. **Racks auf den Boden:** 2 Reihen (Fußlinie y=66 / y=86), je 6 Slots à 30 px, > 12 Sorten stauchen. `P.rackPositions()` liefert `{id,x,y,w}`, `office.rackRect` nutzt `w`.
2. **Cluster:** 1/2/3/4 Racks bei n ≥ 1/10/25/100, je +4 px rechts-oben versetzt.
3. **KI-Icon 16×16 unskaliert** auf Pult vor dem Rack (heute `drawImage(…,10,10)` = unscharf, Bug).
4. **Zyklusbalken** 14×2 px unter jedem Cluster; Autopilot: grüne „A“-LED.
5. **Klickbar:** besessen, steht still, kein Autopilot → gold pulsierender Rahmen + hüpfender Pixelpfeil, bei `cycles < 20` Blase „KLICK!“ (`.sc-bubble`). **Rack-Klick startet den Zyklus** (`office.hit` → `'idle'` → `E.startCycle`); Überhitzung hat Vorrang.
6. **„+Betrag“** steigt aus dem Rack (`.sc-pop`, VT323 20 px, gold, max. 2/s).
7. **Raumdetails** in `buildBg` (gecacht): Fenster je Stufe, Bodenkabel, Garage mit Werkbank + Kartons.
8. Figuren laufen vorn (`LANE_Y` 98), mit Deko nach y sortiert.

### D) Einführung
`#tut-root` (z-index 90, unter Modal/Halluzination): `.tut-hole` (fixed, `box-shadow: 0 0 0 9999px rgba(5,7,26,.7)`, Goldrahmen, `pointer-events:none` → Ziel bleibt klickbar), `.tut-arrow` (▼ hüpft), `.tut-bubble.box` (TOKI-Sprite ×3, VT323 22 px, „Weiter“ / „Überspringen“). Hole folgt dem Ziel per `getBoundingClientRect` je Frame; Ziel in anderem Tab → erst `.tab[data-tab=…]`; Ziel fehlt → nur Blase. Pausiert bei offenem `#modal-root`. Handy: Blase oben. Schritte, deren Abschluss schon erfüllt ist, werden still übersprungen. Neu in ui.js: `data-tab` an `.tab`, `data-ai` an `.card.ai`. Erweitern kommt vor Upgrade (erstes Upgrade 250 k, Stufe 1 nur 30 k).

| id | Auslöser | Ziel | TOKI sagt | fertig |
|---|---|---|---|---|
| t_hallo | neuer Spielstand | `.card.ai[data-ai="mini"]` + Rack-Glow | „Piep! Ich bin TOKI, euer Maskottchen. Das ist Plapperbot 0.3 – unser gesamtes Firmenkapital. Klick ihn an, dann rechnet er und spuckt Geld aus. Hoffentlich.“ | `cycle` |
| t_ziel | nach t_hallo | `#goal` | „Ka-tsching! Hier oben steht immer dein nächstes Ziel. Ich hab's aufgeschrieben, weil Plapperbot alles sofort vergisst.“ | „Weiter“ |
| t_kauf | Geld ≥ Preis 1× mini | `.card.ai[data-ai="mini"] .btn.green` | „Mehr Plapperbots = mehr Geplapper = mehr Umsatz. So funktioniert die Branche. Kauf noch einen!“ | `buy` |
| t_zweite | Geld ≥ 60 | `.card.ai[data-ai="chat"] .btn.green` | „Zeit für Verstärkung: die Quasselmaschine. Langsamer, aber sie quasselt in Premium-Qualität.“ | `buy` chat |
| t_auto | Geld ≥ `autoCost` mini | `.card.ai[data-ai="mini"] .btn.cyan` | „Dein Klickfinger sieht müde aus. Mit Autopilot rechnet der Plapperbot von allein – auch nachts, auch ohne Sinn.“ | `auto` |
| t_erweitern | Geld ≥ 50 % Stufe 1 | `#hud .btn` | „Die Garage platzt aus allen Nähten. Ab ins Hinterhof-Büro: mehr Umsatz, neue KIs und ein echtes Fenster!“ | `levelup` |
| t_upgrade | erstes Upgrade bezahlbar | `.tab[data-tab="upgrades"]`, dann `.card.up .btn.green` | „Upgrades multiplizieren alles. Das ist kein Trick, das ist Mathematik. Okay, ein bisschen Trick.“ | `upgrade` |

Abschluss-Toast: „TOKI: Einarbeitung fertig. Ab jetzt melde ich mich nur, wenn's brennt.“

**Kontext-Tipps** (einmalig, Blase + Spotlight, „OK“ schließt, Warteschlange):

| id | Auslöser | Ziel | Text |
|---|---|---|---|
| tip_ceos | Tab ceos | `.card.ceo` | „CEOs kosten viel, verdoppeln aber alles. Und sie laufen durchs Büro und sagen ‚Synergie‘.“ |
| tip_company | Tab company | `.card.lv:not(.done)` | „Jede Stufe: größerer Raum, mehr Umsatz, neue KIs. Der Vermieter freut sich auch.“ |
| tip_market | Tab market | `.mk-row:not(.mk-head)` | „Billig kaufen, teuer verkaufen. Ich hab's andersrum gemacht – deshalb bin ich Maskottchen.“ |
| tip_research | Tab research | `.rs-tree` | „Forschung kostet keine Euro, sondern Forschungspunkte. Und Nerven. Wähl einen Knoten.“ |
| tip_league | Tab league | `.lg-list` | „Die Rivalen bringen ständig neue Modelle raus. Überhol sie! Benchmarks lügen nie. Fast nie.“ |
| tip_office | Tab office | `.card.deco` | „Deko gibt Dauerboni und überlebt sogar den Exit. Kaffeemaschine zuerst, bitte.“ |
| tip_exit | Tab exit | `.card.exit .btn.gold` | „Exit: Firma verkaufen, in der Garage neu anfangen, Investoren behalten. Klingt nach Aufgeben, ist aber Strategie.“ |
| tip_challenges | Tab challenges | `.card.ch` | „Ein Lauf mit fiesen Regeln, dafür eine Belohnung für immer. Wie Steuererklärung, nur mit Pokal.“ |
| tip_ipo | Börse offen, Stufe ≥ `KI.ipo.minLevel` | `.ipo-box` | „Börsengang! Anteile gegen Geld. Danach wollen Aktionäre jedes Quartal Wachstum. Jedes. Quartal.“ |
| tip_halluc | Ereignis `halluc` | `.halluc-pop` | „Eine KI halluziniert! Schnell korrigieren, sonst steht's morgen im Token-Kurier.“ |
| tip_overheat | `KI.office.overheated()` | `#scene-box` | „Ein Rack glüht! Klick drauf zum Kühlen, sonst nimmt die KI 30 Sekunden Hitzefrei.“ |
| tip_visitor | `KI.office.visitor()` | `#scene-box` | „Besuch! Klick die Figur an – Investoren, Presse und Praktikanten bringen Boni.“ |
| tip_singularity | `KI.singularity.unlocked()` | `.card.sg-card` | „Singularität freigeschaltet. Setzt fast alles zurück, gibt Kerne. Ich hab ein bisschen Angst. Klick trotzdem.“ |

**Save:** `state.tutorial = { step: 0, off: false, tips: {}, tabs: {}, seen: {} }` (step = Index in STEPS, `STEPS.length` = fertig), in `normalize` per `boolMap` übernehmen. **Migration:** fehlt `raw.tutorial` und `raw.cycles > 0` → fertig, alle Tipps erledigt, tabs/seen = aktuell erfüllte Regeln. `S.reset` → frisch; Exit/Singularität mutieren `s` → bleibt. „Überspringen“ → `off: true`. Opt-Button „Tutorial neu starten“ → step 0, off false, tips {} (ohne Auto-Überspringen, jeder Schritt mit „Weiter“).

### E) Dateien
**Neu `js/tutorial.js`** (nach ui.js, vor main.js):
```js
KI.tutorial = {
  init(),        // aus main.js nach ui/initScene; baut #tut-root, KI.on('cycle','buy','auto','levelup','upgrade','halluc','statereplaced')
  update(),      // aus U.update(): Tab-Regeln, Auslöser, #goal
  frame(),       // aus U.frame(): Spotlight nachführen
  tabUnlocked(id), tabIsNew(id), onTab(id),
  goal(),        // { text, pct, sel }
  point(sel, text), next(), skip(), restart(), active()
};
// intern: STEPS [{id, when, sel, text, doneOn}], TIPS [{id, tab|event|when, sel, text}], TAB_RULES {id: fn}, GOALS [{text, done, pct, sel}]
```
Ändern: `index.html` (`#goal`, `#btn-opt`, `#tut-root`, Script) · `css/style.css` (Block „v0.5“) · `js/ui.js` (Attribute, Tab-Sichtbarkeit/NEU!, KI-Vorschau, Bericht-Kacheln, `onTab`, Opt-Button) · `js/state.js` (`tutorial`, Migration, `chatCollapsed` true) · `js/pixel.js` (Racks, Glow, `.sc-pop`, Raumdetails) · `js/office.js` (`'idle'`-Treffer, `rackRect.w`, `LANE_Y`) · `js/chat.js` (eingeklappt/max-height) · `js/main.js` (init) · `DESIGN.md` (Dateien, Ladereihenfolge).

### Umsetzungsstand v0.5 (Sonnet)
- Save-VERSION 7. `state.tutorial` + `KI.S.TUT_STEPS` (=7, muss zu `STEPS.length` passen). Migration in `normalize` ruft `KI.tutorial.migrate(s)` (alle Tipps erledigt, Tabs/seen nach aktuellen Regeln).
- `KI.ui.tab()` liefert den aktuellen Tab; `options` bleibt Panel, Knopf ist `#btn-opt`. Neue Hooks: `KI.tutorial.update()` (am Anfang von `U.update`), `KI.tutorial.frame()` (in `U.frame`), `KI.tutorial.onTab(id)` (in `U.setTab`).
- Szene: `P.rackPositions()` liefert `{id, idx, n, x (Slot), y (Fußlinie), w, cn (Cluster), rx (vorderes Rack), top}`; `KI.office.clickable(id)` steuert Glow, Pfeil, „KLICK!“ und den Rack-Klick (`O.hit` → `'idle'`).
- Überspringen beendet nur die Schritte (`off`), Kontext-Tipps bleiben aktiv.

### Balancing-Nachmessung Singularität (v0.5, Opus, sim5.js)
- `keepInvestors` 0.1 → **0.5**. Gemessen (früher Exit nach SG): Wiedereinstieg SG2 ~9 min, SG3 11–13, SG4 22–24, SG5 29–33 min (mit 0.1: bis ~50 min). SG1 bleibt bei ~9 h, alle Perks ~SG4.
- Offen: SG1-Wiedereinstieg mit 1,6–3 min sehr schnell (Ursache coreBonus +3000 %/Kern), bewusst gelassen.
- Offen: Challenge `rivals_x2` ist trivial (0,2–0,5 min bei Faktor 0.8). Ein Faktor allein reicht nicht; Vorschlag: Faktor 0.9 + neues Ziel „Platz 1 zehn Minuten halten“ (neuer goal-Typ).

## v0.6 – Vollbild-Layout (Spezifikation)

Nutzerwunsch: „ca. so aufgeteilt“ wie ein Referenz-Idle-Game. Übernommen wird **nur die Aufteilung** (Welt als Vollbild, schwebende Karten, eine schmale Seitenleiste). Grafik, Namen und Stil bleiben unsere: 8-bit, PS2P/VT323, Skins.

### A) Grundaufbau Desktop (≥ 1200 px)
```
┌ Szene: Canvas fullscreen (position:fixed; inset:0; z 0) ──────────────────────┬ Seitenleiste ─┐
│ [💰 Kontostand-Karte] [🎯 Ziel-Karte] (♪)(⚙)(💾)                             │ Tabs 2×5      │
│ [Buff-Chips: Journalistin ×2 · 14 s] [ÜBERHITZUNG …]                          │ KAUFEN ×1 ×10 │
│               Himmel / Skyline / Umgebung je Stufe                            │ ×100 Max      │
│                 ┌────────── RAUM (192×112) ──────────┐                        │ KI-Karten     │
│                 │ Racks mit Labels „Plapperbot ×25 ★“ │                        │ (scrollt)     │
│                 └─────────────────────────────────────┘                        │               │
│ [BÜRO|ZENTRALE]  NEWS ▸ Ticker …                                              │               │
└───────────────────────────────────────────────────────────────────────────────┴───────────────┘
```
- **Seitenleiste** `#right`: `position:fixed; right:0; top:0; bottom:0; width: var(--side-w)`, `--side-w: clamp(340px, 24vw, 440px)`; Tabs `market`/`research` setzen `#right.wide` → `clamp(420px, 32vw, 540px)` (Tabelle/Baum brauchen Platz). Hintergrund `var(--panel)` deckend, z 30.
- **HUD-Karten** `#hud-cards` (fixed, top/left 10 px, Flex mit Umbruch, `max-width: calc(100vw - var(--side-w) - 20px)`, z 20). Karten `.hc.box`, Hintergrund Panel mit 90 % Deckkraft:
  1. **Kontostand** (`min-width 220px`): Firmenname klein (VT323 18, dim, Großbuchstaben) · `#money` PS2P 22 · `#income` „+1,2 Mio./s · Investoren 12 (+120 %)“ (VT323 18). `#investors`-Chip entfällt (steckt in der Zeile).
  2. **Ziel** (`min-width 260px`): oben `#hud` als eine Zeile „STUFE 2 · Startup-Loft ▸ Tech-Campus“ + Mini-Balken 6 px + `.btn.gold.small` „Erweitern 500 Mio.“ (nur sichtbar, wenn bezahlbar oder ≥ 50 %); darunter `#goal` (Text PS2P 10, Balken, „Zeig mir“). Ab Liga-Freischaltung kleine dritte Zeile „Liga: Platz 3 von 7“. Beide IDs bleiben (Tutorial).
  3. **Mini-Knöpfe** 36×36 (Ton ♪, Optionen ⚙, Speichern 💾), 8-bit-Ecken (gleiche `box-shadow`-Kanten wie `.btn`), Text-Labels als `title`/`aria-label`.
- **Event-Leiste** `#event-bar` wandert unter die Karten: einzeilige Chips (VT323 18, gold, `max-width 320px`, Ellipse), max. 3 + „+n“. Herausforderungs-Badge wird ebenfalls ein Chip.
- **Firmenbericht, KI-Chat, KI-Übersicht** → Ansicht „ZENTRALE“ (siehe D). Nicht mehr dauerhaft sichtbar.
- **News-Ticker** `#ticker`: Leiste unten, `left:0; right: var(--side-w); height 36px`, halbtransparent, links darin der Ansichts-Umschalter.
- **Toasts** `#toasts`: `right: calc(var(--side-w) + 16px); bottom: 52px` (nie über der Seitenleiste).
- **Tutorial-Spotlight** unverändert (fixed, folgt `getBoundingClientRect`); Blase standardmäßig unten-mittig der freien Fläche, nicht über der Seitenleiste.

### B) Szene fullscreen
- Raum bleibt **192×112, WALL 58** – alle Raum-Koordinaten (Racks, Deko, Besucher, `office.hit`) ändern sich nicht.
- `P.resize()`: freie Fläche `FW = vw − sideW`, `FH = vh − 120 (HUD) − 40 (Ticker)`; Skalierung `s = clamp(1, 12, floor(min((FW−48)/192, FH/112)))` (1920×1080 → s 7, Raum 1344×784). Interne Größe `IW = ceil(vw/s)`, `IH = ceil(vh/s)`; Canvas `IW·s × IH·s`, `setTransform(s,…)` wie heute. Raum-Ursprung `OX = round((FW/s − 192)/2)`, `OY = round(120/s + (FH/s − 112)/2)`.
- Zeichnen: `drawEnv()` (gecachtes Bild je `stufe@IW×IH`) über die ganze Fläche, dann `ctx.translate(OX,OY)` + **Clip auf 192×112** und der bisherige Render-Code. Außenkante: 2 px Rahmen `base`, oben ein Dach/Abschluss je Stufe, unten Boden-/Sockelstreifen bis zum Rand.
- **Umgebung je Stufe** (nur Rechtecke, Himmel in 3–5 harten Farbbändern + 1-px-Dither, keine Verläufe): 0 Garage – Vorstadt in der Dämmerung, Giebeldächer, Laterne; 1 Hinterhof-Büro – Altbau-Rückseiten, Wäscheleine, Mülltonnen; 2 Loft – Industrie-Skyline, Wasserturm, Kran; 3 Campus – Hügel, Glasbauten, Bäume, Wolken; 4 Rechenzentrum – Nacht, Kühltürme, Strommasten, blinkende LEDs; 5 Orbit – Erdkrümmung unten, Sterne, Station-Streben; 6 Mond – Kraterboden, Erde am Himmel; 7 Dyson – Sonne mit Ringsegmenten. Animiert (pro Frame über dem Cache, max. ~20 Rechtecke): blinkende Sterne/LEDs, 1–2 Wolken/Drohnen mit 2 px/s.
- **Koordinaten-Helfer** `P.room()` → `{ox, oy, s}` und `P.toScreen(x,y)` → Client-px. Benutzen: `pos(e)` (`x = (clientX−r.left)/s − OX`), `P.pop`, `klickBubble`, `office.placeBubble` (statt `cv.offsetLeft + x·k`). Klicks außerhalb des Raums: kein Treffer, keine Münzen.
- **Rack-Labels** als DOM: Ebene `#scene-labels` (fixed, z 5, `pointer-events:none`), je Cluster ein `.rk-label` „Plapperbot ×25 ★★“ (erstes Wort des Namens, ★ = erreichte Meilensteine, max. 3) oberhalb des Clusters, VT323 18, Hintergrund `--abyss` 85 %, 2-px-Rand `--bd`. Neu bauen nur bei geänderter Signatur (ids, n, s, OX/OY). Überlappen zwei Labels → nur „×25“. Bei `s < 4` ausblenden.
- **`#scene-focus`**: unsichtbares DOM-Rechteck, das pixel.js je Frame über das aktuelle Ziel legt (überhitztes Rack › Besucher › erstes klickbares Rack). Spotlight-Ziel für Tipps statt `#scene-box`.

### C) Seitenleiste
- **Tabs** `#tabs`: Grid 5 Spalten × 2 Zeilen, Pills 34 px hoch, Icon + Kurzlabel (VT323 20), aktiv = gold gefüllt, „NEU!“/Badges wie v0.5. Reihenfolge: KIs · Upgr · CEOs · Firma · Büro / Börse · Labor · Liga · Chall. · Exit. Gesperrte Tabs bleiben unsichtbar (Raster füllt sich).
- **Kauf-Menge** (`amtBar`): Zeile „KAUFEN“ + 4 Pills, `position:sticky; top:0` im Panel.
- **KI-Karte kompakt** (`.card.ai`, ~96 px):
  1. Icon-Kachel 36×36 (Sprite ×2, achteckige Pixelkante) · Name (PS2P 10) · Untertitel VT323 18 dim „Zyklus 4 s“ · rechts `×200` (cyan).
  2. Zyklusbalken volle Breite 16 px, gold, Label innen „+15 Tsd. je Zyklus“; still + ohne Autopilot: „KLICK = START“.
  3. Links „✓ Autopilot · 3,0 Mio./s“ (grün) **oder** `.btn.cyan.small` „Autopilot 2.000“; rechts `.btn.green` im Gold-Look: „×10 · 1,2 Mio.“ bzw. „Max ×148 · 1,2 Bio.“.
  4. „Bei 25: Tempo ×2“ (VT323 18, dim) + Mini-Balken 4 px (Fortschritt zum nächsten Meilenstein).
  Beschreibung nur noch als `title`. Klasse `btn green`/`btn cyan` bleibt (Tutorial), Gold-Optik per `.card.ai .btn.green`. Vorschau-Karte gesperrter KIs: eine Zeile.
- **Upgrades / CEOs / Büro-Deko**: gleiches Raster (Icon 36 · Name + eine Effektzeile · goldener Knopf „Kosten“ rechts). CEO-Zitat entfällt aus der Karte (`title`). **Firma**: je Stufe eine Zeile (Name, ×Mult, Freischaltungen gekürzt, Knopf). Übrige Tabs nur auf Breite prüfen.

### D) Ansichts-Umschalter (unten links)
**„BÜRO“ / „ZENTRALE“** (Pills, `state.settings.view`). BÜRO = reine Szene. ZENTRALE = Panel `#hq` über der freien Fläche (unter den HUD-Karten, über dem Ticker, Szene dahinter mit `rgba(5,7,26,.6)` abgedunkelt): links Firmenbericht (2×2-Kacheln) + KI-Chat (volle Höhe), rechts KI-Übersicht (alle KIs mit Balken, Klick startet Zyklus) + Liga-Kurzliste. Neue Chat-Zeilen setzen einen Punkt-Badge auf „ZENTRALE“. Bei Überhitzung/Besucher schaltet das Spiel **nicht** um, aber der Event-Chip ist klickbar → BÜRO.

### E) Tablet / Handy
- **800–1199 px:** wie Desktop, `--side-w: 320px`, HUD: Kontostand und Ziel in **einer** Karte, Mini-Knöpfe darunter.
- **< 800 px:** keine Fixierung. Szene als Band oben (`height 42vh`, gleicher Renderer, `s ≥ 1`), HUD als eine kompakte Zeile darüber gelegt (Geld + /s, ⚙). Darunter Seitenleiste als normaler Block (Tabs 2×5 sticky). Unten feste Leiste 44 px: Umschalter + Ticker. ZENTRALE ersetzt dort das Szenen-Band. Toasts oben.

### F) Dateien & Risiken
Ändern: `index.html` (`#hud-cards` mit `.hc` um Geld/`#hud`/`#goal`, `#scene-labels`, `#scene-focus`, `#hq` mit `#report`/`#chat`/`#overview`, `#view-switch`; `#left`/`#mid`-Raster entfällt) · `css/style.css` (Block „v0.6“, alte ≥1200-Regeln überschreiben) · `js/pixel.js` (resize, `drawEnv`, `room`/`toScreen`, Labels, Fokus, Clip) · `js/office.js` (`placeBubble` → `toScreen`, Blase in `#scene-labels`) · `js/ui.js` (HUD-Karten, kompakte Karten, `.wide`, Umschalter, Chips) · `js/tutorial.js` (`#scene-box` → `#scene-focus`; bei Ziel in `#hq` vorher auf ZENTRALE schalten) · `js/chat.js` (Badge, Einklappen entfällt in ZENTRALE) · `js/state.js` (`settings.view: 'office'`).
**Risiken:**
1. **Tutorial-Selektoren** (`#hud .btn`, `#goal`, `.card.ai … .btn.green/.cyan`, `#scene-box`) – IDs/Klassen behalten, nur `#scene-box` ersetzen; Ziele in ausgeblendeter Ansicht/Tab vorher sichtbar schalten, sonst springt der Spot ins Leere.
2. **Klick-Koordinaten**: jede Stelle mit `cv.offsetLeft`/`clientWidth / W` muss auf `toScreen`/`OX,OY` umgestellt werden; Besucher außerhalb des Raums per Clip verstecken (Start bei x −18).
3. **Ebenen & Skins**: z-Reihenfolge Szene 0 · Labels 5 · HUD 20 · Seitenleiste 30 · Toasts 50 · Tutorial 90 · Modal 100 · Halluzination 110. Halbtransparente Karten per `color-mix(in srgb, var(--panel) 90%, transparent)` mit deckendem Fallback; Umgebungsfarben sind skin-unabhängig, Kontrast der Labels/Chips in allen 5 Skins prüfen.

### Umsetzungsstand v0.6 (Sonnet)
- **Ladereihenfolge unverändert** (data*, sprites*, format, state, economy, market, research, league, halluc, chat, ipo, challenges, skins, singularity, office, audio, pixel, ui, tutorial, main). Save-VERSION bleibt 7; neu nur `settings.view` (`'office'|'hq'`, `normalize` fällt auf `'office'` zurück).
- **Layout:** `#scene-box` (fixed, inset 0) enthält Canvas `IW·s × IH·s`; `#scene-labels` (Labels, Pops, Blasen, KLICK!), `#scene-focus` (Tutorial-Ziel), `#hud-cards` (`#card-money`, `#card-goal` mit `#hud`/`#goal`/`#league-line`, `#mini-btns`, `#event-bar`), `#hq` (`#report`, `#chat`, `#overview`, `#hq-league`), `#right` (`#tabs` 5×2, `#panels`), `#bottom-bar` (`#view-switch`, `#ticker`). Topbar, `#layout`, `#left`, `#mid` und `#investors`/`#level-name` entfallen.
- **Szene:** `P.resize` rechnet `s`, `IW/IH`, `OX/OY` wie spezifiziert (Seitenleistenbreite per `sideW(vw)` = CSS `--side-w`, ohne `.wide`, damit die Szene beim Tabwechsel nicht springt). Render: Umgebung (`buildEnv`, Cache je `Stufe@IW×IH@OX,OY`) → `save`/Clip 192×112 → Raum wie bisher → `restore`. Klicks/Pops/Blasen/Labels über `P.toScreen`; Klicks außerhalb des Raums ohne Wirkung. `KI.office.focusRect()` füttert `#scene-focus`.
- **Ansicht:** `KI.ui.view()/setView(v)`, `body.view-hq`; Chat-Zeile setzt Punkt auf „ZENTRALE“ (`KI.ui.chatNote`); Chat in der Zentrale immer offen. Tutorial-Items können `view: 'office'|'hq'` tragen (Umschalten vor dem Spotlight).
- **Tablet 800–1199:** `--side-w` 320, Geld + Ziel in einer Karte. **Handy < 800:** Szenenband 42vh, `display: contents` für HUD-Container, Seitenleiste als Block, Tabs sticky, feste 44-px-Leiste.

### v0.6 – Nachjustiert im Browsertest (Chef)
- Szene Desktop (≥1200 px): Raum nur ~85 % der freien Fläche (s=5 bei 1600×900, s=6 bei 1920×1080), damit die Umgebung rundum sichtbar ist. Tablet: volle Größe. Handy: bis 5 % Anschnitt, damit s=2.
- `#hq` (ZENTRALE) beginnt unter den HUD-Karten (`--hud-h` per ResizeObserver in main.js).
- Balkentexte mit 1-px-Kontur, KI-Karten-Balken 20 px hoch; KI-Namen in der Seitenleiste mit Auslassung statt Wortbruch.
- Challenge `rivals_x2`: Rivalen-Start 0.8 × bestLeague, Ziel `league_hold` Platz 1 für 1500 s (Opus-Sim: ~25 min, vor und nach SG schaffbar).

## v0.7 – Spielgefühl & Grafik (Spezifikation)

Review (Screenshots 1600×900 + Handy): Layout trägt, aber **Aktionen fühlen sich folgenlos an**. Kauf = nur Ton, Meilenstein = stummer Stern im Label, Stufenaufstieg = ein Toast. `#money` springt alle 0,2 s. Raum: unteres Drittel leerer Boden, Dyson/Rechenzentrum fast schwarz, bei 12 KIs nur noch „X90“-Labels, Himmels-Sonne steht hinter der Ziel-Karte. Seitenleiste: Gold-Knöpfe sehen bezahlbar und unbezahlbar fast gleich aus; 8× „NEU!“ überdeckt die Tab-Icons; Handy: feste Leiste verdeckt den Kaufknopf. Keine neuen Systeme, kein Balancing, keine Libraries. **Alle Effekte respektieren `prefers-reduced-motion` + neue Option `settings.fx` ('voll'|'ruhig')** (ruhig = kein Wackeln/Blitz, Partikel ÷3).

**0. Performance-Bug (S, zuerst):** `main.js frame()` erzeugt **jeden Frame** einen neuen `ResizeObserver` → einmal in `start()` anlegen. Partikel-Gesamtbudget Szene: 120, jede Liste mit hartem Cap.

**1. Geldzähler & Kauf-Feedback (M).** *Warum:* Kontostand ist die Hauptbühne, wirkt aber starr. *Umsetzung:* `ui.js` – `U.frame` führt `shown` nach: `shown += (s.money − shown)·min(1, dt·8)`; bei Ausgabe (Ziel < shown) sofort setzen + `#money.spend` (0,25 s rot, `steps(2)`) und unter dem Betrag `.money-delta` „−1,2 Mio.“ (VT323 20, steigt 20 px, 0,8 s). Einnahme > 5 % des Stands: `.money.bump` (scale 1.08, 0,15 s). Kauf: `KI.on('buy')` → `.card.ai.bought` (Rahmen weiß→gold, 0,3 s `steps(3)`); `pixel.js` neues `P.burst(x,y,n,cols)` (Pixel-Funken 1×1, vy −40…−70, Schwerkraft 140, Leben 0,6 s) – 6 Funken am Rack; neues Rack/Cluster-Stufe „fällt“ 8 px mit 1 Abpraller (`dropT[id]` 0,3 s in `drawCluster`).

**2. Meilenstein-Moment (S).** *Warum:* ×25/×50/×100 (Tempo ×2) sind die stärksten Momente – heute unsichtbar. *Umsetzung:* `economy.js buyAi`: Zähler vor/nach mit `MILE_SPEED`/`MILE_PROFIT` vergleichen → `KI.emit('milestone', {id, at, kind})` (nur Event, keine Werte). Reaktion: Toast gold „Plapperbot ×25: Tempo ×2!“, `A.milestone()`, Szene: goldener Quadratring wächst 0→16 px um den Cluster (0,5 s, 1-px-Linie) + `P.burst` 14 Funken gold; `.rk-label.star` (scale 1.4→1, 0,3 s).

**3. Stufenaufstieg als Feier (M).** *Warum:* Wichtigster Fortschritt, aktuell ein Toast unter vielen (Screenshot 2). *Umsetzung:* neues `#celebrate` (fixed über freier Fläche, z 60, `pointer-events:none`): Banner „STUFE 2 · STARTUP-LOFT“ (PS2P 22, gold, fährt in 0,3 s von oben ein) + Zeile „Neu: Tippfix-Pro · CEO-Slot · Börse“ (aus `unlocksOf`), steht 2,5 s. Szene: weißer Blitz 0,15 s (`.lv-flash`, Opacity 0,6), **Umbau-Wipe**: altes `bg`/`env` behalten, neues Bild in 8-px-Spalten von links aufdecken (0,6 s), Konfetti 80 Rechtecke 2×1 in LED-Farben über den ganzen Canvas, Bildschirm-Wackeln ±1 interner Pixel 0,3 s (`ctx.translate`). `A.fanfare()` statt `A.level`. Tutorial-Blase bleibt sichtbar (Banner blockiert keine Klicks), Toast „Neue Stufe“ entfällt.

**4. Szene heller, Boden gefüllt (S–M).** *Warum:* Unteres Drittel leer (Screenshot 1–3), Stufe 4–7 fast schwarz. *Umsetzung:* `pixel.js buildBg` (gecacht): `THEME` Boden aufhellen (datacenter `f1/f2` #3a4468/#343d5e, dyson #4a3a66/#423460, orbit +10 %); je Raum 3 Deckenlampen (4×2 px, gelb) mit Lichtkegel als 1-px-Dither (`rgba(255,240,200,.08)`) bis zum Boden; Teppich/Gitterplatte (Zone y 62–92, 1 Ton heller) unter den Rack-Reihen, Laufweg y 94–104 mit gestrichelter Linie; Schatten 2 px unter jedem Cluster. Dyson-Innenraum: gelbes 24×24-Quadrat → Fenster mit Rahmen. Himmels-Sonne/Erde in `buildEnv` nach `ox + W − 28` (rechts, nicht mehr hinter `#card-goal`).

**5. Rack-Labels bei vielen KIs (S).** *Warum:* Stufe 7 zeigt nur „X91 X90 X90…“, Labels kleben in den Racks. *Umsetzung:* `updateLabels`: hintere Reihe Label **über**, vordere Reihe **unter** dem Cluster (y + 6); ab 9 Sorten Kurzform „🟩 ×90“ = 10-px-Icon-Kachel (Sprite-Canvas) + Zahl; Sterne als 3 Gold-Pixel oben am Rack statt im Text. Hover über Rack (`P.rackAt(x,y)`, neu, unabhängig von `clickable`) zeigt volles Label „Plapperbot 0.3 ×91 ★★★“ und rahmt den Cluster 1 px weiß.

**6. Leben im Büro (M).** *Warum:* Nur TOKI + CEOs laufen; Garage wirkt verlassen. *Umsetzung:* `pixel.js` prozedurale Mitarbeiter (8×14, aus Rechtecken, Hemdfarbe je Index, gecacht `P.staff(i)`), Anzahl nach Stufe `[1,2,3,4,5,5,6,6]`. Verhalten: laufen zu einem Rack, bleiben 2–4 s davor stehen (Tipp-Animation: 2 Frames), Gedankenblase als 5×5-Glyphe im Canvas („$“, „!“, „…“, „?“) alle 8–15 s. Rack-Lüfter: 1-px-Streifen rotiert bei `running`. Nicht klickbar, kein Treffer in `office.findHit`; **Besucher wird immer zuletzt gezeichnet** (bleibt klickbar/sichtbar).

**7. Umgebung animiert + Tageslicht (M).** *Warum:* Umgebung schön, aber statisch. *Umsetzung:* `buildEnv` liefert zusätzlich `movers[]` (max. 6, in `drawEnvAnim`, ≤ 30 Rechtecke/Frame): Garage/Büro/Loft Autos (10×4, 2 Farben, Scheinwerfer gelb, 12–20 px/s auf `hz + 8`), Büro/Campus Vögel (3-px-„v“, 2 Frames), Campus Flugzeug mit Blinklicht, Rechenzentrum Dampf aus Kühltürmen (`cloudImg` klein, steigt 4 px/s, verblasst), Orbit/Mond Satellit (1 px + Blinken, 3 px/s), Mond/Dyson Sternschnuppe alle 6–12 s (5-px-Spur, 0,4 s). **Tag-Nacht nur Stufe 0–3:** Zyklus 300 s, Overlay **nur über `env`** (vor dem Raum): Tag 0 · Abend `rgba(255,120,60,.12)` · Nacht `rgba(8,10,40,.45)` + Fensterlichter der Skyline als Anim-Rechtecke; Raum bleibt hell (Lampen an).

**8. Übersicht: „Was kann ich kaufen?“ (S).** *Warum:* Kauf-Knöpfe alle gold, Fortschritt zur Leistbarkeit unsichtbar. *Umsetzung:* `ui.js updateAis/Upgrades/Ceos` setzen `--p` (= money/cost, 0–1) am Knopf; `.btn.off` zeigt Füllstand als harten Hintergrund-Balken (`linear-gradient(90deg, var(--gold-d) calc(var(--p)*100%), var(--deep) 0)`), bezahlbar: Gold + Glanzstreifen alle 3 s (`steps(6)`). „NEU!“ an Tabs → 8×8-Goldpunkt oben rechts. Toasts: max. 3 sichtbar, gleiche Texte zusammenfassen („×3“), 3,2 s. Handy: `#right { padding-bottom: 60px }`.

**9. Sound-Feinschliff (S).** `audio.js`: `A.milestone` (4-Ton-Arpeggio + Oktave, 0,5 s), `A.fanfare` (C-E-G-C′ Rechteck + Dreieck-Bass, 1,2 s), `A.whoosh` (Rauschen per kurzem `AudioBuffer`, Bandpass 400→2000 Hz, 0,4 s, für Wipe). Münz-Combo: Rack-Klicks innerhalb 0,6 s erhöhen die Tonhöhe je +1 Halbton bis +7. Kaufton nach Menge (×1/×10/×100/Max: +0/+3/+5/+7 Halbtöne). Überhitzung: leiser Doppel-Piep (Vol 0,04) alle 1,5 s, endet bei Kühlen/Ausfall. Alle Lautstärken ≤ 0,09.

**Reihenfolge:** 0 → 1 → 2 → 3 → 8 → 4 → 5 → 9 → 7 → 6. **Risiken:** (a) Overlays/Banner dürfen Spotlight (`#tut-root` z 90) und Szenen-Klicks nicht abfangen → überall `pointer-events:none`. (b) Wipe/Shake nur über Transformation beim Zeichnen; `toScreen`/`pos()` dürfen das Wackeln nicht einrechnen (sonst Fehlklicks bei Überhitzung). (c) Farben in `buildBg/buildEnv` sind skin-unabhängig; neue CSS-Effekte nur mit Skin-Variablen (`--gold`, `--gold-d`) – in allen 5 Skins prüfen.

### Umsetzungsstand v0.7 (Sonnet)
- **Punkt 0:** `ResizeObserver` in `main.js` wird nur einmal in `start()` angelegt (geprüft). Neue Option `settings.fx` (`'voll'|'ruhig'`, Save-VERSION bleibt 7, `normalize` fällt auf `'voll'`); `KI.calm()` = ruhig oder `prefers-reduced-motion`; `body.fx-calm` + Media-Query schalten CSS-Effekte ab; Button „Effekte: VOLL/RUHIG“ in den Optionen.
- **1 Geldzähler/Kauf:** `ui.js moneyFrame(dt)` (Nachführen `dt·8`, Ausgabe sofort + `.money.spend` + `.money-delta` „−Betrag“, Einnahme > 5 % → `.bump`); `#money` wird nur noch dort geschrieben. `buy` → `.card.ai.bought`, 6 Funken (`P.burst`), neuer Cluster/Stufe fällt 8 px (`dropT`).
- **2 Meilenstein:** `economy.buyAi` emittiert `milestone {id, at, kind}` (nur Event). Reaktion: gold Toast, `A.milestone`, wachsender Quadratring (`rings[4]`), 14 Funken, `.rk-label.star`.
- **3 Stufenaufstieg:** `#celebrate` (Banner + „Neu: …“ aus `unlocksOf`, 3,3 s inkl. Ausblenden) und `#lv-flash`, beide `pointer-events:none`; `P.levelup`: Wipe in 8-px-Spalten über altes `bg`/`env`, 80 Konfetti, Wackeln ±1 px nur per `ctx`-Offset beim Zeichnen (Klick-/Label-Koordinaten unverändert), `A.fanfare` + `A.whoosh`; Toast „Neue Stufe“ entfällt.
- **8 Übersicht:** `--p` an Kauf-Knöpfen (KI/Autopilot/Upgrade/CEO/Firma) → Füllstand-Balken bei `.off`, Glanzstreifen bei bezahlbar; „NEU!“ = 8×8-Punkt; Toasts max. 3, Dubletten „×3“, 3,2 s; Handy `#right{padding-bottom:60px}`.
- **4 Szene:** hellere Böden/Wände (Rechenzentrum, Orbit, Dyson), 3 Deckenlampen mit Dither-Lichtkegel, Teppich/Gitterplatte, Laufweg-Strich, Schatten unter Clustern, Dyson-Fenster, Sonne/Erde rechts (`ox + W − 28`).
- **5 Labels:** hintere Reihe oben, vordere unten (`.below`), ab 9 Sorten Kompaktform (16-px-Icon + „×n“), Sterne als 2×2-Goldpixel am Rack, Hover (`P.rackAt`, unabhängig von `clickable`) = volles Label + weißer Rahmen.
- **9 Sound:** siehe `audio.js` (Combo bis +7 Halbtöne, Kaufton nach Menge, Überhitzungs-Doppelpiep via `A.frame`, alle Lautstärken ≤ 0,09, respektiert Ton-Schalter).
- **7 Umgebung:** `movers` (max. 6; Autos, Vögel, Flugzeug, Dampf, Satellit, Sternschnuppe) + Tag/Nacht (Stufe 0–3, 300 s, ein Overlay nur über `env`, Fensterlichter nachts).
- **6 Leben:** prozedurale Mitarbeiter `P.staff(i, frame)` (8×14, Anzahl `[1,2,3,4,5,5,6,6]`), laufen zu Racks, tippen 2–4 s, Gedankenblasen `$ ! … ?`; Rack-Lüfterstreifen bei `running`; Besucher wird zuletzt gezeichnet; nicht klickbar.
- **Performance:** `rackPositions()` gecacht (nur bei geänderten Stückzahlen), `P.size` gecacht, Zeichenreihenfolge ohne Allokation (`order` wiederverwendet), Label-Neuaufbau nur bei neuem `rp`/Resize.

## v0.8 – Spielablauf (Spezifikation)

**Methode:** `sim6.js` (Scratchpad; echte Engine + `tutorial.js` per vm) spielt einen **realistischen Neuling**: klickt (0,3–1,2 s Reaktion), kauft Autopilot/Stufe/CEO/Upgrade sofort, KIs 60 % nach Amortisation / 40 % „neueste Sorte“, spart erst ab 50 % des Ziels, Labor 10 %, Börsengang nach 90 s, erwischt 60–70 % der Live-Ereignisse. 6 Seeds à 120 min, Mittelteil 3 Seeds à 7 h. „Große Entscheidung“ = neue KI-Sorte, Stufe, CEO, Upgrade, Autopilot, Deko, Labor-Knoten, Meilenstein, Tab, IPO.

### Befund erster Lauf (Median [Spanne])
| Minute | Ereignis | Lücke / Problem |
|---|---|---|
| 0–4 | Klicken, Quasselmaschine 1,4, Autopilot 1,5 / 3,7, Tabs Büro/Firma/CEOs | Ziel „Hinterhof-Büro“ steht 4–6 min bei 0–12 % (Spieler gibt alles aus) |
| 8,6 [5–11] | Stufe 1: Code/Bild, Upgrades, Börse, **Labor** | Labor-Regler steht auf 0 %, 1. Knoten erst Min **27 [25–30]** |
| 10–15 | CEO 1, 1. Upgrade 12,8, erste Halluzination/Überhitzung | – |
| 16–27 | nur KI-Käufe | **3,5–9,2 min ohne Entscheidung** (alle Seeds) |
| 26 [25–31] | Stufe 2, Liga (Platz 5–6) | – |
| 50 [42–57] | Stufe 3 + Börsengang | Lücken 3–6 min |
| 64 / 76 [66–90] | Stufe 4 / Stufe 5 | danach Ziel **„Mond-Basis 0 %“** (1e24, ETA > 10⁵ min) bis Min 120 |
| 79 [68–93] | Exit-Tab + 1. Investor gleichzeitig | Ziel-Leiste nennt Exit nie; Einkommen flach, ab ~Min 90 nur Gewinnwarnungen (Quartal) |
| 80–120 | 1–4 Kleinkäufe/min | Lücken 4–15 min |

**Wann lohnt der 1. Exit?** Verzweigung (Gesamtverdienst Min 180): ohne Exit 2,3–2,9e20 · Exit Min 75 (+1–3) 2,0e20–1,2e21 · **Min 90–105 (+4–7) 1,6e21–7,9e21**. Exit „sobald +1“ (häufigster Neulingsfehler) bringt nach 7 h **14–17** Investoren, Regel „Gewinn ≥ max(3; 50 % der Investoren)“ **31–34** (beste getestete Regel, 5 Exits).

**Mittelteil (7 h, Regel oben):** Stufe 5 in Lauf 2–5 nach 34 / 21 / 11 / 5 min, danach **12–92 min Plateau (54–57 % der Laufzeit)**; Lücken ≥ 8 min nach Exit 1: 163–189 min. Mond-Basis nie erreicht (Laufertrag max. 2e22). Labor: 12 Knoten in 7 h. Herausforderung `no_ceo` mit 6 Investoren **196 min**, mit 15 Investoren **7–11 min** – der Tab sagt das nicht.

### Verbesserungen
**1. Exit in der Ziel-Leiste + „Lohnt sich jetzt“ (M, Sonnet).** *Warum:* 30–55 min „Mond-Basis 0 %“, Exit-Zeitpunkt entscheidet über Faktor 2 bei Investoren. *Umsetzung:* `economy.js` neu `E.exitAdvice()` → `{gain, target: max(3, ceil(0,5 × investors)), worth: gain ≥ target}`. `tutorial.js T.goal`: nach `GOALS` – liegt die nächste Stufe > 15 min entfernt (`(cost − money) / income > 900`) oder fehlt, und `gain ≥ 1` → `exitGoal`: „Exit vorbereiten: +2 von +3 Investoren“ (pct = gain/target), bei `worth` „Exit lohnt sich: +4 Investoren (+40 % Umsatz)“ + Goldpunkt am Exit-Tab + einmaliger Tipp `tip_exit_ready`. Vor dem 1. Investor ab Stufe 4: „Erster Investor: 34 %“. `TAB_RULES.exit` zusätzlich `s.level >= 4`. Ziel-Balken zeigt bei Stufen-Zielen „≈ 2 min“ (ETA) statt nur %.

**2. Erklärtexte Exit/Plateau (S, Haiku).** In `tutorial.js` TIPS / Exit-Karte (`ui.js`): `tip_exit_ready` „Psst! Ein Exit bringt jetzt +{n} Investoren – +{p} % Umsatz für immer. Die Garage wartet, diesmal mit Rückenwind.“ · Exit-Karte drei Zeilen „Du verlierst: Geld, KIs, Upgrades, CEOs, Stufe.“ / „Du behältst: Investoren, Forschung, Deko, Erfolge.“ / „Lohnt sich ab +3 Investoren bzw. +50 %.“ · neuer Tipp `tip_plateau` nach 2 Gewinnwarnungen in Folge: „Zwei Gewinnwarnungen. Wenn nichts mehr wächst, ist ein Exit der schnellere Weg nach oben.“

**3. Labor-Start (S, Haiku Daten + Sonnet Code).** `data-v2.js` Forschung Stufe 1 `cost` 5 → **1**, Stufe 2 200 → **50**. `tutorial.js onTab('research')` beim ersten Öffnen: `researchShare` 0 → 0,1 und `s.fp += 5` (einmalig), Tipp-Text „Ich hab dir 5 FP zugesteckt und den Regler auf 10 % gestellt.“ *Messung (mit 4.):* 1. Knoten Min 27 → **9,6 [6–12]**.

**4. Lücke vor Stufe 2 schließen (S, Haiku).** `data.js` `u_chat_profit_1` 3e6 → **6e5**, `u_code_profit_1` 4e7 → **5e6**. *Messung 3+4 (6 Seeds):* Lücken > 3 min bis Min 70: 115 → 66–92 min; größte Lücke Min 10–35: 3,5–9,2 → 3,1–5,1 min; Stufe 2 26 → 19, Stufe 5 76 → 59, 1. Investor 79 → **60 min**.

**5. Leerlauf-Forschung (S, Sonnet).** *Warum:* im Plateau gibt es nichts zu kaufen, der Regler bleibt bei 10 %. *Umsetzung:* `research.js`: 180 s ohne große Entscheidung (Events `upgrade`, `levelup`, `ceohired`, `auto`, `research`, neue KI-Sorte) → `R.share()` liefert max(Regler, 0,5); Chip „Leerlauf: Labor rechnet mit 50 %“; nächster Kauf beendet es; Option zum Abschalten. *Messung (7 h):* Labor 12 → 16 Knoten, Investoren 33–34 → 37–54. Perfekter Spieler unverändert (`sim5` macht das schon).

**6. Herausforderungen mit Empfehlung (S, Haiku Feld + Sonnet Anzeige).** `data-v3.js` je Herausforderung `recInv`: no_ceo 15 (gemessen, s. o.), no_auto 50, halluc_x3 200, cost_x2 500, max_tier3 900, rivals_x2 1.500 (Investorenstand, mit dem `sim5` sie in < 10 min schafft). `challenges.js`/`ui.js`: Karten danach sortieren, darunter „empfohlen ab 15 Investoren“, unterhalb rot statt gold. *Messung:* no_ceo 196 → 7–11 min, +1 dauerhafte Belohnung im Mittelteil.

**7. Mond-Basis vorziehen (S, Haiku; Opus misst nach).** `data-v3.js` Stufe 6 `cost` 1e24 → **3e21**. *Warum:* einziges neues Großziel im Plateau. *Messung Neuling 7 h (mit 3–6):* Stufe 6 nie → nach **4,5–5 h**, Exits 5 → 10, Investoren 33–34 → 232–240. 1e22 wirkt in 7 h nicht, 1e20 kippt (über 1.000 Investoren). *Perfekter Spieler (`sim5`, 2 Seeds):* Stufe 6 ab Lauf 2 statt 4, 1. Singularität 9,0 → 8,0 h.

**Geprüft, nicht empfohlen:** Kurzaufträge („kaufe k × KI in 3 min“, 30–45 s Einkommen): ~45 % erfüllt, Investoren unverändert, Leerlauf nur −5–10 %. Offline-Bericht (Token-Kurier) existiert bereits.

**Reihenfolge:** 3 → 4 → 1 → 2 → 5 → 6 → 7 (7 erst nach Opus-Nachmessung `sim5` SG2+).
**Risiken:** (a) Exit-Ziel erst nach allen `GOALS`, nie während Tutorial-Schritten. (b) Leerlauf-Forschung halbiert sichtbar das Einkommen – der Chip muss das erklären. (c) 3 und 7 beschleunigen auch Profis (Singularität ~1 h früher) – SG-Wiedereinstieg vor Release nachmessen.

### Umsetzungsstand v0.8
Umgesetzt: Punkte **3, 4, 1, 2, 5, 6** (in dieser Reihenfolge). **Punkt 7 (Mond-Basis 3e21) bewusst NICHT umgesetzt** – wartet auf Nachmessung; Stufe-6-Kosten in `data-v3.js` unverändert (1e24).
- **3 Labor-Start:** `data-v2.js` Forschung Stufe 1 `cost` 1, Stufe 2 `cost` 50 (je 4 Zweige). Geschenk beim ersten Öffnen des Labor-Tabs (`tutorial.js onTab` → `labGift()`): +5 FP, Regler 10 % (nur wenn Regler 0), Tipp `tip_lab_gift`. **Nur einmal pro Spielstand:** Flag `s.labGift` (`state.js`); alte Spielstände ohne Flag gelten als abgeholt, wenn FP > 0, Regler > 0, Knoten erforscht oder Labor-Tab schon „gesehen“ (inkl. migrierte vor-v0.5-Stände); Exit/Singularität setzen das Flag nicht zurück.
- **4 Lücke vor Stufe 2:** `u_chat_profit_1` 6e5, `u_code_profit_1` 5e6 (`data.js`).
- **1 Exit-Ziel:** `E.exitAdvice()` (`economy.js`) → `{gain, target = max(3, ceil(0,5 × Investoren)), worth}`. `T.goal` (`tutorial.js`): erst nach allen `GOALS` **und** abgeschlossener/übersprungener Einführung; liegt die nächste Stufe > 900 s Einkommen entfernt oder fehlt: „Exit vorbereiten: +a von +b Investoren“ → „Exit lohnt sich: +n Investoren (+p % Umsatz)“ (+ einmaliger Tipp `tip_exit_ready`, Exit-Tab trägt weiterhin das „!“-Badge), vor dem 1. Investor ab Stufe 4 „Erster Investor“ mit %. `TAB_RULES.exit` zusätzlich `level >= 4`. Ziel-Balken zeigt bei Stufen-Zielen ETA („34 % · ≈ 2 min“).
- **2 Erklärtexte:** Exit-Karte (`ui.js`) mit „Du verlierst / Du behältst / Lohnt sich ab …“ + Zeile „Empfehlung“ (lohnt sich jetzt / noch warten); Tipps `tip_exit_ready` (Text mit {n}, {p}) und `tip_plateau` (nach 2 Gewinnwarnungen in Folge, Event `quarter`).
- **5 Leerlauf-Forschung:** `research.js`: 180 s Online-Zeit ohne große Entscheidung (Events `upgrade, levelup, ceohired, auto, research, prestige, challengestart, statereplaced` + neue KI-Sorte) → `R.share()` = max(Regler, 0,5), nur solange noch Knoten offen sind. Chip „Leerlauf: Labor rechnet mit 50 %“ (Klick öffnet Labor, Tooltip erklärt den Einkommensrückgang) + Toast von TOKI bei Aktivierung. Option „Leerlauf-Forschung: AN/AUS“ in Opt (`settings.idleResearch`, `normalize`-Fallback AN). Offline gilt der Regler (`applyOffline` setzt den Leerlauf zurück). Zustand nicht gespeichert.
- **6 Herausforderungen mit Empfehlung:** `recInv` je Herausforderung (15/50/200/500/900/1.500); Karten aufsteigend sortiert, Zeile „empfohlen ab N Investoren“ in der Textspalte (`.ch-rec`, gold; rot `.low`, wenn Investoren < N). Textspalte `flex: 1 1 240px`, Knopf `flex: 0 0 auto`.
- **Offen / nachzumessen:** Punkt 7; Wirkung 3+4+5 auf Profi-Tempo (SG-Wiedereinstieg, `sim5`); `sim6`-Nachmessung der Lücken ist nicht neu gelaufen.
**Nachmessung Punkt 7 (Opus, Overrides 3–7 auf Dateistand 21:27, sim5 2 Seeds QX 15 bis 30 h; sim6 3 Seeds 7 h):** Profi SG1 9,0 → 8,0 h (kommt von 3+4, unabhängig vom Mond-Wert), Wiedereinstieg SG1–5 vorher 1,6 / 9 / 14–21 / 29–32 / 41–42 min, mit 3e21 1 / 9–10 / 13–21 / 28 / 37–40 min, alle Perks 17 → 16 h. Neuling 7 h: 1e24 42–70 Investoren / 6–7 Exits · **3e21 232–238 / 10, Stufe 6 nach 4,5–5 h (3/3 Seeds)** · 1e22 141–208 / 9–10 (5,5–6 h) · 3e22 nur 1/3 Seeds erreicht Stufe 6. → 3e21 bleibt. Offen (schon vor v0.8): SG5-Wiedereinstieg ~40 min; nach Stufe 6 dauern Neulings-Läufe nur 4–10 min.

## v0.9 – Abwechslung (Spezifikation)

Ziel: im Mittelteil alle ~10 min eine echte Entscheidung, Musik, sichtbarer Fortschritt, SG5-Wiedereinstieg ≤ 35 min. **Reihenfolge 4 → 1 → 3 → 2**, Haiku-Texte parallel zu 1. Save-VERSION bleibt 7 (neue Felder per `normalize`). Laden: `data-v5.js` nach `data-v4.js`; `board.js`, `graph.js` nach `tutorial.js`.

### 1. Vorstandssitzung (L; Sonnet Code, Haiku Texte)
**Ablauf** (`js/board.js`, `KI.board`; `B.frame(dt)` aus `U.frame` → pausiert im Hintergrund von selbst):
- Timer `s.board.t` (Online-Sekunden), läuft ab Stufe 1: erste Sitzung nach 360 s, danach `480 + rnd·240` s. Start nur, wenn frei: Einführung fertig/übersprungen, `!T.active()`, `#modal-root` leer, `!H.pending()`, `#celebrate` unsichtbar, `runTime ≥ 60` – sonst alle 5 s neu prüfen.
- Auswahl: `minLevel ≤ level ≤ (maxLevel || 99)`, nicht unter den letzten 6 (`s.board.last`), Gewicht `1/(1+seen[id])`.
- Karte 60 s offen (Zeitbalken); Zeit steht und Karte ist ausgeblendet, solange Modal/Halluzination/Tutorial-Blase offen sind. Ablauf → `timeout` (neutral). Nach Wahl 3 s Ergebniszeile mit echten Zahlen, `U.pushNews(resultText)`, `KI.emit('board', {id, opt, win})`.

**Effekt-Typen** (nur bestehende Hooks; `inc = E.gross()` = Sekunden-Einkommen ohne Buffs/Liga/Labor):

| type | erlaubte Werte | Hook | Wert (Sek.) |
|---|---|---|---|
| cash | secs 15–90 | `E.earn(inc·secs)` | secs |
| cost | secs 10–60, nur mit Plus-Effekt in derselben Option | `s.money −= min(money, inc·secs)` | −secs |
| profit | mult 1,25–2, dur 30–180, (mult−1)·dur ≤ 90; Malus 0,8–0,95 nur in `lose` | `E.active.push({ev:{id:'bd_…', text:'Vorstand: Umsatz ×1,5', kind:'profit', value, duration}, rem})` | (mult−1)·dur |
| speed | mult 1,25–2, dur 20–120, (mult−1)·dur ≤ 60 | wie profit, `kind:'speed'` | (mult−1)·dur |
| fp | secs 120–900 | `s.fp += secs·0,0025·inc^0,15·fx.fpMult` (FP-Rate bei 25 %) | secs/10 |
| rival | target `'top'`/`'random'`, pts −150…+100 (minus = Rivale verliert) | `s.league.jumps[id] += pts` | −pts/3 |
| stock | Aktien-id/`'random'` mult 0,7–1,4; `'OWN'` 0,85–1,15 | `M.applyEvent` / `M.boostOwn` (nur börsennotiert) | 0 |
| chance | p 0,3–0,7, `win[]`/`lose[]` (ohne chance) | Würfel beim Klick | p·win+(1−p)·lose |

Buffs erscheinen automatisch als Event-Chip und enden bei Exit/Offline wie Live-Ereignisse.
**Balancing:** jede Option 20–70 s, Spanne je Sitzung ≤ 25 s, mind. 1 risikofreie Option, `timeout` leer oder cash ≤ 10. ~45 s alle ~10 min ⇒ **≈ 7 % Einkommen**, Ignorieren kostet nur das. Relativ zu `inc` → passt in jeder Phase.
**Save:** `s.board = {t, last:[≤6], seen:{id:n}, n}`, fehlt → `{t:360, last:[], seen:{}, n:0}`. Offene Karte wird nicht gespeichert (nach Laden `t = min(t,120)`), Exit/Singularität `t = max(t,120)`.
**UI:** `#board-card` fixed links unten über `#bottom-bar` (left 16, bottom 56, 360 px), z 45 (über HUD/Seitenleiste, unter Toasts 50/Tutorial 90/Modal 100), auch in ZENTRALE. Kopf „VORSTANDSSITZUNG“ + Balken · Titel PS2P 10 · Text VT323 20 · 2–3 `.btn` volle Breite mit Vorschauzeile aus den Effekten („+4,2 Mrd. sofort“, „Umsatz ×1,5 · 90 s“, „60 %: Umsatz ×2 / sonst Rivale +80“). „–“ minimiert zum Chip „VORSTAND 0:42“ in `#event-bar`. **Handy < 800:** startet als Chip (2× Wackeln), geöffnet als Bottom-Sheet über der 44-px-Leiste (max. 50vh). Nur Skin-Variablen.
**Sound:** `A.board()` Gong (Rechteck 784→523 Hz + Dreieck 196 Hz, 0,5 s, Vol 0,06); Wahl `A.upgrade()`, chance gewonnen `A.milestone()`, verloren `A.error()`.

**Schema `js/data-v5.js`** (Optionswerte als Kommentar):
```js
KI.DATA.boardEvents = [
  { id: 'bd_datensatz', minLevel: 1, title: 'Fund im Praktikantenordner',
    text: 'Ein Ordner namens „final_final_echt“ enthält einen riesigen Datensatz. Woher? Niemand weiß es.',
    options: [
      { label: 'Sofort verkaufen', effects: [{ type: 'cash', secs: 40 }], resultText: 'Ein Datenhändler zahlt bar und stellt keine Fragen.' },
      { label: 'Damit trainieren', effects: [{ type: 'profit', mult: 1.5, dur: 90 }], resultText: 'Die KIs lernen schneller, vor allem Ausreden.' },
      { label: 'Ans Labor geben', effects: [{ type: 'fp', secs: 400 }], resultText: 'Das Labor nennt den Ordner jetzt ehrfürchtig „Quelle“.' }
    ],
    timeout: { effects: [], resultText: 'Der Ordner wurde versehentlich gelöscht. Vermutlich besser so.' } }, // 40 | 45 | 40
  { id: 'bd_benchmark', minLevel: 2, title: 'Anruf vom Benchmark-Verein',
    text: 'Gegen eine kleine „Bearbeitungsgebühr“ dürfe euer Modell die Testfragen vorab sehen.',
    options: [
      { label: 'Ablehnen, öffentlich machen', effects: [{ type: 'rival', target: 'top', pts: -90 }, { type: 'stock', target: 'random', mult: 0.85 }],
        resultText: 'Der Spitzenreiter muss Ergebnisse zurückziehen. Peinlich, nur nicht für uns.' },
      { label: 'Vorab reinschauen', effects: [{ type: 'chance', p: 0.6,
          win: [{ type: 'profit', mult: 2, dur: 90 }], lose: [{ type: 'rival', target: 'top', pts: 80 }, { type: 'profit', mult: 0.9, dur: 60 }] }],
        resultText: 'Niemand merkt etwas. Die Presse feiert eure „überraschende Stärke“.', failText: 'Aufgeflogen. Der Spitzenreiter zeigt Screenshots im Livestream.' }
    ],
    timeout: { effects: [], resultText: 'Die Leitung bricht ab. Vermutlich war es eine Bandansage.' } } // 30 | 41
];
```
**Haiku-Regeln (16 weitere):** minLevel 4×1, 3×2, 3×3, 2×4, 2×5, 1×6, 1×7; `rival` ab minLevel 2, `'OWN'` ab 3 und nur als Zusatz. 10 Events mit 2, 6 mit 3 Optionen; je Option 1–2 Effekte; je Event mind. 2 verschiedene Haupt-Typen; mind. 5 Events mit `chance` (`resultText` = Erfolg, `failText` = Misserfolg). Nur Werte aus der Tabelle, Optionswerte als Kommentar. Texte: title ≤ 40 Zeichen, text ≤ 140, label ≤ 28, result/fail ≤ 100; trocken-satirischer Ticker-Ton, keine echten Firmen/Personen/Produkte, Rivalen nicht beim Namen nennen; ids `bd_*` eindeutig.

### 2. Chiptune-Musik (M, Sonnet)
`audio.js`: `musicBus` (Gain 0,5 → master; Musik ≈ ⅓ der Effekte), Schalter `settings.music` (Standard **false**), Knopf „♫“ in `#mini-btns` + Opt „Musik: AN/AUS“, unabhängig von „Ton“. Start nur per Klick (Autoplay; Klick = `ensure()` + `resume()`).
- **Scheduler:** `setInterval(100 ms)` nur bei Musik an, plant Noten mit Start < `currentTime + 0,3` im 16tel-Raster; je Note 1 Oszillator + Gain mit `stop()` (≤ ~25 Knoten/s). `document.hidden` → Intervall stoppen, Bus 0; sichtbar → Neustart am Taktanfang. 25-%-Puls als PeriodicWave einmal cachen.
- **Aufbau:** Loop 8 Takte (A A′ B A), 4 Akkorde. Bass Dreieck, Achtel Grundton/Quinte (0,06) · Arpeggio Puls 25 %, 16tel Akkordtöne (0,025) · Melodie Rechteck (0,045): Zufallsschritte auf der Skala, starke Zählzeiten = Akkordton, 30 % Pausen, fester Seed je Gruppe, A′ = A mit 2 geänderten Tönen · Hi-Hat Rauschpuffer, Hochpass 6 kHz, Achtel (0,012) · Kick Sinus 120→40 Hz, 0,08 s auf 1 und 3 (0,05).
- **Stufen-Gruppen:** 0–1 C-Dur-Pentatonik, 100 BPM, I–vi–IV–V, ohne Arpeggio · 2–3 G-Mixolydisch, 112 BPM, I–♭VII–IV–I · 4 A-Moll, 124 BPM, i–♭VI–♭III–♭VII · 5–6 D-Dorisch, 84 BPM, i–IV–i–♭VII, Melodie Dreieck, Hi-Hat Viertel · 7 E-Lydisch, 72 BPM, I–II–I–vii, halbe Noten. Wechsel bei `levelup`/`statereplaced` zum nächsten Loop. Ducking auf 40 % (1,5 s) bei Fanfare, Singularität, Gong.
- **Risiken:** iOS erst nach Touch; Hintergrund-Tab stumm (gewollt); Handy-CPU → Knoten-Limit.

### 3. Verlaufs-Graph in der ZENTRALE (S–M, Sonnet)
`#hq-graph` (Box in `#hq-l` zwischen Bericht und Chat): „EINKOMMEN/S“ + Pills „30 MIN | LAUF“, Canvas intern 180×56, ganzzahlig skaliert, `image-rendering: pixelated`.
- **Daten** (`js/graph.js`): alle 10 s `log10(1 + E.income())` in Ring `Float32Array(180)` (30 min). Lauf-Puffer 120 Werte ab 10 s; voll → Paare mitteln, Intervall ×2. Marker: Stufe (cyan Spalte), Vorstand (magenta Pixel); Exit leert den Lauf-Puffer.
- **Zeichnen** nur in ZENTRALE bei neuem Wert/Resize/Skin: Treppenlinie 1 px `--gold`, darunter Dither `--gold-d`, Gitter je Zehnerpotenz `--bd`; Achsen als DOM (`fmt`), Hover „3,4 Mrd./s · vor 12 min“; Offline-Lücke bleibt Lücke.
- **Save:** nur Lauf-Puffer `s.hist = {dt, v:[round(x·100)]}` (≤ 120 Ints); 30-min-Ring nicht („seit Seitenstart“). Risiken: Kontrast in 5 Skins; Handy volle Breite, 80 px.

### 4. SG5+-Wiedereinstieg (S; Haiku Daten, Sonnet 1 Funktion)
`data-v4.js` neu `singularity.keepBySg: [0.5, 0.5, 0.5, 0.6, 0.7]` (Index = bisherige Singularitäten `n`, letzter Wert gilt weiter; `keepInvestors` 0.5 bleibt Fallback). `singularity.js S.keepFrac()` → `keepBySg[min(n, len−1)]`, `n = s.singularities` (in `S.go` vor dem Hochzählen gelesen – passt schon). `warn`-Text mit Platzhalter `{keep}` („… {keep} % bleiben“), die Exit-Karte ersetzt ihn.
**Messung** (`sim5` Profi, 4 Seeds, QX 15, 30 h; Wiedereinstieg in min, Median [Spanne]):

| | SG1 | SG2 | SG3 | SG4 | SG5 | SG6 | SG7 |
|---|---|---|---|---|---|---|---|
| vorher | 1,2 | 10,2 | 13,8 | 29,7 [29–32] | 38,0 [36,5–38,8] | 45,8 [45–47] | 54,2 [52–57] |
| nachher | = | = | = | 28,1 [27–30] | **33,2 [32,8–34,4]** | 38,0 [37–39] | 43,1 [42–44] |

SG1 bleibt 8,0 h, alle Perks 16 h; 12–13 statt 11 Singularitäten in 30 h (SG6 in 2/4 Seeds 1 h früher). Schwächer getestet: nur SG5 0,6/SG6+ 0,7 (SG5 34,9–37,4), 0,05-Stufen (36–38), überall 0,6 (beschleunigt SG2/3). `coreBonus`/`inv_power` sind rechnerisch wirkungslos (Verhältnis vor/nach SG bleibt gleich).

**Globale Risiken:** Karte darf Spotlight, Halluzination und Modals nie verdecken (ausblenden + Zeit anhalten); Vorschauzeile und Wirkung aus derselben Funktion; Handy: Karte nie ungefragt über den Kaufknöpfen.

### Umsetzungsstand v0.9 (Sonnet)
Umgesetzt in der Reihenfolge **4 → 1 → 3 → 2**. Save-`VERSION` bleibt 7 (neue Felder nur per `normalize`-Fallback). Texte/Daten der Vorstandsereignisse: `js/data-v5.js` (Kollege, nicht Teil dieses Stands).
- **4 SG-Wiedereinstieg:** `data-v4.js` `singularity.keepBySg [0.5,0.5,0.5,0.6,0.7]` (Fallback `keepInvestors` 0,5); `S.keepFrac()` liest `keepBySg[min(s.singularities, len−1)]`, ungültige Werte → Fallback → 0,5. `warn`-Text mit `{keep}`; Exit-Karte (Zeile „Setzt zurück“ wird jetzt je Frame aktualisiert) und Bestätigungsdialog ersetzen es.
- **1 Vorstandssitzung (`js/board.js`, `KI.board`):** `B.frame(dt)` aus `U.frame`; Timer `s.board.t` nur ab Stufe 1; Start nur bei freier Lage (Einführung fertig/übersprungen, kein Tutorial-Bubble, kein Modal, keine Halluzination, kein Stufen-Banner, `runTime ≥ 60`), sonst alle 5 s neu geprüft. Karte `#board-card` (fixed, z 45); ausgeblendet **und Zeit angehalten**, solange Modal/Halluzination/Tutorial offen. Effekte werden vor Gebrauch auf die Tabellenwerte geklemmt (`normOne`); Vorschau und Wirkung = dieselbe Funktion `eff(o, doIt)`. Kosten ohne Plus-Effekt und Malus außerhalb `lose` werden ignoriert. Buffs als `E.active`-Einträge `bd_<kind>_<n>` (Event-Chip automatisch). Minimiert → Chip „VORSTAND m:ss“ (`B.chip()` in `ui.js updateTop`), Handy startet als Chip (2× Wackeln `.wig`), Bottom-Sheet ≤ 50vh. Timeout bei minimierter Karte → Toast. Sound `A.board()` (+Ducking), Wahl `upgrade`/`milestone`/`error`. `KI.emit('board', {id, opt, win})`. Fehlt `boardEvents` oder ist es leer/kaputt: kein Start, kein Fehler.
- **3 Verlaufs-Graph (`js/graph.js`, `KI.graph`):** `#hq-graph` in `#hq-l` zwischen Bericht und Chat; Tick aus `E.tick` (alle 10 s `log10(1+Einkommen)`), Ring 180 (nur seit Seitenstart), Lauf-Puffer in `s.hist = {dt, v:[round(x·100)]}` (≤ 120, voll → Paare mitteln, `dt`×2; `-1` = Offline-Lücke, auch beim Wiedereinstieg nach Laden). Zeichnen nur bei „dirty“ (neuer Wert/Modus/Skinwechsel) und nur in der ZENTRALE (`U.update`); Farben aus den Skin-Variablen (`--deep`, `--bd-lo`, `--gold`, `--gold-d`, `--cyan`, `--red`). Marker: Stufe = cyan Spalte, Vorstand = `--red`-Quadrat. Exit/Singularität leeren den Lauf-Puffer.
- **2 Musik (`audio.js`):** `musicBus` (0,5) → `master`; Schalter `settings.music` (Standard AUS), Knopf ♫ `#btn-music` + „Musik: AN/AUS“ in Opt, unabhängig von „Ton“. Scheduler `setInterval(100)` nur bei Musik an, Lookahead 0,3 s, 16tel-Raster, 5 Stufen-Gruppen (Seed-Melodie A A′ B A, Bass/Arpeggio/Hi-Hat/Kick), Wechsel beim nächsten Loop-Anfang (`levelup`/`statereplaced`), Ducking `A.duck()`. Stoppt bei `document.hidden`, Neustart am Taktanfang; startet erst nach Nutzergeste (`unlock`/Klick auf ♫).
- **Neue/geänderte Dateien:** neu `js/board.js`, `js/graph.js`; geändert `index.html` (Knopf, `#hq-graph`, Skripte), `css/style.css` (Block „v0.9“ am Ende), `js/state.js`, `js/audio.js`, `js/ui.js`, `js/main.js`, `js/economy.js`, `js/singularity.js`, `js/data-v4.js`.
- **Ladereihenfolge:** data.js, data-v2, data-v3, data-v4, **data-v5**, sprites, sprites-v3, sprites-v4, format, state, economy, market, research, league, halluc, chat, ipo, challenges, skins, singularity, office, audio, pixel, ui, tutorial, **board, graph**, main.
- **Offen / im Browser prüfen:** Optik der Karte/Chips/Graph in allen 5 Skins, Handy-Bottom-Sheet, Klang der Musik (Lautstärke relativ zu den Effekten), Gong-Ducking.

### v0.9 – Nachjustiert im Browsertest (Chef)
- Vorstandskarte verdeckte in der ZENTRALE Bericht/Chat: dort jetzt nur als Chip, Klick auf den Chip wechselt ins BÜRO und öffnet die Karte (`board.js` `inHq()`).
- Geprüft: Karte in allen Skins lesbar, Wahl wirkt (FP gutgeschrieben), Ergebniszeile, Karte verschwindet bei Modal, Handy-Chip + Bottom-Sheet, Musik an/aus, Graph in der ZENTRALE, keine Konsolenfehler.

## v0.10 – Firmenchronik (Spezifikation)

**Methode:** `sim6` (Neuling, Exit-Regel v0.8, nur `no_ceo`, 6–9 Seeds à 15 h), `sim5` (Profi, QX 15, 24–40 h), Stand v0.9 ohne Vorstand; Kapitel-Messung `chron_sim3.js` (Scratchpad).

### Befund
1. **Kein Langzeitziel.** Ziel-Leiste kennt nur „nächste Stufe“/„Exit“. Nach Stunde 4 je Seed 3–5 Strecken von **60–124 min ohne jede erstmalige Neuheit**, letzte Neuheit bei 13,4–14,1 h. Die Singularität (Neuling ≈ 15–17 h) wird vorher nirgends angekündigt.
2. **Fortschritt über Exits unsichtbar.** Ab Lauf 4 sind Stufe 1–5 nach 0,5–1,8 min erreicht; der Raum zeigt 95–99 % der Laufzeit dieselbe Mond-/Dyson-Szene. Exits, Herausforderungen, Singularitäten hinterlassen keine Spur. Erfolge: 32/56 in den ersten 90 min, danach 15 in 13,5 h – ohne Belohnung, hinter ⚙.
3. **Spätspiel ohne Abschluss.** Profi: alle Perks, Knoten, Deko nach 16 h; danach Singularität alle ~2 h mit nur ×1,25–1,6 Laufertrag je Ära, nichts Neues, kein Ende. Ab 1e30 nur „7,36e31“ (Neuling ab ≈ 10 h).

**Reihenfolge 4 → 1 → 2 → 3.** Save-`VERSION` bleibt 7. Laden: `data-v6.js` nach `data-v5.js`, `chron.js` nach `graph.js` (vor `main.js`).

### 1. Firmenchronik: 12 Kapitel (L; Sonnet `js/chron.js` = `KI.chron`, Haiku `js/data-v6.js`)
- Kapitel nacheinander, je 3 Aufgaben (Typen aus `E.check`); Aufgaben **rasten ein** (bleiben erledigt, auch wenn ein Exit Laufwerte zurücksetzt). `C.check()` 1×/s aus dem `achTimer`-Block in `E.tick`.
- Kapitel fertig → `E.earn(secs × E.gross())`, Pokal ins Regal, Banner per neuer `U.banner(title, sub)` (nutzt `#celebrate`; läuft dort schon ein Banner → warten), `A.milestone()`, `U.pushNews(doneText)`, `KI.emit('chapter')`. Keine Dauer-Multiplikatoren.
- Neue Typen in `E.check`/`E.reqText`: `investors`, `perks` (gekaufte Kern-Perks), `chapters`, `stars`.
- `C.pct(cond)` 0..1: Zähler linear, Geldwerte log10, `singularity` = `S.inv()/minInvestors`, sonst 0/1.

| K | Aufgaben (verbindlich) | secs | Neuling (Median) | Profi |
|---|---|---|---|---|
| 1 | level 1 · ceos 1 · research 1 | 60 | 0,2 h | 0,1 h |
| 2 | level 2 · deco 3 · ai_count agent 10 | 90 | 0,3 | 0,2 |
| 3 | level 3 · ipo 1 · research 5 | 120 | 0,8 | 0,5 |
| 4 | level 5 · league_rank 1 · quarters_beat 5 | 150 | 1,3 | 0,7 |
| 5 | prestige 1 · investors 5 · halluc_fixed 10 | 180 | 1,5 | 1,0 |
| 6 | prestige 2 · challenges 1 · research 10 | 240 | 2,8 | 2,0 |
| 7 | quarters_beat 20 · level 6 · investors 50 | 300 | 4,6 | 3,1 |
| 8 | investors 150 · visitors 50 · prestige 6 | 360 | ≈ 7,5 | 6 |
| 9 | ceos 8 · level 7 · research 20 | 420 | ≈ 9,5–10,5 | 6 |
| 10 | investors 1000 · deco 10 · achievements 45 | 480 | 10,7 | 6 |
| 11 | singularity 1 · perks 4 · challenges 3 | 540 | ≈ 15–17 | 11 |
| 12 | singularity 4 · perks 12 · challenges 6 | 600 | geschätzt 30+ | 16,3 |

*Messung:* längste Strecke ohne neue Aufgabe 1,6–3,4 h (Median 1,9 h, Mond-Phase; dort füllt der Vorstand). Kapitel-Geld: Investoren nach 15 h +7–10 %, Singularität ½–1 h früher – akzeptiert; Profi unverändert.
- **Anzeige:** Ziel-Karte, neue Zeile `#chron-line` unter `#league-line`: „📜 KAP. 4/12 · Abgehoben · 2/3“ + 4-px-Balken; erst nach fertiger/übersprungener Einführung; Klick → ZENTRALE. Dort Box `#hq-chron` oben in `#hq-r`: Titel, intro, 3 Aufgaben (✔ oder `E.reqText` + Mini-Balken), Belohnung, Liste „✔ 1 Garagenfirma · 0:13“ (`playTime`), „Erfolge 47/56 ›“ (öffnet Opt). Token-Kurier: Zeile „Chronik: Kapitel 6 · 2/3“. Tipp `tip_chron` einmalig.
- **Save** `s.chron = {i, got:[3 bool], log:[{i, pt}] ≤ 12, best, stars, leg, fin}`; `normalize`-Fallback `{i:0, got:[], log:[], best:0, stars:0, leg:null, fin:false}`, i auf 0..12 klemmen, `leg` nur mit bekanntem Typ. Alte Spielstände: erste Prüfung als **Kaskade** (bis 12 Kapitel) → kein Banner, Sammel-Toast „Chronik nachgetragen: 7 Kapitel“, Geld ≤ 1.800 s Einkommen. `S.reset` → frisch; Exit/Singularität ändern nichts.

### 2. Pokalregal im Raum (M; Sonnet `pixel.js`, `office.js`)
- Regal 36×16 px an der Wand, gecachte Ebene `shelfImg` (Signatur `chron.i|min(Exits,20)|SG|min(stars,6)`), gezeichnet nach `bg`, vor den Racks. 2 Bretter à 6 Plätze (6-px-Raster); leer = Staubpunkt, Kapitel-Pokal 5×6 aus `TROPHY[shape]` (6 Masken: cup, star, disk, rocket, gem, chip) in `trophy.color` + Glanzpixel. Darunter Strichliste der Exits (5er-Bündel, max. 20, dann „+“). Ab 1. Singularität Rahmen cyan + 1 pulsierender Kernpixel je SG (max. 5). Legenden-Sterne 3×3 gold darüber (max. 6).
- Position je Raum `SHELF = {garage:[66,18], office:[60,12], loft:[156,12], campus:[86,18], datacenter:[100,22], orbit:[20,20], moon:[60,20], dyson:[128,20]}` – Startwerte, im Browser in allen 8 Räumen prüfen (y ≤ 34).
- Hover (`P.shelfAt`) → `.rk-label` „Chronik 7/12 · 9 Exits · 1 Singularität“; Klick → ZENTRALE. `office.hit`: Überhitzung › Besucher › Rack › Regal.

### 3. Finale & Legenden-Sterne (M; Sonnet `chron.js`, `ui.js`, Haiku Texte)
- Kapitel 12 fertig → sobald frei (wie `B.canStart`: kein Modal/Halluzination/Tutorial/Banner, sonst alle 5 s) `U.modal('ABSPANN', …)`: `.credits` (≤ 60vh) mit `chronicleFinale.lines`, Statistik (Spielzeit, Exits, Singularitäten, Gesamtverdienst, Erfolge, Vorstandssitzungen), TOKI-Abschied; Lauftext per `@keyframes` + `steps()`, bei `KI.calm()` statisch; `A.fanfare()` + `A.duck()`. Knopf „Weiter als Legende“ → `fin = true`. `B.canStart` prüft zusätzlich `!KI.chron.busy()`.
- **Legenden-Modus:** danach je eine Aufgabe, abwechselnd `singularity n+1` und `runEarned ≥ 2 × best` (`best` = höchster `runEarned`, in `check()` mitgeführt). Erfüllt → `stars++`, 600 s Einkommen, Toast „Legenden-Stern ★5“. `#chron-line`: „★ LEGENDE 5 · Rekordlauf: 41 %“. Profi ≈ 1 Stern je 2–4 h, rein kosmetisch.

### 4. Zahlennamen bis 1e51 (S; Sonnet `format.js`)
`UNITS` ergänzen: 1e30 Quint., 1e33 Quintd., 1e36 Sext., 1e39 Sextd., 1e42 Sept., 1e45 Septd., 1e48 Okt., 1e51 Oktd.; e-Schreibweise erst ab 1e54. HUD-Breite mit „999,99 Quintd.“ prüfen (gleich lang wie heute „Quadrd.“).

### Schema `js/data-v6.js` (Haiku)
```js
KI.DATA.chronicle = [
  { id: 'ch01', title: 'Garagenfirma', intro: 'Ein Plapperbot, drei Umzugskartons und ein Traum. Zeit, aus der Garage rauszukommen.',
    tasks: [{ type: 'level', value: 1 }, { type: 'ceos', value: 1 }, { type: 'research', value: 1 }],
    reward: { secs: 60 }, trophy: { shape: 'cup', color: '#c8a256' },
    doneText: 'Die Garage ist Geschichte. Der Ölfleck bleibt als Denkmal.' },
  { id: 'ch05', title: 'Der erste Exit', intro: 'Verkaufen, neu anfangen, Investoren behalten. Klingt verrückt, ist aber Methode.',
    tasks: [{ type: 'prestige', value: 1 }, { type: 'investors', value: 5 }, { type: 'halluc_fixed', value: 10 }],
    reward: { secs: 180 }, trophy: { shape: 'rocket', color: '#ff6a4a' },
    doneText: 'Erster Exit gefeiert. Die Garage hat uns trotzdem wieder aufgenommen.' }
]; // 12, Aufgaben/secs exakt wie Tabelle oben
KI.DATA.chronicleFinale = { title: '…', lines: ['…'] /* 8 */, toki: '…', legendIntro: '…' };
KI.DATA.chronicleTips = { chron: '…', cascade: '… {n} …', legendStar: '… {n} …' };
KI.DATA.achievementsV6 = [ … ]; // 4: chapters 1, chapters 6, chapters 12, stars 5
KI.DATA.newsV6 = [ '…' ]; // 8 Schlagzeilen zu Chronik/Legende
```
**Regeln:** title ≤ 24 Zeichen, intro ≤ 120, doneText ≤ 100, finale-Zeilen ≤ 60, toki ≤ 160; ids `ch01`–`ch12`; `shape` aus cup/star/disk/rocket/gem/chip, keine zwei Nachbarn gleich; `color` hell genug auf Holz (`#6a4a2a`). Ton wie TOKI/Ticker, keine echten Firmen, Personen, Produkte oder Werkzitate. `state.js` nimmt `achievementsV6`/`newsV6` in die Merge-Listen auf.

### Aufwand & Risiken
1 L · 2 M · 3 M · 4 S (≈ v0.9). **Tutorial:** Zeile, Banner, Abspann nie während Einführungsschritten; höhere Ziel-Karte → `--hud-h` passt sich an. **Modals:** Abspann wartet auf freie Lage, Kaskade ohne Banner. **Vorstand:** pausiert beim Abspann, startet nicht bei `busy()`. **Skins:** Regal fest (Canvas), DOM nur Skin-Variablen – 5 Skins prüfen. **Handy:** `#chron-line` in kompakter HUD aus, Chronik in ZENTRALE, Regal per Tippen, Abspann scrollbar.

### Umsetzungsstand v0.10 (Sonnet)
- **Umgesetzt:** 1 Firmenchronik · 2 Pokalregal · 3 Abspann + Legenden-Sterne · 4 Zahlennamen bis 1e51 (`Quint.` … `Oktd.`, e-Schreibweise ab 1e54). Save-`VERSION` bleibt 7.
- **`js/chron.js` = `KI.chron`:** `check()` 1×/s aus `E.tick` (vor `checkAchievements`), `pct`, `line`, `shelf`, `shelfText`, `free`, `busy`, `briefLine`; DOM `#chron-line` (Ziel-Karte, erst nach Einführung, auf Handy per CSS aus) und `#hq-chron` (ZENTRALE oben in `#hq-r`). Aufgaben/`secs` sind als Fallback eingebaut (Tabelle oben); `data-v6.js` ersetzt sie nur mit gültigen Werten (Typ bekannt, Wert > 0, secs 1..3600), Titel/Texte fehlen → „Kapitel n“, Trophäe → Fallback-Form/`#c8a256`. `chronicleFinale`/`chronicleTips` optional.
- **State:** `s.chron = {i, got[], log[], best, peak, stars, leg, fin, mig}` (`peak` = höchster `runEarned` des laufenden Laufs, `best` = bester abgeschlossener Lauf, `mig` = Nachtrag steht aus). `normalize` klemmt `i` auf 0..12, `leg` nur `sg|run`. Alter Save ohne `chron` (mit Spielfortschritt) → `mig`: erste Prüfung als Kaskade, kein Banner, Sammel-Toast (`chronicleTips.cascade`), Geld ≤ 1.800 s Einkommen. Kaskade rechnet nach Exits/Singularitäten zurückgesetzte Dinge vorsichtig an (Exit: Stufe ≤ 5, CEOs ≤ 2, KIs; Singularität: Stufe ≤ 7, CEOs ≤ 8, Forschung ≤ 20, Deko ≤ 10, Liga). `data-v6.js`-Erfolge/-Schlagzeilen werden in `state.js` mit den alten zusammengeführt.
- **Neue `E.check`/`E.reqText`-Typen:** `investors` (aktuelle Investoren), `perks`, `chapters`, `stars`. Belohnung = `secs × E.gross()` (ohne Autopilot ersatzweise Summe Profit/Zyklus). Legenden-Aufgabe `run`: `n` = Stand des laufenden Laufs bei Erstellung, Ziel `runEarned ≥ 2 × max(best, n, 1e6)` (kein Sofort-Stern).
- **Banner:** `U.banner(title, sub)` (Warteschlange ≤ 4, nutzt `#celebrate`), erscheint erst, wenn kein Modal, keine Halluzination, kein Tutorial-Spotlight/-Tipp, keine Vorstandskarte (`B.shown()`), keine Stufen-Feier. Abspann (Modal `.credits`, Einlauf per `steps()`, bei `KI.calm()` statisch, scrollbar) zusätzlich erst nach leerer Banner-Schlange und fertiger Einführung; `B.canStart` prüft `!KI.chron.busy()`. `tip_chron` (einmalig) in `tutorial.js`.
- **Regal (`pixel.js`):** 36×16 + 4 px Sterne, Cache `shelfImg` (Signatur Kapitel|Exits≤20|SG≤5|Sterne≤6), `TROPHY` 6 Masken, cyan Rahmen ab SG 1, pulsierende Kernpixel (calm: statisch), Tally mit Gold-Strich je 5. Positionen (alle y = 10, Unterkante 26 < höchste Rack-Oberkante 33, Etiketten bleiben darunter): garage [64,10], office [80,10], loft [155,10], campus [78,10], datacenter [96,10], orbit [20,10], moon [70,10], dyson [132,10] (statt Spec-Startwerten, die mit 4er-Clustern kollidierten). Hover → `.rk-label.shelf-label`, Klick/Tippen → ZENTRALE (`office.hit` Priorität zuletzt).
- **Tests (Scratchpad `test10.js`, 113 Prüfungen, echte `data-v6.js`):** Kapitel-Abschluss/Latch/Belohnung, Banner-Sperren, Abspann-Sperre, Legende, Migration, Normalize-Müll, Daten-Fallbacks, Regal in 8 Räumen, Exit/SG lassen Chronik unberührt, Format 1e30–1e51.

### v0.10 – Nachjustiert im Browsertest (Chef)
- Scrollleisten im Spielstil (gold auf dunkel) statt weißer System-Leiste, v. a. im Abspann.
- Abspann-Zeile „Die Singularität kam dreimal“ → „kam, sah und blieb“ (stimmte für die meisten Spieler nicht).
- Geprüft: Kapitel 1 → Banner, Geld, Pokal im Regal; Regal in Raum 0/4/7; Abspann (Desktop + Handy, Animation per finish() geprüft, da Pane verborgen), Legenden-Modus, ZENTRALE-Chronik, Zahlen 1e30–1e50, Handy blendet Kapitelzeile aus, keine Konsolenfehler.

## v0.11 – Büro-Neugestaltung (Spezifikation)

Feedback: „Maschinen so eng beieinander … übersichtlicher … geiler“. Befund (1600×900, Stufe 4, 7 Sorten à 30): 4er-Cluster überlappen sich und ihre Labels, Münzen/Personal/Labels klumpen in der Mitte, Wand 52 % der Höhe leer. **Kern:** jede KI-Sorte bekommt eine feste **Station** auf einem markierten Bauplatz (4×3-Raster, Gänge dazwischen), Name steht als Pixel-Plakette fest am Sockel → Labels können nicht mehr kollidieren. Keine neuen Spielsysteme, Save unverändert.

### 1. Raum 256×144 statt 192×112
- `W=256, H=144, WALL=36` (16:9; mehr Boden, weniger Wand). Desktop: Faktor 0,85 entfällt, `s = floor(min((FW−48)/W, FH/H))`, Raum **oben bündig** (`oy = top/s + min(8, (FH/s−H)/2)`), damit unten Platz für die Vorstandskarte bleibt. 1600×900 → s 4 (1024×576, heute 960×560), 1920×1080 → s 5 (1280×720), 1366/1280 → s 3.
- **Kamera nur bei Bedarf:** ist `W·s > FW` (Handy, Tablet < 1024), dann `s = 2`, `OX ∈ [FW/s−W, 0]`, Start links (Station 0 sichtbar). Waagerecht ziehen verschiebt (`touch-action: pan-y` auf `#scene`), Klick dann auf `pointerup` bei < 6 px Weg. `updateFocus` schwenkt automatisch (0,3 s), wenn das Fokus-Ziel (Überhitzung, Besucher, Tutorial) außerhalb liegt. Am Rand blinkt ein Pixel-Pfeil ◀/▶. Handy-Band: `height: clamp(320px, 50vh, 380px)` (CSS und `P.resize` gleich), zu wenig Höhe → oben Wand anschneiden, nie den Boden.

### 2. Raster (Raum-Koordinaten)
```
x 0  10        62 72      124 134     186 196     248 256
y0 ┌◢──────────────────────────────────────────────────◣┐ Rückwand 0–35: Fenster/Props,
   │ ▯Tür   Lampe▼     [REGAL 110–145, y0–19]  Lampe▼     │ 4 Lampen über den Spalten,
36 ╞═══ Sockel 36–38 · Verteilerkästen in den Lücken ════╡ Regal fest für alle Räume
39 │ ░ Hinterer Gang (Fuß 45): Deko-Plätze, Chefs, Besucher ░│
46 │ [S0]      [S1]      [S2]      [S3]       Reihe 1, Fuß 68
75 │ ══ Gang A (Fuß 79) · Kabelkanal ════════════════════ │
80 │ [S4]      [S5]      [S6]      [S7]       Reihe 2, Fuß 102
109│ ══ Gang B (Fuß 113) ════════════════════════════════ │
114│ [S8]      [S9]      [S10]     [S11]      Reihe 3, Fuß 136
143└──────────────────────────────────────────────────────┘
```
`COL_X = [10,72,134,196]`, `ROW_F = [68,102,136]`, Station 52 breit, Lücken 10 px (Personal-Stellplätze). **Platz = Index in `KI.DATA.ais`** (fest, Spieler lernt „Plapperbot oben links“; teure Sorten vorn = groß im Bild). Alle 12 Bauplätze sind im Boden markiert (gestrichelt, gecacht): freigeschaltet/0 Stück → Geister-Icon 25 %, gesperrt → Schloss 5×6. So sieht man den Ausbau kommen.

### 3. Station (52×31, Ursprung x, Fuß F)
```
F-24 ┌Monitor 18×18┐ ▂▂ Kühlkrone F-23 (ab ×100, Lüfter 2 Frames)
     │ KI-Icon 16² │ ▥▥ ▥▥ ▥▥  Racks 10×20 bei x+20/+31/+42 (1/2/3 ab 1/10/25)
F-6  ├ Pult „×30“ ─┤          Zähler 3×5-Ziffern gold (≥1000: „12K“)
F    ╞════ PLAKETTE „PLAPPERBOT“ 52×7 ════╡  unterste Zeile = Zyklusbalken (grün)
```
- **Racks je Ära prozedural** (10×20, gecacht `rackImg[era]`): Garage beige PC-Türme · Büro grau · Loft schwarz/orange · Campus weiß/blau · Rechenzentrum schwarz, dichte Cyan-LEDs · Orbit weiß mit Goldfolie · Mond staubgrau/orange · Dyson violett mit pulsierendem Kernfenster. Pult/Monitorrahmen ebenso (Holzkiste → Stahlkonsole → Holo-Sockel). **Aufstieg je Stufe ist an jeder Station sichtbar.**
- Plakette: Pixel-Font 3×5 (A–Z, ÄÖÜ, 0–9, ×.-K), Tag aus Map `TAG` (Fallback erstes Wort, ≤ 12 Zeichen): PLAPPERBOT, QUASSEL 4.1, TIPPFIX 2.0, PINSEL 7, HEERSCHAR, STUDIEN X9, ÜBERMIND, ALLWISSEND, QUANTEN 1.0, SCHWARM 3.2, MATRJOSCHKA, STERNEN 9.0. Statisches Bild je Station gecacht (neu bei n/Stufe/Ära).
- Zustände: klickbar → Plakettenrand gold blinkend + ▼ über Monitor · Autopilot → grüne 2×2-LED links · Stillstand → Plakette rot, Racks abgedunkelt · Überhitzung → rote Glut, Rauch, Warnschild, roter Bodenschein (wie `drawHot`, neue Koordinaten) · Meilensteine → Goldpixel auf Monitorkante, Ring um Stationsmitte, Plakette blitzt gold.

### 4. Licht & Effekte (Budget: ≤ ~250 Zeichenbefehle/Frame)
- `buildBg` (gecacht je Raum×Größe): Rückwand mit Seitenwand-Schrägen (8 px, Tiefe), Boden in 3 Helligkeitsbändern (hinten dunkler) + auf (128,−60) zulaufende Fugen, Vignette als Dither, Kabelkanäle in den Gängen + Steigleitungen in den Lücken zu Verteilerkästen am Sockel, 4 Lampenkegel (Rechenzentrum+: kalter Cyan-Lichtstreifen statt Kegeln, Kaltgang-Tönung). Bodenmaterial je Ära (Beton mit Ölfleck, Parkett, Teppichinseln, helle Fliesen, Doppelboden gelocht, Nietplatten, Gitterrost, violettes Leuchtgitter).
- Dynamisch: LEDs/Lüfter wie heute, Monitor-Halo (1 px, Alpha pulsiert bei Lauf), Monitor blitzt bei Zyklusende, **Datenpakete** (Pool 32, 1-px-Punkte, 80 px/s) laufen Station → Kanal → Verteilerkasten (LED blinkt).
- **Münzen:** bei Zyklusende 1 Münze aus dem Monitor (pro Station max. 1 je 1,5 s, global ≤ 16), kurzer Bogen, dann Flug in Canvas-Koordinaten zu `#card-money` (verschwindet darunter, `#money` bekommt `.bump`). ZENTRALE/ruhig: nur kurzer Bogen. Klick auf leeren Boden: Münzen wie heute.

### 5. Figuren & Wege
- Zeichnen nach y sortiert **inkl. Stationen** (`sy = F`): Figur in Gang A steht vor Reihe 1, hinter Reihe 2. Besucher weiterhin zuletzt.
- Personal: arbeitet **in den Lücken** neben dem Monitor (x = Stationsx − 9, Fuß F), läuft L-förmig über Gänge. Maskottchen/CEOs: Spuren `[45, 79, 113]` nach Index. Besucher: hinterer Gang (`LANE_Y = 45`), kommt durch die Seitentür links, Ziel x 60–210.
- Deko: 10 feste Plätze am hinteren Gang, `x = 22 + i·22`, Fuß 45 (vor der Wand, unter dem Regal; 24-px-Deko endet bei y 21 ≥ Regal-Unterkante 20).

### 6. Änderungen je Datei
- **pixel.js:** Konstanten oben; `buildBg` neu (Props je Raum ×4/3 umgerechnet, nur y ≤ 35, Regalbereich x 106–150/y 0–22 frei; Garagen-Werkbank/Kartons an die Wand); `SHELF` = `[110,4]` für alle Räume; `rackPositions()` liefert feste Slots `{id, idx, n, row, col, x, y:F, w:52, cn, rx:x+20, top:F−20}` + neu `P.slots()` (alle 12); `drawCluster`/`drawOverlay` → `drawStation` + `drawStationFx`; `P.rackAt` = Stationsrechteck; Labels: **nur noch ein Hover-Label** (Name ×n ★, Handy: Tippen zeigt es 2 s); `spawnCoins`, Paket-Pool, Personal-Routen, Kamera/Pan in `resize`/`initScene`; Ring/`burst`/`pop`/`klickBubble` auf Stationsmitte. `ENV_HORIZON` prüfen.
- **office.js:** `SW/SH` aus `KI.pixel.SW/SH`; `rackBox(p) = {x:p.x−1, y:p.y−24, w:54, h:32}`; `LANE_Y 45`, Besucherstart Tür; `decoDraw` auf hinteren Gang.
- **board.js:** offene Karte minimiert sich zum Chip, wenn `#scene-focus` (Überhitzung/Besucher/Tipp) sie schneidet.
- **css/style.css:** Handy-Bandhöhe, `touch-action`, ungenutzte `.rk-label.below/.star/.rk-ico` löschen.
- **Entfällt:** 4er-Cluster mit Versatz (`ex = 4·(cn−1)` überall), Dauer-Labels samt Überlappungs-/Kompaktlogik, Bodenkabel y 70/90, Teppichzone 62–92, Laufweg-Strich, Deko am Unterrand, Desktop-Faktor 0,85.

### 7. Risiken
1. Alte Koordinaten (192/112, LANE 98, Regal, Blase, Fokus) übersehen → alles über `P.SW/SH`/Slot-Daten.
2. Kamera: Fehlklicks durch Ziehen; Spotlight auf Ziel außerhalb → erst schwenken, dann `#scene-focus` setzen.
3. 12 Sorten + 9 Chefs + 6 Personal + Besucher: Gänge nur 5 px – Figuren verdecken Plaketten kurz (gewollt), arbeitendes Personal nie.
4. Tablet 800–1023 jetzt mit Kamera statt Vollbild.
5. Wipe/Shake/`toScreen` mit neuer Größe; Canvas-Farben skin-unabhängig, Hover-Label nur Skin-Variablen.

### 8. Browser-Testliste
1600×900 + 1920×1080 + 1280×720 + 375×667 + 820×1180, je Stufe 0/2/4/7: (a) 2, 7 und 12 Sorten – kein Überlappen, Plaketten lesbar ab s 2; (b) Rack-Klick startet Zyklus, ▼/KLICK! am ersten Rack, Tutorial-Spotlight sitzt auf Station 0; (c) Überhitzung kühlen, auch rechts außerhalb auf dem Handy (Auto-Schwenk); (d) Besucher klicken, Blase; (e) Regal-Hover/Klick → ZENTRALE; (f) Kauf 9→10→25→100: Rack fällt, Krone, Meilenstein-Ring; (g) Münzen fliegen ins Konto; (h) Stufenaufstieg-Wipe; (i) Vorstandskarte + Überhitzung unten links; (j) Handy ziehen vs. tippen; (k) 5 Skins, Effekte RUHIG; (l) FPS/CPU bei 12 Sorten mit Autopilot, keine Konsolenfehler.

### Umsetzungsstand v0.11 (Sonnet)
- **Fertig:** alle Punkte 1–6 der Spezifikation. Save/State unverändert, keine neuen Spielsysteme. Alte 4er-Cluster (`ex = 4·(cn−1)`), Dauer-Labels samt Kompaktlogik (`.rk-label.below/.star/.rk-ico`, `updateLabels`), Bodenkabel y 70/90, Teppichzone, Laufweg-Strich, Deko am Unterrand, Desktop-Faktor 0,85, Regal-Positionstabelle (`P.shelves`) sind entfernt.
- **Koordinaten (Raum 256×144, `P.COL_X/ROW_F/GANG`):** Spalten x = 10 / 72 / 134 / 196, Fußlinien F = 68 / 102 / 136, Gänge (Fuß) 45 / 79 / 113, Kanäle y 42 / 77 / 111, Verteilerkästen x 67 / 129 / 191 (Spalte→Kasten 0,1,1,2), Lampen x 36 / 98 / 160 / 222, Regal [110, 4] (36×16 + 4 px Sterne), Tür links x 2–13 / y 11–36, Deko `x = 22 + i·22`, Fuß 45.
```
Platz Reihe  Spalte  x    F    Klickfläche (x−1, F−24, 54×32)   Plakette
 0-3   1      0-3    10/72/134/196  68   (9|71|133|195, 44)               PLAPPERBOT · QUASSEL 4.1 · TIPPFIX 2.0 · PINSEL 7
 4-7   2      0-3    10/72/134/196 102   (…, 78)                          HEERSCHAR · STUDIEN X9 · ÜBERMIND · ALLWISSEND
 8-11  3      0-3    10/72/134/196 136   (…, 112)                         QUANTEN 1.0 · SCHWARM 3.2 · MATRJOSCHKA · STERNEN 9.0
```
  Platz = Index in `KI.DATA.ais`; Zeilen: 0–3 F68, 4–7 F102, 8–11 F136 (Plaketten 52×7 bei (x, F), Monitor (x+1, F−24, 18×18), Racks bei x+20/+31/+42, F−20, 10×20). Klickflächen/Plaketten sind für alle 12 Plätze paarweise überlappungsfrei (Test).
- **pixel.js** (komplett umgebaut): `W/H/WALL`, Raster-Konstanten, `buildBg` (Rückwand mit Props je Stufe nur y ≤ 35, Seitenwand-Schrägen, Boden-Material je Stufe + 3 Helligkeitsbänder + Perspektiv-Fugen auf (128,−60), 12 Bauplatten, Kabelkanäle/Steigleitungen/Verteilerkästen, Lampenkegel bzw. kalte Lichtstreifen ab Rechenzentrum, Vignette), `buildEnv` unverändert (Horizont 40), Pixel-Schrift 3×5 + `TAG`, Stationen mit `ERA`-Tabelle (Rack/Monitor/Pult/Plakette je Stufe, gecachte Canvases je Platz: Frame 20×24, Racks 32×23, Plakette 52×7 in 3 Varianten), `P.slots()` (alle 12) / `P.rackPositions()` (besessene, gecacht) / `P.rackAt` / `P.rackCount`, Datenpakete (Pool 32), Münzen (Pool 16, Flug zu `#card-money`, ruhig: nur Bogen), ein einziges Hover-Label (Station und Regal; Tippen zeigt es 2 s), Personal-Wegenetz (Lücken + Gänge, L-förmig), Kamera (`P.camera()`, `P.panTo()`, Ziehen, Auto-Schwenk, Pixel-Pfeile), `P.sceneId()`.
- **Kamera:** `s = floor(min((FW−48)/W, FH/H))`, `s < 2 → 2`; Kamera, wenn `W·s > FW` (Handy, 800–≈ 830 px, z. B. 820 px breit). Handy-Band `clamp(320px, 50vh, 380px)` (CSS und `P.resize` gleich), Raum unten bündig, oben wird Wand angeschnitten. Klick bei Kamera erst auf `pointerup` mit < 6 px Weg; Auto-Schwenk nur bei Überhitzung/Besucher (nicht beim „erste klickbare Station“-Fokus), nie während des Ziehens und 1,5 s danach nicht; `#scene-focus` wird erst nach dem Schwenk gesetzt. Umbau-Wipe bei Stufenaufstieg läuft nur ohne Kamera.
- **office.js:** `rackBox = {x−1, y−24, 54, 32}`, `LANE_Y 45`, `focusKey()`, `decoDraw` gecacht (10 feste Plätze), Besucher-Ziel x 60–210. **board.js:** offene Karte wird zum Chip, wenn `#scene-focus` (Überhitzung/Besucher) sie schneidet; nach Aufklappen 20 s Ruhe. **ui.js:** `U.bump()` (Münze angekommen → `#money` hüpft). **css:** Bandhöhe, `touch-action: pan-y`, tote Label-Regeln gelöscht.
- **Abweichungen:** Wipe bei Kamera aus; Pfeil ▼ über dem Monitor überdeckt bei Reihe 2/3 kurz die Plakette darüber; Münz-Cooldown pro Station 1,5 s (Überhitzung-Kühlen umgeht ihn); Plätze ohne KI zeigen bei freigeschalteter Sorte Geister-Icon + blasse Plakette, sonst Schloss; Messwert Zeichenbefehle/Frame bei 12 Stationen + Autopilot: ≈ 175–215 fillRect + 45–50 drawImage inkl. Umgebung.
- **Tests (Node, Fake-DOM):** `scratchpad/test11.js` (Kollisionen 1–12 KI-Typen × Stufe 0–7, Klick-Treffer, Tutorial-Fokus, Kamera/Ziehen/Auto-Schwenk, Regal, Überhitzung, Besucher, Deko, 0 KIs, ruhig), `test11b.js` (Vorstandskarte), `shots.js` (rendert Szenen per Software-Canvas als PNG nach `scratchpad/v11/shots/`).

### v0.11 – Nachjustiert im Browsertest (Chef)
- Desktop: Raum beginnt jetzt unter den HUD-Karten (`P.resize` liest `--hud-h`, höchstens 32 % der Höhe); vorher verdeckte die Ziel-Karte Wand und Tür. `main.js` ruft nach HUD-Größenänderung `KI.pixel.resize()`.
- Plaketten werden nach den Figuren gezeichnet (`r.plV`, Zeichnung im FX-Durchgang), damit laufendes Personal Namen nie verdeckt.
- Geprüft: 1600×900, 1920×1080 (Amber), Stufen 0/3/5/7, Handy 375 (Ziehen verschiebt Kamera, Seite scrollt nicht seitlich), keine Konsolenfehler.

## v0.12 – Büro-Wow
Feedback „Noch mehr Wow“: Boden flach/grau, unteres Drittel tot, Licht gleichmäßig, wenig Leben/Spektakel. Alles in `js/pixel.js` (Abschnitte „v0.12“), keine neuen Spielsysteme, Save unverändert, Raster/Klickflächen/Plaketten wie v0.11.

**Licht (Nachtschicht-Look)**
- `LIGHT[szene]`: Schattenfarbe, Abdunklung Boden/Wand, Lichtfarbe, Lichtart. Garage/Büro/Loft warme Hängelampen mit sichtbaren Kegeln, Campus Sonnenstreifen (kaum abgedunkelt), Rechenzentrum/Orbit/Mond/Dyson kalte Lichtleisten in Szenenfarbe.
- Abdunklung ist ins gecachte `buildBg` gebacken (`shadeRoom`, 2×2-Dither, harte Stufen, hinten heller, vorn dunkler). Licht kommt pro Frame mit `'lighter'`: Lampen-Ebene (`buildLamps`, gecacht, nur belegtes Band), farbiger Schein je Station (`AICOL`, gecacht am Platz), Vitrinenlicht am Pokalregal, Hologramm-Schein freier Plätze, roter Schein bei Überhitzung.
- Tag/Nacht (Stufe 0–3): nachts zusätzlich `dnRoom`-Schatten im Raum, Lampen heller.

**Gesperrte/freie Plätze**
- Gesperrt, Stufe 0–3: abgedeckte Baustelle (Plane oder Kistenstapel), Absperrband, langsam blinkendes Warnlicht, dunkle Plakette „AB STUFE n“ (Herausforderung: „GESPERRT“). Ab Rechenzentrum: Laser-Sperrfeld mit Lauflicht und schwebendem Schloss.
- Freigeschaltet: Bauplan-Hologramm (Umriss Monitor/Racks, Scanlinie, Geister-Icon) in Skin-Datenfarbe.
- Wird ein Platz frei: Plane sackt ab, Hologramm bootet flackernd. Erster Kauf: „Licht an“ (Neonröhren-Flackern, Aufblitzen, Lichtstrahl).

**Leben**
- KI-Gesichter blinzeln (`BLINK`: Plapperbot, Heerschar, Allwissend, Tippfix-Cursor).
- Ausbau: ab ×50 Neonleiste in KI-Farbe, ab ×100 Kühlkrone (v0.11), ab ×200 Antenne mit Blinklicht, ab ×1000 kreisende Holo-Pixel.
- Hausroboter: Saugroboter (Stufe 0–3) bzw. Wartungsdrohne mit Lichtkegel und Scan (ab 4); fährt nur Gang A/B und die Lücken, wird vor den Plaketten gezeichnet.
- Schwebeteilchen: Staub in Lampenkegeln/Sonnenstreifen, aufsteigende Kaltluft ab Rechenzentrum.
- Datenpakete leuchten (Schweif + Lichthof) und laufen am Verteiler als Bus-Funke über den Sockel und die neue Steigleitung ins Regal (Vitrine pulsiert). Datenfarben folgen dem Skin (`SKIN_DATA`: classic Cyan/Gold, matrix Grün, amber Orange, handheld Gelbgrün, vapor Pink/Türkis); sonst bleibt der Canvas skin-unabhängig.

**Spektakel**
- Zyklusende: Station leuchtet kurz auf. Kauf: Lichtstrahl von der Decke. Meilenstein: goldene Bodenwelle + Goldblitz (zusätzlich zum Ring). Stufenaufstieg: kurzer Stromausfall, dann gehen die Stationen reihenweise flackernd wieder an (zusätzlich Wipe, Konfetti, Wackeln ±1 px).

**Schalter**
- `settings.fx = 'ruhig'` oder `prefers-reduced-motion` (`KI.calm()`): Licht statisch (kein Pulsieren/Flackern), keine Strahlen, Wellen, Blitze, Stromausfall, Plane-Fall, Schwebeteilchen, Drohnen-Wippen; Warnlichter/Laser ruhig an.
- Testhaken: `P.wowState()`.

**Budget (Messung 1920×1080, 12 Sorten, Autopilot, `scratchpad/perf12.js`):** ≈ 200–270 fillRect + 60–67 drawImage je Frame (v0.11: 175–215 + 45–50), JS ≈ 0,08 ms; neue `'lighter'`-Fläche ≈ 2,5 Mpx. Alle Pools fest (Funken 12, Wellen 3, Teilchen 14), keine Allokation pro Frame, ganzzahlige Koordinaten, Glows als vorgerenderte Pixelbilder (5 Stufen + Dither).

**Tests:** `test10/11/11b` grün (Fake-DOM bekam `getComputedStyle`), neu `test12.js` (alle Stufen × 0/2/12 Sorten × voll/ruhig, Kontext-Reset, Spektakel an/aus, Bus, Freischalten, Roboterwege, Skin-Farben), Bilder `shots12.js`/`wow12.js` → `scratchpad/v12/shots/`.

## v0.13 – Bedienung im Neon-Look (Spezifikation)
Befund (Chef): Seitenleiste eng, Schrift klein, zu viele Zahlen, Balkentext unlesbar, Kauf/Autopilot/Meilenstein konkurrieren, Toasts überdecken den Raum, HUD ein Block, Tabs klein. **Ziel:** Bedienung wirkt wie Teil des Neon-Raums, jede Karte hat einen Hauptknopf. Save unverändert.

### 1. Farben & Maße (`css/style.css`, neuer Block „v0.13“ am Ende; überholte Regeln löschen, nicht überschreiben)
```css
:root { --neon:#7af0ff; --neon2:#ffd23f;            /* = SKIN_DATA in pixel.js (Datenpakete im Raum) */
  --ui-glass: rgba(5,7,26,.88); --ui-glass: color-mix(in srgb, var(--abyss) 88%, transparent);
  --ui-card: color-mix(in srgb, var(--panel) 55%, var(--abyss));
  --ui-line: color-mix(in srgb, var(--neon) 35%, var(--bd-lo));
  --ui-glow: color-mix(in srgb, var(--neon) 22%, transparent);
  --side-w: clamp(360px, 25vw, 460px); }           /* 800–1199 px: 340px */
body.skin-matrix{--neon:#00ff41;--neon2:#a8ffbc} body.skin-amber{--neon:#ffb000;--neon2:#ffe08a}
body.skin-handheld{--neon:#9bbc0f;--neon2:#e0f080} body.skin-vapor{--neon:#ff71ce;--neon2:#01cdfe}
```
Schrift: Überschriften Press Start 9–11 px, alles andere VT323 18/20/22/24/32 px. Rahmen weiter als harte `box-shadow`-Pixelkanten (kein `blur`, kein `backdrop-filter` – der Canvas zeichnet jeden Frame). `pixel.js sideW()` auf dieselben Werte (360…460 / 340) ziehen; Raumskalierung bleibt bei 1280/1366/1600/1920 gleich (nachgerechnet).

### 2. Seitenleiste `#right`
- Hintergrund `--ui-glass` + Scanlines (`repeating-linear-gradient` 1 px weiß 4 % alle 4 px); statt `border-left` innen 2 px `--neon` + 4 px `--ui-glow` („Lichtkante“ in Datenfarbe des Raums). `#panels` ohne `.box`-Rahmen, Scrollleiste dünn `--neon`.
- **Tabs** `#tabs`: weiter 2×5, `.tab` 48 px hoch, Icon 20 px über Label 16 px. Inaktiv transparent + `--dim`, Hover `--ink`; **aktiv**: Text `--neon`, Hintergrund `--ui-glow`, 3-px-Unterstrich `--neon` (statt Goldblock). `.tb` „!“ = 16-px-Goldplakette oben rechts, `.tab.new` = Neon-Punkt. Klassen `.tab`, `data-tab`, `.active` bleiben.
- **Mengenwahl** `.amt-row`: Segmentleiste „×1 ×10 ×100 MAX“ (32 px, ein Rahmen `--ui-line`, aktiv `--neon`-Fläche), Label „MENGE“, bleibt sticky.
- Alle `#right .card`: Grund `--ui-card`, innen 2 px `--ui-line`, Hover `--neon` (Layout von Upgrade/CEO/Firma/Deko unverändert).

### 3. KI-Karte (`ui.js buildAis/updateAis`, CSS)
```
grid: 56px | 1fr | auto      ┌▌[ICON] QUASSELMASCHINE 4.1            ┐ Name P.S. 11 px (10 px <1200), gold, 1 Zeile
areas: "ico name name"       │▌[ 48 ] ×60   6.082/s       [● AUTO]  │ ×Anzahl VT323 32 px · Ertrag 22 px grün · Zustand
       "ico line line"       │▌▰▰▰▰▰▰▰▰▰▱▱▱▱▱▱▱▱▱▱      1,0 s     │ Zyklusbalken 8 px, OHNE Text; Wert rechts 20 px
       "cyc cyc cyc"         │▌[     ×1 · 53.855               ]    │ EIN Kaufknopf, volle Breite, 40 px, VT323 24 px
       "buy buy buy"         │▌                    →100: Tempo ×2   │ Label 18 px dim
       "mile mile mile"      └▌━━━━━━━━━━━━━━━━━━━━━━━━──────────── ┘ Schwellenleiste 3 px an der Unterkante (--neon)
```
- Linke 4-px-Leiste und Icon-Rahmen in **Stationsfarbe** `--ai` (ui.js: `c.style.setProperty('--ai', P.aiColor(id))`, neu `P.aiColor` = `AICOL`); Matrix/Amber/Handheld: `--ai: var(--neon)`. Zyklus-Füllung `--ai`. Icon `P.element(…, 3)` in 56er-Kachel `--abyss`.
- **Ertrag:** mit Autopilot „6.082/s“, sonst „+1.201 je Zyklus“. **Zykluswert** `.ai-cv`: „1,0 s“ · ohne Autopilot und still „▶ START“ (gold, blinkt `steps(2)`, ruhig: statisch) · Zyklus < 0,1 s „DAUERLAUF“ (Balken voll) · `KI.office.stalled(id)` → Klasse `.hot`, Rahmen `--red`, „HITZE“.
- **Autopilot ist ein Zustand:** gekauft → Chip `.ai-state` „● AUTO“ (grün, 4×4-LED wie die Stations-LED im Raum); nicht gekauft → kleiner Umriss-Knopf `.btn.cyan.ai-auto` „AUTO 1.000“ (28 px, VT323 18 px, `--p`-Füllstand bleibt); Regel `no_auto` → Chip „AUTO ✕“ dim mit `title`.
- Kaufknopf `.btn.green.ai-buy` (Gold-Look wie heute, `--p`-Füllstand, Glanz). `.idle` = goldener Rahmen statt Hintergrund-Pulsieren; `.bought` blitzt weiß→`--ai`.
- **Entfällt:** `.ai-sub` („Zyklus x s“), `.bar-label` + Streifenmuster im Kartenbalken, `.ai-autotxt`, `.ai-desc`, `.ai-lock`, Meilenstein als eigene Textzeile; CSS „Kompakte KI-Karte“ (v0.6), `#right .card.ai .bar:not(.mini)`, `.ai-mtxt/.ai-mbar`-Altregeln. Vorschaukarte („Als Nächstes: ???“ + „Zur Firma“) bleibt einzeilig.

### 4. HUD oben links (`index.html`, `ui.js`, `tutorial.js`, `chron.js`)
- `#card-money`: Firmenname 18 px dim, Geld P.S. 22 px gold, darunter nur „+934.676 /s“ (Investoren raus aus `#income`).
- `#card-goal` → **`#card-level`** (CSS-Selektoren mitziehen): `#hud` = „STUFE 4 · Mega-Rechenzentrum ▸ Orbitale Station“ (20 px, 1 Zeile, Rest per `title`), 6-px-Balken `--neon`, „Erweitern …“ ab 50 % wie heute. Darunter `#hud-chips` (26 px, VT323 18 px, `--ui-card`, Hover `--neon`, Text kurz, Langtext im `title`):
  `#league-line` „🏆 4/6“ · `#chron-line` „📜 1/12 · 1/3“ + 3-px-Balken (`C.line()` liefert zusätzlich `short`) · neu `#inv-chip` „👥 9 · +90 %“ (ab 1 Investor).
- **`#goal` wird eigene Ziel-Leiste** (aus der Karte gelöst, direktes Kind von `#hud-cards` nach `#hud-row`, Klasse `hc`): 40 px hoch, max. 620 px, links 4 px `--neon2`, „ZIEL“ P.S. 9 px, Text VT323 22 px einzeilig, Balken 120×8 px, Prozent/ETA **neben** dem Balken (`tutorial.js buildGoal`: `.bar-label` → `.g-pct` außerhalb von `.bar`), „Zeig mir“ 28 px. Bei 100 % Klasse `.ready` (Goldrahmen).
- `#mini-btns` Desktop: `position: fixed; top: 10px; right: calc(var(--side-w) + 10px)`, 32 px, Glas + `--ui-line` (Handy wie heute).

### 5. Toasts (`U.toast`, CSS)
Desktop: **in der Unterleiste** rechts (`bottom: 4px; right: calc(var(--side-w) + 8px); flex-direction: row-reverse`), je max. 50 % der Leiste, 36 px, 2 Zeilen (`line-clamp`), `title` = Volltext; der Raum endet immer über der 44-px-Leiste (`P.resize`) → nie Überlappung. Höchstens **2** sichtbar (statt 3). Handy: über der Unterleiste (`bottom: 50px`, links/rechts 8 px), gestapelt, max. 2.

### 6. Handy & Tablet
- Tablet 800–1199: Geld + Stufe in einer Karte (320 px) wie heute, Ziel-Leiste darunter gleich breit, Seitenleiste 340 px.
- Handy < 800: `#card-money`/`#mini-btns` im Band wie heute; `#card-level` und `#goal` mit `order: 1` unter der Szene; **Chips auch auf dem Handy** (`#chron-line { display:none !important }` entfernen); Tabs sticky 48 px; Kaufknopf 44 px.

### 7. Nicht brechen (Selektoren)
`.card.ai[data-ai]`, `… .btn.green` (Kauf), `… .btn.cyan` (Autopilot, muss **sichtbar** sein, solange nicht gekauft), `#hud`, `#hud .btn`, `#goal`, `#chron-line`, `.tab[data-tab]`, `#scene-focus`, `#right` (Blasenplatz), `#card-money`/`#money` (Münzflug, Geld-Effekte), `#hud-cards` (`--hud-h`), `#modal-root`, `#celebrate`, `#app` (board.js). Prüfen: alle Tutorial-Schritte/Tipps per „Tutorial neu starten“, `test10/11/12` grün, 5 Skins, ruhige Effekte, 1280/1600/1920, 820, 375.

### 8. Risiken
`--neon` doppelt (CSS/`SKIN_DATA`) → Kommentar an beiden Stellen. Lange Toasts gekürzt → `title`. `sideW()` vergessen → Raum unter der Leiste.

### v0.13 – Chronik Kapitel 7–10 nachgemessen (Opus, offener Punkt v0.10)
**Methode:** `scratchpad/sim6h.js` (Neuling, Exit-Regel v0.8, nur `no_ceo`, 15 h; 8 Seeds mit 60 % Besucher-Fangquote, 6 Seeds mit 30 % = Spieler schaut nicht dauernd ins Büro) und `sim5h.js` (Profi, QX 15, 3 Seeds), beide mit **echter `chron.js` + `data-v5/v6.js`** (ohne Vorstand), Auswertung `an13.js`. Median in Stunden, Klammer = Dauer des Kapitels.

| | K7 | K8 | K9 | K10 |
|---|---|---|---|---|
| Neuling 60 %, vorher | 4,8 (1,75) | 6,7 (2,1) | 9,7 (**3,0**) | 11,1 (1,5) |
| Neuling 30 %, vorher | 5,5 (1,9) | 11,5 (**6,4**) | 11,6 (0) | 12,6 (0,4) |
| Profi, vorher | 3,4 | 6,0 | 6,0 | 6,0 |
| Neuling 60 %, nachher | 4,8 (1,75) | 6,6 (2,1) | 9,2 (2,5) | 11,3 (1,6) |
| Neuling 30 %, nachher | 5,5 (1,9) | 7,0 (1,7) | 9,75 (2,6) | 11,65 (1,8) |
| Profi, nachher | 3,4 | 6,0 | 7,0 | 7,0 |

**Befund:** K9 endet in 8/8 Seeds exakt mit Stufe 7 → doppelt so lang wie K10 (5/8 Seeds > 2× Nachbar). K8 „50 Besucher“: Besucher kommen nur alle 3–5 min, verpasste zählen nicht → wer nicht dauernd zuschaut, hängt 6,4 h in K8 (3,4× K7), danach fallen K9/K10 sofort. Profi: K8 = 6. Exit (Sim-Lauflänge 60 min), K9/K10 bisher sofort danach.

**Fix (Sonnet; `js/data-v6.js` und gleichlautend Fallback `DEF` in `js/chron.js`):**
- `ch08.tasks` `{ type: 'visitors', value: 50 }` → `value: 25`; `intro` „fünfzig Besucher“ → „fünfundzwanzig Besucher“.
- `ch09.tasks` `{ type: 'level', value: 7 }` → `{ type: 'prestige', value: 7 }`; `intro` „sieben Stufen“ → „sieben Exits“.
- Stufe 7 bleibt über `ch10` `deco 10` (Holo, `reqLevel 7`) indirekt Pflicht. Danach längstes Kapitel ≤ 1,6× Nachbar (Median, beide Fangquoten). `ipo 8` wäre zeitgleich, hängt aber davon ab, dass der Spieler jeden Lauf an die Börse geht – `prestige 7` ist robuster. Alte Saves: `got[]`-Indizes gleich, Eingerastetes bleibt; `test10` (`satisfy` kennt `prestige`) danach laufen lassen.

### Umsetzungsstand v0.13 (Sonnet)
**Fertig:** Bedienung im Neon-Look (Abschnitte 1-6) und Kapitel-Fix K8/K9 (Daten + Fallback `DEF`).
- **CSS:** überholte Regeln per Skript gelöscht (alle `.card.ai`-, `.ai-*`-Alt-, `#tabs`/`.tab`-, `#card-goal`/`#goal`/`.g-*`-, `#hud`-, `#league-line`-, `#chron-line`-, `.toast`-/`#toasts`-Regeln, `tabnew`/`boughtflash`), Neu-Block „v0.13“ am Dateiende. Abgeleitete Farben `--ui-glass/--ui-card/--ui-line/--ui-glow` stehen am **`body`** (nicht `:root`), sonst greifen die Skin-Farben nicht; mit `@supports (color-mix)` und rgba-Rückfall. `--neon/--neon2` je Skin ist die **Quelle der Wahrheit**: `pixel.js dataCol()` liest sie aus dem CSS, `SKIN_DATA` bleibt Rückfall (test13 prüft Gleichheit).
- **Maße:** `--side-w: clamp(360px, 25vw, 460px)` / 340 px (800-1199), `--side-wide: clamp(420px, 32vw, 540px)`; `pixel.js sideW()` identisch; Unterleiste 44 px (Raumunterkante und `#hq` passen). Raumskala unverändert: 1280→3, 1366→3, 1600→4, 1920→5.
- **KI-Karte** (`ui.js buildAis/updateAis`): Icon 56er-Kachel (`P.element(…,3)`), Name P.S. 11 px, Zeile `.ai-count`/`.ai-yield`/`.ai-state` oder `.btn.cyan.ai-auto`, Zyklusbalken 8 px ohne Text + `.ai-cv` („1,0 s“/„▶ START“/„DAUERLAUF“/„HITZE“), ein Kaufknopf `.btn.green.ai-buy`, Meilenstein „→100: Tempo ×2“ + 3-px-Leiste. `P.aiColor(id)` → `--ai`; Matrix/Amber/Handheld erzwingen `--ai: var(--neon)`.
- **HUD:** `#card-money` (`#income` nur „+x /s“), `#card-level` (`#hud` 1 Zeile + 6-px-Balken, `#hud-chips`: `#league-line` „🏆 4/6“, `#chron-line` kurz via `C.line().short`, `#inv-chip`), `#goal` eigene Leiste unter `#hud-row` (`.g-pct` außerhalb von `.bar`, Klasse `.ready` bei 100 %). Mini-Knöpfe Desktop `position: fixed` rechts neben der Leiste (Klasse `body.side-wide` verschiebt sie bei Börse/Labor). Handy zeigt die Chronik-Chip jetzt auch.
- **Toasts:** max. 2, Desktop in der Unterleiste (36 px, 2 Zeilen, `title` = Volltext), Handy über der Leiste (`bottom: 50px`).
- **Tabs:** 2×5, 48 px, Icon 20 px / Label 16 px; `.tb`-Plakette, `.tab.new` = Neon-Punkt; Handy sticky 48 px, Kaufknopf 44 px.
- **Kapitel-Fix:** `ch08` visitors 50→25, `ch09` level 7→prestige 7 inkl. Intro-Texte in `data-v6.js` und `chron.js DEF`; `got[]`-Indizes unverändert, Eingerastetes bleibt, erfüllte neue Kriterien greifen beim nächsten `check()`.
**Tests (Scratchpad):** `test10` (Chronik-Zeilentext auf Chip kurz + `title` angepasst), `test11`, `test11b`, `test12` grün; neu `test13` (Karten-Aufbau, Kauf ×1/×10/×100/Max, Autopilot-Zustand + `no_auto`, Dauerlauf/Hitze, HUD-Chips/Ziel-Leiste, alle `sel` aus `tutorial.js` per Mini-Selektor-Engine, Toast-Limit, K8/K9 Daten + Fallback, Migration, Skin-Farben = `SKIN_DATA`).
**Abweichungen:** `--ui-*`-Variablen am `body` statt `:root` (siehe oben). Karte nutzt 2 statt 3 Grid-Spalten (die dritte `auto`-Spalte war ungenutzt). Fließtext-Labels der Tabs 16 px laut Spezifikation (Kurzlabel, kein Fließtext).
**Im Browser prüfen:** (1) Seitenleiste bei 1280/1600/1920 + 5 Skins: Lichtkante, Kartenrahmen, Lesbarkeit; (2) KI-Karte ×60 mit Autopilot vs. ohne („AUTO 1.000“ bricht nicht um, lange Namen); (3) HUD-Block + Ziel-Leiste (Ellipsis, Höhe `--hud-h`, Raum nie unter HUD); (4) Toasts in der Unterleiste (2 Zeilen, Vertikalzentrierung, Handy); (5) Tablet 820 und Handy 375 (Ziel-Leiste umbrechend, Tabs sticky, Chips); (6) alle Tutorial-Schritte über „Tutorial neu starten“.

### v0.13 – Nachjustiert im Browsertest (Chef)
- Tablet (800–1199 px): `#card-level` hatte `flex: 0 1 460px`; im Spalten-Stapel wurde das zur HÖHE (460 px), die Karte verdeckte den Raum. Fix: im Tablet-Block `flex: 0 0 auto` (jetzt 84 px).
- Geprüft: 1600×900 (classic), Tablet 820×1180 (matrix), Handy 375; KI-Karten, Chips, Ziel-Leiste, Toasts in der Unterleiste, keine Überläufe, keine Konsolenfehler.
- Offen/Beobachtung: Tablet im Hochformat lässt unter dem Raum viel Leerfläche (Raum s=2 mit Kamera).

## v0.14 – Anspielungs-Namen

Regel: Jeder Name spielt erkennbar auf ein echtes KI-Produkt / eine echte Firma an (Übersetzung, Lautähnlichkeit, Wortspiel, Versions-Gag), ist aber nie der echte Name. Nur Anzeigetexte geändert; alle ids, Ticker (NNA, GRS …), Zahlen und Spielstände bleiben gleich. CEOs bleiben fiktive Figuren (keine Namenswitze auf echte Personen). Plaketten-Kurznamen: `TAG` in `js/pixel.js`, max. 12 Zeichen / 48 px (3×5-Schrift: 3 px je Zeichen + 1 px Abstand, Leerzeichen 2 px).

### KIs (Reihenfolge = Stärke)
| id | alt | neu | Plakette | spielt an auf |
|---|---|---|---|---|
| mini | Plapperbot 0.3 | Klammerkarl 97 | KLAMMERKARL | Office-Büroklammer-Assistent (dt. „Karl Klammer“), Office 97 |
| chat | Quasselmaschine 4.1 | PlauderGBT 4o | PLAUDERGBT | Chat-GPT-Chatbot („Generativer Bla-Transformer“), Version 4o |
| code | Tippfix-Pro 2.0 | GitBeifahrer 2.0 | GITBEIFAHRER | Git-Code-„Copilot“ (Kopilot = Beifahrer) |
| bild | Pinselgeist 7 | Halbwegsreise v7 | HALBWEGS V7 | Bild-KI „Mid-journey“ (halber Weg + Reise), v7, Discord-Prompts |
| agent | Heerschar Omega 1.0 | AutoGBT 1000 | AUTOGBT 1000 | Agenten-Projekt „Auto-GPT“ |
| forscher | Studienmaschine X9 | Ratlosigkeit Pro | RATLOSIGKEIT | Antwortmaschine „Perplexity“ (= Ratlosigkeit) + Deep Research |
| super | Übermind Beta 0.9 | Erdbeer-Denker o9 | ERDBEER O9 | Reasoning-Modelle der o-Reihe, Projekt „Strawberry“, R-Zähl-Gag |
| agi | Allwissend-AG 9.9 | Q-Stern 9.9 | Q-STERN 9.9 | Gerüchte-Modell „Q*“, Meme „AGI intern erreicht“ |
| quant | Quanten-Ratelotto 1.0 | Quanten-Majoran 1 | MAJORAN 1 | Quantenchip „Majorana 1“ (Gewürz-Wortspiel) |
| schwarm | Schwarmgeist 3.2 | Föhnmix 8×7 | FÖHNMIX 8×7 | Französisches Mixture-of-Experts-Modell „Mixtral 8x7B“ (Mistral = Wind → Föhn) |
| sim | Matrjoschka-Sim 4.0 | Sorry 2 Welt-Sim | SORRY 2 | Video-„Weltsimulator“ Sora 2 |
| kosmos | Sternenvorstand 9.0 | Sternentor 9000 | STERNENTOR | 500-Mrd.-Rechenzentrumsprojekt „Stargate“ (+ HAL 9000) |

### Liga-Rivalen / Börse (Ticker unverändert)
| Ticker | alt (Firma – Modell) | neu (Firma – Modell) | spielt an auf |
|---|---|---|---|
| NNA | NeuroNeid AG – NeuroDenk 3 Pro Max | Halboffen AI – GBT-5.5o-mini-high | „Open“-AI, Versionsnamen-Chaos |
| GRS | Grübel Systems – Grübel Sprint 2.7 | Gugelhupf TiefGeist – Zwillinge 3 Ultra | Suchmaschinenkonzern + DeepMind, „Gemini“ (= Zwillinge), Umbenennungen |
| DWL | Dampfwolke Labs – Nebelmodell 9 Omega | X-Beliebig AI – Grob 4 Heavy | „x“-AI, Chatbot „Grok“ (grob), Heavy-Variante |
| SCH | Schnurrwerk GmbH – Schnurr-Lernmaschine 5.5 | Metapher Platforms – Spucklama 5 Offen | Meta-Konzern, offenes „Llama“-Modell, Metaversum, Brille |
| FLK | Flugkohl Dynamics – Flugkohl-Denker v10.0 | Entropic – Klaus Opa 5.5 | selbstironisch: Anthropic / Claude Opus („Sie haben vollkommen recht!“) |

Eigene Startfirma bleibt „Garagen-Intelligenz GmbH“ (gespeicherter Firmenname, umbenennbar).

### Weitere Anspielungen (gestreut)
- Neidia (Grafikkarten, lat. invidia = Neid); Knuddelgesicht-Hub (Modell-Hub mit Umarm-Smiley); Stapelüberlauf (Entwicklerforum); Tiefsuch R1 (günstig trainiertes Modell); Sprachassistentin Kordula; Musik-KI Summo; Klaus Elfchen (kleines Modell, dt. Kurzgedicht statt Haiku); Plauder-Arena (Chatbot-Ranking); „Die letzte Prüfung der Menschheit“ (Benchmark); Plus-Abo / Pro-Abo für 200 Taler; „Als großes Sprachmodell …“; „KI-generierte Antworten können Fehler enthalten“; Warteliste für die Warteliste; Beipackzettel-Modell (Sicherheitsberichte); Expertenmischung; Skalierungsgesetz; Benchmark-Tuning.
- Geändert in: data.js (KIs, Upgrades, Events, Aktien, News, Erfolge, Offline-Schlagzeile), data-v2.js (Forschung, Rivalen, Chat, Halluzinationen), data-v3.js (KIs 9–12, Upgrades, Challenge-Text, Erfolg, News), data-v4.js (News), data-v5.js (4 Vorstandstexte), data-v6.js (Chronik-Intro, Abspann), pixel.js (`TAG`), tutorial.js (Namen in Schritten/Zielen), chron.js (Rückfalltext).

### v0.14 – Nachjustiert im Browsertest (Chef)
- Börse: Anzeigekürzel `sym` (HOAI, GUGL, XBEL, META4, ENTR, GARAGE) statt der alten ids NNA/GRS/DWL/SCH/FLK/OWN in Liste und Titel; ids bleiben Save-Schlüssel.
- Plakette „FÖHNMIX“ → „FOEHNMIX 8×7“ (Ö in der 3×5-Schrift nicht lesbar).
- Geprüft: alle 12 Plaketten in Stufe 7 passen, Börse, keine Konsolenfehler.

## v0.15 – English
- Whole UI/game text is English. Done by two parallel workers: content files `js/data*.js` (separate worker), everything else here (`index.html` with `lang="en"`, `ui.js`, `tutorial.js`, `chron.js`, `board.js`, `economy.js`, `research.js`, `league.js`, `market.js`, `office.js`, `singularity.js`, `challenges.js`, `chat.js`, `ipo.js`, `halluc.js`, `graph.js`, `skins.js`, `pixel.js`, `state.js`, `format.js`).
- Number format (`format.js`): US style, `.` decimal, `,` thousands (`1,234`), short-scale suffixes `M B T Qa Qi Sx Sp Oc No Dc UDc DDc TDc QaDc QiDc SxDc` (from 1e6 up to <1e54, then `1.00e54`). Percent `12.5%` (no space). Time `2h 5min`, `3d 4h`, `45s`.
- Pixel plaques (3x5 font, max 12 chars): PAPERCLIP 97, CHATTYGBT, GITPASSENGER, HALFWAY V7, AUTOGBT 1000, PUZZLEMENT, BERRY O9, Q-STAR 9.9, MARJORAM 1, MIXTRAIL 8×7, SORRY 2, STARGAIT. Locked slots: `LEVEL n+` / `LOCKED` (new `+` glyph in the font). Scene bubble `CLICK!`.
- Tabs: AIs, Upg, CEOs, Firm, Stocks, Lab, League, Chall., Office, Exit, Opt. View switch: OFFICE / HQ. Research points are now "RP" (was FP).
- Default company name `Garage Intelligence Inc.`; `state.js` migrates the old default `Garagen-Intelligenz GmbH` (custom names untouched). Save version unchanged (internal values like `settings.fx` = `voll`/`ruhig` keep their keys; only labels FULL/CALM changed).
- Stock display symbols (`sym`) live in `data.js` and are adjusted by the coordinator; `market.js` only keeps `GARAGE` for the own stock.
- Check script: `scratchpad/check-en-ui.js` scans all string literals of the non-data files + `index.html` + CSS `content:` for German leftovers.

### v0.15 – Nachjustiert im Browsertest (Chef)
- CEO „Kurt Tokenberg“ → „Kurt Coinsworth“ (zu nah an einem echten Namen). Börsen-sym: HOAI, GOGL, XWAI, META4, ENTR, GARAGE.
- Geprüft: Start/Tutorial, Stufe 7 mit 12 KIs, alle 10 Tabs + HQ ohne deutsche Reste und ohne Überlauf, Migration „Garagen-Intelligenz GmbH“ → „Garage Intelligence Inc.“, Handy, keine Konsolenfehler.

## v0.16 – Comfort & Safety
**Umsetzungsstand: fertig, per Fake-DOM-Tests geprüft (test10–13, test16); Browser-Sichtprüfung steht aus.**
- **Spielstand-Sicherheit** (`state.js`, `ui.js` Options, `main.js`): Export-Code `TT1:` + base64(JSON) + `:` + FNV-1a-Prüfsumme (8 Hex). Export-Knopf kopiert (Clipboard-API, Fallback `execCommand`, sonst Textfeld markiert); Import prüft Format/Prüfsumme (alte Codes ohne Summe werden noch gelesen), fragt im Spiel-Modal nach und legt vorher ein Backup an. Backups: localStorage `token_tycoon_backups_v1`, max. 3, rotierend, mit Zeitstempel + Kurzinfo (Geld/Level/Investoren); Auto-Backup alle 10 min (belegt höchstens 1 Platz), Backup vor Exit/Challenge-Start (`economy.js resetRun`), Singularität (`singularity.js go`), Import, Restore, Reset. Frische Stände werden nie gesichert. QuotaExceeded: älteste Einträge werden geopfert, nie Wurf, Hauptschlüssel unberührt. Options: Liste „Restore backup“ mit Bestätigung. Unlesbarer Hauptstand: Rohkopie unter `token_tycoon_corrupt_v1`, Modal „Save damaged“ bietet neuestes Backup an. `token_tycoon_save_v1` wird nur von `S.reset()` (nach Bestätigung) gelöscht.
- **PWA**: `manifest.webmanifest`, `icons/` (icon-192, icon-512, icon-maskable-512, apple-touch-icon; 32×32-Pixelmotiv „Monitor mit Gesicht“, ganzzahlig hochskaliert, per node/zlib erzeugt), `<link rel="manifest">`, apple-touch-icon, theme-color. `sw.js`: NETWORK-FIRST (`fetch(..., {cache:'no-store'})`, Cache nur als Offline-Rückfall, `CACHE_VERSION` = `tt-cache-v16-1`, alte Caches werden gelöscht, skipWaiting + clients.claim, nur gleiche Herkunft). Registrierung nur bei `serviceWorker` in navigator und http(s), Fehler still. `../serve.js`: `.webmanifest` → `application/manifest+json` ergänzt (.png/.js waren schon korrekt).
- **Tastenkürzel** (`keys.js`, Hilfe unter Options „KEYBOARD SHORTCUTS“, auf Handy/Tablet-Hochformat ausgeblendet): 1–9/0 Tabs (nur freigeschaltete), Leertaste = Zyklus der ersten freien Station, Q/W/E/R = Menge ×1/×10/×100/Max (Börse: `stockAmt`), M Ton, H Office/HQ, Esc Modal schließen bzw. Vorstandskarte einklappen. Nie bei Fokus in input/textarea/select/contentEditable, nie mit Strg/Cmd/Alt, nie bei Auto-Repeat; offenes Modal oder Tutorial-Schritt (`T.stepActive`): nur Esc.
- **Welcome back** (`ui.js showOffline`): nur bei > 2 min (die Offline-Gutschrift selbst gilt unverändert ab 3 min), Zeilen Time away / Earned / Research / League `#a → #b` / Chronicle, „Collect“ mit Toast, Münzklang und Puls der Geld-Karte (`.collect-pop`, bei CALM/reduced-motion nur Toast). Cap-Hinweis „counted: 8h“.
- **Tablet-Hochformat**: gemeinsame Bedingung `KI.layout.stacked()` (`layout.js`: Breite < 800 ODER 800–1199 und Höhe ≥ Breite). CSS: alle Handy-Blöcke nutzen die Query `(max-width: 799px), (min-width: 800px) and (max-width: 1199px) and (orientation: portrait)`; Desktop-Blöcke `(min-width: 1200px), (min-width: 800px) and (orientation: landscape)`; Tablet-Querformat-Blöcke zusätzlich `orientation: landscape`. Raum oben voll breit, ganzzahlig (820 px → s = 3, keine Kamera), Höhe über `--room-h` (von `pixel.js resize` gesetzt; Handy weiterhin 320–380 px). `pixel.js`, `board.js`, `tutorial.js` nutzen dieselbe Funktion. Desktop-Querformat unverändert (test11-Werte identisch).
- **Dateien**: neu `js/layout.js`, `js/keys.js`, `sw.js`, `manifest.webmanifest`, `icons/*`; geändert `index.html`, `css/style.css`, `js/state.js`, `js/ui.js`, `js/main.js`, `js/economy.js`, `js/singularity.js`, `js/pixel.js`, `js/board.js`, `js/tutorial.js`, `../serve.js`.
- **Tests** (scratchpad): `test16.js` (Rundreise, kaputte Codes, Rotation, Quota, Tastenkürzel inkl. Eingabefeld-Sperre, Stacked-Bedingung inkl. CSS-Abgleich, Welcome back); `test11.js` Erwartung Tablet 820×1180 angepasst (s = 3, keine Kamera).

### v0.16 – Nachjustiert im Browsertest (Chef)
- Laufender Server war vor der serve.js-Änderung gestartet → Manifest kam als octet-stream; nach Neustart `application/manifest+json`.
- Geprüft: Export-Code (TT1:…), kaputter Code abgelehnt, Backup + Restore-Liste, Options-Ansicht, Tastenkürzel inkl. Sperre im Textfeld, Welcome-back nach 45 min, Tablet 820×1180 gestapelt (Raum s=3 oben), Service Worker registriert, keine Konsolenfehler.

## v0.17 – Exit mit Bühne (Spezifikation)

**Methode:** `scratchpad/sim7.js` (sim6h + englische Ziel-Regex, Vorstand simuliert, Neuheiten-Protokoll), Neuling 15 h, Exit-Regel v0.8, nur `c_no_ceo`, 9 Seeds (Fangquote 60/30 %), Auswertung `an17.js`. „Neuheit“ = erstmalig Stufe, KI, CEO, Tab, Deko, Kapitel, Challenge, IPO, je 5 Forschungsknoten (ohne Exits/Vorstand).

### Befund (Median)
1. **Mittelteil-Wüste.** Neuheiten: 39 in Stunde 1, **7 in Stunde 1–4**, 15 in Stunde 4–15. 800 von 900 min liegen in Strecken > 15 min ohne Neues, längste Strecke 3,2 h. Kapitel 6 dauert 154 min, Kapitel 7–10 je 105–144 min.
2. **Exit flach, Wiederaufbau laut.** 10–11 Exits = Kern-Schleife, Feedback nur Toast + Ton. Danach 5–6 Stufen in < 1 min, jede mit vollem Spektakel: **60 Stufenfeiern, 53 Wiederholungen, 31 davon < 30 s nach der vorigen.**
3. **Herausforderungs-Durststrecke.** Lauf 3 („Solo Founder Mode“, Stufe 5 ohne CEOs) dauert 105–240 min statt 30–80 – Hauptgrund für Kapitel 6. Gegenprobe Ziel Stufe 4: 51–73 min, Kapitel 6 = 67 min (6 Seeds).
4. **Inhalt läuft leer, Texte holpern.** Alle 18 Vorstandskarten nach 4,7–8,3 h gesehen, danach nur Wiederholungen; Erfolge 30/49 in Stunde 1, 9 nach Stunde 4. Texte: „+1 investors“, „exit(s)“, „Company level Back-Yard Office“, „tier six“, Liga-Toasts ab Minute ~10, Liga-Tab erst ab Stufe 2 (~20 min).

**Reihenfolge 3 → 5 → 2 → 4 → 1.** Save-`VERSION` bleibt 7. Laden: `data-v7.js` nach `data-v6.js`, `deals.js` nach `chron.js`. `sw.js`: `CACHE_VERSION = 'tt-cache-v17-1'`.

### 1. Term Sheets – wer kauft dich? (L; Sonnet `js/deals.js` = `KI.deals`, Haiku `data-v7.js`)
- Nach jedem normalen Exit (nicht Challenge-Start, nicht Singularität) Modal **„SOLD!“**: Lauf-Bericht (Lauf #n, `runTime`, `runEarned`, Investoren vorher → nachher, Umsatzbonus % vorher → nachher, Wiederaufbau-Rekord aus 2) + **3 Term Sheets** (Parodie-Käufer, Karten nebeneinander, gestapelt bei `KI.layout.stacked()`). Wahl = Modifikator für den **neuen Lauf**; Knopf „No deal“ (= Esc). Ersetzt den Exit-Toast. Neuer Ton `A.sold()` (Arpeggio abwärts + Bass, 0,8 s), Schlagzeile aus `exitHeadlines`.
- Pool `KI.DATA.termSheets` (12), verfügbar wenn `minExits ≤ prestigeCount`. Angebot: 3 zufällig, mindestens 1 nie gewähltes (falls vorhanden) → bis Exit ~9 jeder Exit mit neuer Karte.
- Wirkung: `economy.js recalc()` nach Deko `if (s.deal.id) perks.concat(catch).forEach(apply)`. `deals.js` klemmt (Rest verworfen): **perks** (genau 1) `global_profit` 1.25–2, `global_speed` 1.25–1.5, `fp_mult` 2–3, `cost_mult` 0.7–0.9, `start_auto` 2–4, `league_score` 0.1–0.25, `offline` 1.5–2, neu `exit_inv` 1.1–1.25 (`f.exitInv`, multipliziert in `E.prestigeBonus`); **catch** (0–1) `global_profit` 0.8–0.9, `global_speed` 0.8–0.9, `cost_mult` 1.1–1.25, `auto_cost` 1.5–2. Nach Wahl `E.invalidate()` + `E.applyStartPerks()`.
- Save `s.deal = {id:null, offer:[], seen:{}, n:0}`; normalize: `id`/`offer` nur bekannte ids (≤ 3), `seen` Zahlen ≥ 0, `n` Int ≥ 0, sonst Fallback. `resetRun` → `id = null`; Exit füllt `offer`; Singularität/Challenge leeren beides. Beim Laden `offer` gefüllt und `id` null → Modal erneut.
- HUD-Chip `#deal-chip` in `#hud-chips` „🤝 HalfOpen · +50%“ (`title` = Volltext), Klick → Exit-Tab. Erfolge: neue `E.check`-Typen `deals` (n) und `deals_unique` (Anzahl `seen`).
- **Gegenprobe:** sim7 mit Zufallswahl, Kapitelzeiten ±10 %, Investoren nach 15 h ≤ +15 %.

### 2. Rebuild Sprint (M; `economy.js`, `ui.js`, `pixel.js`, `audio.js`)
- `s.sprint = {prev:0, best:{}}` (normalize: `prev` Int 0..7, `best` Stufe → Sekunden > 0). Exit: `prev = s.level` vor dem Reset; Singularität: `prev = 0`.
- `levelup` bekommt `repeat: level < prev`. repeat → kein Banner/Stromausfall/Wackeln/Konfetti/Wipe/Fanfare, nur Toast „▲ Level 3 · 0:24“ + `A.upgrade()`. `level === prev` → `U.banner('BACK AT LEVEL 6', 'Rebuilt in 1:42 · new record!' | 'best 1:28')`, Rekord → `A.milestone()` + Goldblitz. Stufe > prev: volles Spektakel wie bisher.
- Erwartung: 60 → ≈ 7 volle Feiern + ≈ 10 Rebuild-Banner.

### 3. Solo Founder kürzer (S; `data-v3.js`)
`c_no_ceo.goal` `{type:'level', value:5}` → `value: 4`. Laufende Challenge mit Stufe ≥ 4 endet beim nächsten Check (gewollt).

### 4. Späte Vorstandskarten (S; `board.js pick`, `state.js`, Haiku)
`pick()` filtert zusätzlich `(minExits||0) ≤ prestigeCount` und `(minSg||0) ≤ singularities`. `state.js` hängt `boardEventsV7` an `boardEvents` (wie v4-Listen, Duplikat-ids ignorieren).

### 5. Textkorrekturen (S; Sonnet)
Neu `KI.pl(n, word)` in `format.js` (`n === 1 ? word : word + 's'`).
| Ort | alt | neu |
|---|---|---|
| ui.js 594 | `'EXIT  (+' + g + ' investors)'` | `'EXIT (+' + g + ' ' + KI.pl(g,'investor') + ')'` |
| ui.js 594 | `No investor yet` | `No new investor yet` |
| ui.js 577/578 | `for 1 new investors?` / `New investors: 1` | mit `KI.pl` |
| ui.js 567 | `Worth it from +3 investors or +50%.` | `Worth it at +3 investors or +50% of your current ones.` |
| ui.js 567 | `Listed during the run: investor gain ×1.5.` | `Went public this run? Exit investors ×1.5.` |
| ui.js 550 | `Company value price ` | `Company value ` |
| ui.js 593 | `… total earnings (so far …)` | `… earned in total (so far …)` |
| ui.js 491 | `opens at company level Back-Yard Office.` | `The stock market opens with the Back-Yard Office.` |
| ui.js 902, league.js 102 | `The league opens at company level ' + levelName(1)` | `'The league opens with the ' + levelName(2)` |
| ui.js 1003–1005 | Liga-/Rivalen-Toasts immer | nur wenn `KI.tutorial.tabUnlocked('league')`, sonst nur News |
| economy.js 211 | `Company level X` | `Reach the X` |
| economy.js 214/218/229/232 | `CEO(s) hired`, `exit(s)`, `challenge(s) completed`, `office decor item(s) bought` | mit `KI.pl`; `decor items bought` |
| economy.js 220 | `research items` | `research nodes` |
| singularity.js 116 | `singularity core(s)` | mit `KI.pl` |
| singularity.js 148 | `Resets: everything like an exit, plus … (50% of your investors stay).` | `Resets: everything an exit resets, plus research and office decor. 50% of your investors stay.` |
| challenges.js 108 | `recommended from 15 investors` | `Recommended: 15+ investors` |
| tutorial.js 54/109 | `backyard office` | `Back-Yard Office` (Präfix „Expand“ bleibt) |
| data-v6.js ch07 | `climb to tier six` | `reach the Moon Base` |
| data-v6.js ch09 | `The Pay Round` | `Org Chart Overflow` |
| data-v2.js 128 | `New company tier!` | `New company level!` |

### Haiku: `js/data-v7.js`
```js
window.KI = window.KI || {}; KI.DATA = KI.DATA || {};
KI.DATA.termSheets = [ // 12; minExits: 3× 0, dann 1..9 je eine
  { id: 'ts_halfopen', buyer: 'HalfOpen AI', title: 'Capped-Profit Merger', minExits: 0,
    text: 'They promise to stay a nonprofit. The profit cap is 100× and negotiable.',
    perks: [{ type: 'global_profit', value: 1.5 }], catch: [{ type: 'cost_mult', value: 1.15 }] },
  { id: 'ts_goggle', buyer: 'Goggle DeepMined', title: 'Acqui-Rename', minExits: 0,
    text: 'Your product lives on. Under a new name every quarter.',
    perks: [{ type: 'fp_mult', value: 2 }], catch: [] } ];
KI.DATA.boardEventsV7 = [ /* 10, Schema wie boardEvents (data-v5), zusätzlich minExits/minSg:
  4× minExits 3, 3× minLevel 6, 3× minSg 1; Effekte und Wertebereiche wie v0.9 */ ];
KI.DATA.exitHeadlines = [ 'Sold to {buyer}! {inv} investors toast with tap water.' /* 8, Platzhalter {buyer} {inv} */ ];
KI.DATA.achievementsV7 = [ /* 3: deals 1, deals_unique 6, deals 10 */ ];
```
**Regeln:** Käufer nur bestehende Parodie-Namen (HalfOpen AI, Goggle DeepMined, X-Whatever AI, Metaphor Platforms, Entropic, Envidia, Huggy Face Hub, DeepSnoop) oder frei erfundene Fonds; keine echten Firmen/Personen. title ≤ 24, text ≤ 110, Schlagzeile ≤ 90 Zeichen; Effekttypen/Bereiche exakt wie Punkt 1, je Karte genau 1 perk, ≥ 6 Karten mit catch; Spielerlebnis-Text („Your …“), Ton wie Ticker. `state.js` merged `achievementsV7`.

### Aufwand & Risiken
1 L · 2 M · 3–5 S (≈ v0.10). **Tutorial:** Exit erst nach der Einführung; keine Tipps bei offenem SOLD-Modal. **Modals:** Abspann/Kaskade/Welcome back/SOLD über vorhandene Sperren (`modalOpen`, `KI.chron.busy`); Import/Restore mit offenem `offer` → Modal nach `statereplaced`. **Vorstand:** `canStart` sperrt schon bei Modal. **Skins:** nur Skin-Variablen, 5 Skins prüfen. **Handy/Tablet gestapelt:** Karten 1-spaltig, Modal ≤ 80vh scrollbar, Knöpfe 44 px, Chip bricht um. **Tasten:** nur Esc (= No deal). **PWA:** network-first, nur Cache-Version erhöhen. **Tests:** test10–13/16 grün, neu `test17` (normalize-Müll, Angebot nach Laden, `repeat`-Flags, `KI.pl`, Karten-Gating, Effekt-Klemmen).

### Umsetzungsstand v0.17
**Umgesetzt (alles aus der Spec ausser dem Hinweis unten):** `js/deals.js` (`KI.deals`: Pool-Pruefung/Klemmen, `makeOffer`, `choose`/`decline`, `pump`-Warteschlange, SOLD!-Modal, `onEsc`), `data-v7.js` nach `data-v6.js` und `deals.js` nach `chron.js` in `index.html`, `sw.js` `tt-cache-v17-1`. Save: `s.deal`, `s.sprint` mit normalize-Fallback (VERSION bleibt 7). `economy.js`: Effekt `exit_inv`, Term Sheet in `recalc()` (perk + catch), `prestigeBonus` × `exitInv`, Check-Typen `deals`/`deals_unique`, `levelup`-Flags `repeat`/`back`/`record`/`time`, `resetRun` baut Report + Angebot (nur normaler Exit; Challenge-Start/Singularitaet leeren Angebot und Deal, Singularitaet setzt `sprint.prev = 0`). `ui.js`: Rebuild-Toast `▲ Level n · m:ss` (Wiederholung), Banner `BACK AT LEVEL n` + Goldblitz/`A.milestone` bei Rekord, `#deal-chip` (Klick = Exit-Tab), alle Textkorrekturen der Tabelle, Liga-/Rivalen-Toasts nur bei freiem Liga-Tab. `audio.js` `A.sold()`, Fanfare nur bei vollen Feiern; `pixel.js` `P.flashGold()`; `keys.js` Esc = No deal; `tutorial.js` keine Tipps bei offenem/wartendem SOLD-Modal; `board.js pick` filtert `minExits`/`minSg`; `state.js` merged `boardEventsV7`, `achievementsV7`. Challenge `c_no_ceo` Ziel Stufe 4. CSS: `.ts-*`, `.modal-wide`, `#deal-chip`, `#lv-flash.gold`; gestapelt: Karten 1-spaltig, Modal <= 80vh scrollbar, Knoepfe >= 44 px, Chip bricht um; nur Skin-Variablen.
**Robustheit:** fehlt `data-v7.js` oder ist `termSheets` leer, gibt es wie frueher nur einen Exit-Toast. Modal-Reihenfolge: SOLD wartet auf leeres `#modal-root`, `KI.chron.busy()` (Abspann offen/faellig), Tutorial-Spotlight; Angebot ueberlebt Reload/Import (Modal erscheint erneut).

**Sim (`scratchpad/sim17.js` = sim7 + data-v7 + deals.js + Zufallswahl, 15 h Neuling, Exit-Regel, c_no_ceo, 18 Seeds, Median):**
| Messwert | vorher (v0.16, Ziel Stufe 5, 9 Seeds) | nur Ziel Stufe 4 (G) | + Term Sheets zufaellig, Daten wie geliefert (R) |
|---|---|---|---|
| Kapitel 6 Dauer | 131 min (Spec: 154) | 67 min | 72 min |
| Lauf 3 (Solo Founder) | 133 min | 60 min | 70 min |
| Kapitel 8 / 9 / 10 erreicht | 422 / 591 / 697 min | 377 / 521 / 628 min | 366 (-3 %) / 470 (-10 %) / 554 (-12 %) min |
| SG1 moeglich (2000 Investoren) | 842 min (nur 3 von 9 Seeds in 15 h) | 825 min | 748 min (-9 %) |
| Investoren + offener Gewinn nach 15 h | 1986 | 2116 | 2297 (+8,5 % vs. G, +16 % vs. vorher) |
| Stufenfeiern (Median je 15 h) | 66 volle | - | 7 volle, 50 Wiederholungs-Toasts, 10 Rebuild-Banner |
Rohe Investorenzahl zum Stichtag springt wegen Exit-Zeitpunkt (Sägezahn 1400 / 2100), deshalb Vergleich ueber Investoren + offenen Gewinn. **Befund:** mit den gelieferten Werten liegen Kapitel 9/10 (-10 / -12 %) und SG1 (-9 %) am bzw. knapp ueber der +-10-%-Grenze. Entschaerfte Werte (Perk-Bonus halbiert zwischen Spec-Minimum und Lieferwert: halfopen 1.4, metaphor 1.27, entropic 1.27, envidia 0.85, huggy 0.15, deepsnoop 1.55, sovereign 2.25, brainrot 1.15) ergeben Kapitel 7-10 -0 / -2 / -1 / -8 %, SG1 -6 %, Investoren +5,6 % vs. G. Die Aenderung in `data-v7.js` wurde NICHT eingetragen (Datei gehoert dem Kollegen, Schreibzugriff abgelehnt) und steht zur Freigabe aus.
**Tests:** test10-13, test16 gruen; neu `test17.js` (95 Pruefungen: normalize-Muell, Klemmen, Angebot/Gating, Ablauf Exit -> Modal -> Wahl -> Bonus genau ein Lauf, Warteschlange gegen Welcome back/Abspann/Tutorial, Esc/No deal, Fallback ohne Daten, Rebuild-Flags, Challenge-Ziel, Vorstands-`minExits`/`minSg`, `KI.pl`, Textkorrekturen, Save-Rundreise).

### v0.17 – Nachjustiert im Browsertest (Chef)
- Perk-Werte nach Sonnet-Sim halbiert eingetragen: halfopen 1.4, metaphor 1.27, entropic 1.27, envidia 0.85, huggy 0.15, deepsnoop 1.55, sovereign 2.25, brainrot 1.15.
- Metaphor-Haken war global_speed 0.85 (hob den Speed-Perk fast auf) → cost_mult 1.15.
- effectText: global_speed < 1 → „All cycles slower (×0.85)“ statt „×0.85 faster“.
- Geprüft: Exit → SOLD!-Modal (Laufbericht, 3 Karten, No deal), Wahl → 🤝-Chip, Rebuild nur Toasts, Handy einspaltig scrollbar, Deal übersteht Neuladen, keine Konsolenfehler.

## v0.18 – Rivals & Promotions (Spezifikation)

**Methode:** `scratchpad/sim18.js` = sim17 + realistischer Vorstand (Gating, Gewicht `1/(1+seen)`, 8–12 min Pause), „served“ je KI, Feud-Ketten, Beförderungen; Auswertung `an18.js`. Neuling 15 h, Exit-Regel v0.8, `c_no_ceo`, **18 Seeds, Median**. Vorschlag = `BUNSEEN=1 FEUDCARDS=5 FEUDALT=1 PROMO=6,0.5,8 PSEC=20`.

### Befund (aktuelle Engine)
| Neuheiten | h0–1 | h1–4 | h1–6 | h4–15 | längste Lücke h1–6 | Lücken > 15 min h1–6 | längste gesamt |
|---|---|---|---|---|---|---|---|
| Kern (Stufe, KI, CEO, Tab, Deko, Kapitel, Challenge, IPO, je 5 Forschung) | 39 | 12 | 15 | 10 | **113 min** (75–200) | 5 | 342 min |
| + neue Vorstandskarten | 44 | 23 | 32 | 19 | 52 min (25–76) | 6 | 308 min |
| + Exits/Term Sheets | 44 | 27 | 38 | 26 | 47 min | 5 | 222 min |

803 von 900 min liegen in Kern-Lücken > 15 min. **Ursache:** nach dem Wiederaufbau (Stufe 6 in < 1 min) ändert sich bis zum Exit nichts Sichtbares; Stufe 6 bei ~200, Stufe 7 bei ~480 min, Forschung 5/10/15/20 Knoten bei ~45/120/230/480 min. Der Vorstand kommt alle ~10 min, zeigt ab Stunde 2 aber oft Wiederholungen (nur 17 neue Karten in h1–6). Kurzaufträge bleiben verworfen (v0.8).

**Ziel:** h1–6 alle 10–15 min etwas Neues aus zwei Quellen (Liga + Raum), Wirtschaft neutral. Save-`VERSION` bleibt 7; `data-v8.js` nach `data-v7.js`; `sw.js` `CACHE_VERSION = 'tt-cache-v18-1'`, `data-v8.js` in `SHELL`.

### 1. Vorstand: Neues zuerst (S; `board.js pick`)
Zusätzliches Gating `(!e.after || seen[e.after] > 0)` und `(!e.rival || KI.tutorial.tabUnlocked('league'))`. Reihenfolge: (1) letzte Karte keine Rivalen-Karte und Feud-Karte fällig (nächste Karte der offenen Kette, sonst Start des nächsten Rivalen; nur eine Kette offen) → diese; (2) ungesehene Nicht-Rivalen-Karten → Zufall; (3) bisherige Regel. Timer und Sperren (`canStart`) unverändert.

### 2. Rival Feuds (M; `board.js`, `league.js`, `pixel.js`, `state.js`, Haiku)
- 5 Ketten à 3 Karten (Stichelei → Aktion → **Showdown**): DWL → FLK → GRS → SCH → NNA. Neue Kartenfelder `rival`, `after`, `trophy` (nur Showdown). `normOne`: Effekt `rival` akzeptiert als `target` eine Rivalen-id.
- **Sieg** in `finish()`: `ev.trophy`, Option ≠ `'timeout'`, `win !== false` → `s.board.feud[rival] = 1`, `KI.emit('feudwon')`, Toast gold „🏆 You outplayed Entropic!“, `A.milestone()`. Sonst Rematch frühestens nach 2 anderen Karten.
- **Sichtbar:** Karte mit Zeile `.bd-rival` „RIVAL MOVE · Entropic · 2/3“ (Rivalenfarbe, sonst `--hot`); Liga-Zeile Tag „⚔ 2/3“ bzw. „🏆“; Raum: je Sieg ein 4×6-px-Wimpel unter dem Regal (5 Plätze, 8 px Abstand, Teil der Regal-Ebene, `shelfSig` + feud).
- **Save** `s.board.feud = {}`: normalize nur ids aus `D.rivals`, Wert 1; fehlt/Müll → `{}`. Überlebt Exit und Singularität.
- **Gestapelt:** Karte bleibt Bottom-Sheet/Chip, `.bd-rival` einzeilig mit Ellipse, Liga-Tag bricht unter den Namen.

### 3. Promotions – KIs werden befördert (M; `economy.js`, `state.js`, `ui.js`, `pixel.js`)
- Lebenslanger Zähler **served** je KI in `E.tick`: `a.n * k` bzw. kontinuierlich `a.n * dt / ct`; offline zählt nicht. Ränge 1–8 bei `10^(6 + 0.5k)` (1M … 3,2 Mrd), Prüfung ≤ 1×/s → `KI.emit('promotion', {id, rank})` + `E.earn(20 × E.gross())`.
- **Save** `s.fame = {}` (KI-id → `{c, r}`): nur bekannte ids, `c` endlich ≥ 0, `r` still aus `c` berechnet (kein Event); fehlt → `{}`. Überlebt Exit, Challenge, Singularität.
- **Sichtbar:** Toast gold „PROMOTED! ChattyGBT 4o → Senior Model · 10M served · +20 s revenue“ + `A.upgrade()`; Stationsschild: 8 Goldfunken (RUHIG: keine) + Rangstreifen (1–2 Bronze, 3–4 Silber, 5–6 Gold, 7 Neon, 8 Skin-Akzent). KI-Karte: `.ai-rank` „★3“ in der Namenszeile, `title` mit Rang/served/nächster Schwelle; gestapelt Name mit Ellipse.
- **Warteschlange:** ≤ 1 Beförderungs-Toast je 45 s, Rest gebündelt („+2 more promotions“); zurückgehalten bei Modal (SOLD, Welcome back), Tutorial, `KI.chron.busy()`, Stufen-Banner; vor Einführungsende nur zählen.
- Neue `E.check`-Typen `promotions` (Rangsumme), `feuds` (Siege).

### Ziel-Sim (18 Seeds)
| | vorher | nachher |
|---|---|---|
| Neuheiten h1–6 ohne Exits | 32 | **62** (Beförderung 20, Karten 14,5, Feud 13; Trophäen bei ~65/135/202/270/336 min) |
| längste Lücke h1–6 | 52 min (Kern 113) | **13 min** (12–14), 0 Lücken > 15 min |
| längste Lücke gesamt | 308 min | 151 min (h10–13) |
| Kapitel 3–10 / SG1 / Investoren + offen | – | −2 … +5 % / +0,3 % / −3 % |

Gegenproben: Vorstand 25 % langsamer → 15 min; nur Beförderungen → 47 min. Der Vorstand trägt den Takt, Beförderungen bringen Abwechslung im Raum.

### Haiku: `js/data-v8.js`
```js
window.KI = window.KI || {}; KI.DATA = KI.DATA || {};
KI.DATA.boardEventsV8 = [ // 15 = 5 Rivalen × 3
  { id: 'fd_dwl_1', rival: 'DWL', minLevel: 2, title: 'Subtweet Detected',
    text: 'X-Whatever AI posts that your model "types like a fax machine". 40 likes, 3 of them bots.',
    options: [
      { label: 'Post a Meme Back', effects: [{ type: 'profit', mult: 1.5, dur: 60 }], resultText: 'The meme lands. Revenue ×1.5 for a minute.' },
      { label: 'Stay Classy', effects: [{ type: 'fp', secs: 300 }], resultText: 'You research instead. Mature. Boring. Effective.' } ],
    timeout: { effects: [], resultText: 'The thread dies on its own.' } },
  { id: 'fd_dwl_3', rival: 'DWL', after: 'fd_dwl_2', trophy: true, minLevel: 2, title: 'Benchmark at High Noon',
    text: 'X-Whatever AI challenges you to a live benchmark. They trained on the answers. Probably.',
    options: [
      { label: 'Counter-Launch', effects: [{ type: 'cost', secs: 40 }, { type: 'rival', target: 'DWL', pts: -120 }], resultText: 'Your demo works. Theirs answers in all caps.' },
      { label: 'Wing It', effects: [{ type: 'chance', p: 0.6, win: [{ type: 'fp', secs: 400 }], lose: [{ type: 'profit', mult: 0.85, dur: 60 }] }],
        resultText: 'Pure luck, sold as strategy.', failText: 'The demo crashes live. Revenue ×0.85 for a minute.' } ],
    timeout: { effects: [], resultText: 'You do not show up. They declare victory in 400 posts.' } } ];
KI.DATA.rankTitles = ['Intern Model', 'Junior Model', 'Senior Model', 'Staff Model', 'Principal Model', 'Distinguished Model', 'Model Fellow', 'Legendary Weights'];
KI.DATA.promoLines = [ /* 8, Platzhalter {ai}, ≤ 70 Zeichen */ ];
KI.DATA.achievementsV8 = [ /* 4: promotions 10/40, feuds 1/5 */ ];
```
**Regeln:** je Rivale `fd_<rival>_1..3`, `after` verkettet, nur `_3` mit `trophy`; `minLevel` 2/2/3/3/4 (DWL, FLK, GRS, SCH, NNA), Showdown zusätzlich `minExits` 0/0/1/2/3. Je Karte 2 Optionen + `timeout`; Effekte exakt in den v0.9-Bereichen (`normOne`); Showdown = eine sichere Option (`cost` + Plus) und eine `chance` (p 0,5–0,7). Nur Parodie-Namen aus `D.stocks`/`D.rivals`, keine echten Personen/Firmen; title ≤ 26, text ≤ 120, resultText ≤ 80 Zeichen; Ton wie Ticker. `state.js` merged `boardEventsV8` (wie V7) und `achievementsV8`; fehlt die Datei → keine Feuds, Ränge „Rank n“.

### Aufwand & Risiken
1 S · 2 M · 3 M (≈ v0.17 ohne Modal). **Toast-Flut** h0–1 (≈ 7 Beförderungen) → Sperre bis Einführungsende + 45-s-Takt. **Feud hängt** (Showdown verloren) → Rematch, blockiert nur die eigene Kette. **Balance:** Feud-Karten ersetzen Wiederholungen bei gleichem Takt; Beförderungsbonus in der Sim ohne Wirkung auf SG1. **Rauschen:** Kapitelzeiten schwanken je Seed ±10 %, nur 18-Seed-Mediane vergleichen. **Skins/gestapelt:** Wimpel, Streifen, `.ai-rank`, `.bd-rival` nur über Skin-Variablen, `nowrap` + Ellipse; 5 Skins, 375 px und 820×1180 prüfen. **Tests:** neu `test18` (normalize-Müll `fame`/`feud`, Pick-Reihenfolge inkl. Rematch, served an beiden Tick-Stellen, Rang still beim Laden, Toast-Takt/Sperren, Fallback ohne `data-v8`).

## Umsetzungsstand v0.18

**Umgesetzt (alles aus der Spezifikation; Save-`VERSION` bleibt 7, `sw.js` = `tt-cache-v18-1`, `data-v8.js` nach `data-v7.js` in `index.html`; `SHELL` in `sw.js` listet keine JS-Dateien, daher dort nichts nötig).**
- **Vorstand (`board.js pick`)**: Gating `after` (Vorgängerkarte gesehen) und `rival` (Liga-Tab offen, Feud nicht gewonnen). Reihenfolge: (1) letzte Karte keine Rivalen-Karte → fällige Feud-Karte (Rivalen in fester Reihenfolge DWL, FLK, GRS, SCH, NNA: offene Kette → nächste Karte bzw. Rematch, sonst Start; durch `minExits` gesperrte Ketten ruhen und der nächste Rivale startet, wie im Sim-Modell), (2) ungesehene Nicht-Rivalen-Karten → Zufall, (3) bisherige Regel (nur Nicht-Rivalen, Gewicht `1/(1+seen)`, Wiederholung der letzten 6 vermieden). Nach einer Rivalen-Karte nie sofort eine zweite. Karten gewonnener Rivalen verschwinden.
- **Rival Feuds**: `normOne` akzeptiert eine Rivalen-id als `rival`-Ziel (Vorschau „X-Whatever AI −120 pts“). Showdown gewonnen = Option ≠ `timeout` und `win !== false` → `s.board.feud[id] = 1`, `KI.emit('feudwon', {rival, id})`, Gold-Toast „🏆 You outplayed …!“, `A.milestone()`. Verloren/Timeout → Rematch frühestens nach 2 anderen Karten (blockiert nur die eigene Kette). Karte: Zeile `.bd-rival` „RIVAL MOVE · Name · n/3“ (Rivalenfarbe aus `D.rivals[].color`, sonst `--red`; einzeilig, Ellipse). Liga: `.lg-tag` „⚔ n/3“ bzw. „🏆“ im Namensfeld (gestapelt unter dem Namen). Raum: je Sieg ein 4×6-px-Wimpel unter dem Regal (feste Plätze 0/8/16/24/32 px, Teil der gecachten Regal-Ebene, Signatur `KI.board.feudSig()` ohne Allokation pro Frame); `shelfText` nennt 🏆n. Hover-Fläche des Regals unverändert. API: `B.pick`, `B.feudInfo`, `B.feudSlots`, `B.feudSig`, `B.feudCount`.
- **Promotions**: `s.fame[id] = {c, r}` (Default `{}`), `E.tick` zählt `served` an den drei Stellen (kontinuierlich `a.n·dt/ct`, manuell `a.n`, Auto `a.n·k`; offline nicht). `E.checkPromos` (1×/s im Erfolge-Takt): Rang 1–8 bei 10^(6+0,5k) via `KI.S.rankOf`, `KI.emit('promotion', {id, rank, served})` + `E.earn(20 × E.gross())` je Rang. `E.check`-Typen `promotions` (Rangsumme) und `feuds`; Bedingungstexte ergänzt. Szene: Rangstreifen 1 px unter dem Stationsschild (Länge 52·r/8; 1–2 Bronze, 3–4 Silber, 5–6 Gold, 7 Neon, 8 Skin-Akzent `dataCol()[0]`), 8 Goldfunken beim Toast (RUHIG: keine). KI-Karte: `.ai-rank` „★n“ in der Namenszeile (`.ai-name` bleibt direktes Kind, Text in `.ai-nt` mit Ellipse), Tooltip „Rang · served · next at …“ per mouseenter. Toast-Warteschlange in `ui.js`: ≤ 1 Toast je 45 s, Rest gebündelt („+2 more promotions“); zurückgehalten bei Einführung (nur zählen), Modal (SOLD, Welcome back, Term Sheets, Abspann), Tutorial-Spotlight, `chron.busy()`, Stufen-Banner; bei `statereplaced` verworfen (Zähler bleibt im Save). Ticker-Zeile aus `promoLines`.
- **Save**: `normalize` setzt `fame` (nur bekannte KI-ids, `c` endlich > 0, `r` still aus `c`, kein Event beim Laden) und `board.feud` (nur ids aus `D.rivals`, Wert 1); fehlt/Müll → `{}`. Alte Saves verlieren nichts; `served` startet bei 0 (die Spec sieht keine Übernahme aus Lebenszeit-Statistiken vor, es gibt auch keine je KI). Überlebt Exit, Challenge, Singularität.
- **Fehlende `data-v8.js`**: `state.js` legt `boardEventsV8`, `achievementsV8`, `rankTitles`, `promoLines` als leere Listen an; ohne Feud-Karten läuft nur Regel 2/3, Ränge heißen „Rank n“, keine Wimpel.

**Sim-Gegenprobe (18 Seeds, Median, 15 h, Neuling, Exit-Regel, `c_no_ceo`; `sim18r.js` = sim18 + Zähler der echten `promotion`-Events; Feud-/Vorstandsmodell im Sim mit `BUNSEEN=1 FEUDCARDS=5 FEUDALT=1`, Beförderungen aus der echten Engine, vorher = Beförderungen per PATCH abgeschaltet).**
| | vorher (v0.17) | nachher (v0.18) | Δ |
|---|---|---|---|
| Neuheiten h1–6 (mit Exits) | 37,5 | 67 | |
| längste Lücke h1–6 | 47 min (22–74) | **12 min** (11–13), 0 Lücken > 15 min | Ziel 13 min ✔ |
| längste Lücke gesamt | 221,5 min | 134 min | |
| Kapitel 3–10 (min) | 43 76 79 137 277 349 488 558 | 45 78 80 143 276 375 476 542 | +5 / +3 / +1 / +4 / 0 / +7 / −2 / −3 % |
| SG1 | 761,5 min | 740,5 min | −2,8 % |
| Investoren nach 15 h (+ offen) | 2081 (2261) | 2090 (2293) | +0,4 % (+1,4 %) |
Alles innerhalb ±10 %, keine Nachjustierung nötig. Das Sim-Modell kennt die konkreten Karteneffekte der echten `data-v8.js` nicht (nur Takt und Gating).

**Tests**: `scratchpad/test18.js` (Fixture mit den 2 Spec-Beispielen + Zwischenkarte + 2. Kette; am Ende gegen die echte `data-v8.js`; `NOV8=1 node test18.js` lädt ohne `data-v8.js`). `test17.js` angepasst (Cache-Version v18-1; Vorstands-Gating-Probe setzt alle Feuds auf „gewonnen“, weil die Probe `last` zurücksetzt und sonst den Rematch-Showdown endlos zieht).

### v0.18 – Nachjustiert im Browsertest (Chef)
- Rangstreifen (1 px unter dem Schild, direkt am grünen Zyklusbalken) war praktisch unsichtbar → Rang-Punkte: je Rang ein 2×2-Punkt mit dunklem Rahmen oben rechts am Schild (Höhe F-10, rechtsbündig), Farben unverändert.
- Geprüft: Fehde X-Whatever 1/3 → Showdown → „🏆 You outplayed…“, Wimpel im Büro, Liga-Tags ⚔ 1/3 / 🏆, Rang-Abzeichen ★n auf Karten, Toast-Zusammenfassung „+19 more promotions“, Handy ohne Überlauf, keine Konsolenfehler.

## v0.19 – Context Window & Rival Seasons (Spezifikation)

**Methode:** `scratchpad/sim19.js` (sim18r + echte `data-v8`; Exits unbegrenzt, Challenges 2–6 ab h6, erste Singularität sofort, weitere bei Kerngewinn ≥ bisherige Kerne, Perks billigste zuerst bis 50 % der Kerne, Abspann gilt als gesehen; Sim-Fix Kaufschleife bei `no_auto`), `an19.js`, engagierter Spieler 40 h, **12 Seeds, Median**. Neuheit = v0.18 + Erfolg, Skin, Singularität, Perk, Stern, neue Term-Sheet-Karte, Feud-Sieg; Exits zählen nicht. v0.19-Modell per `V19=1`.

### Befund (v0.18, h6–40)
- Neuheiten je 2 h: **21,5 14,5 4 13 17 9,5 6,5 | 1 2,5 2 1 3,5 1 1 0 1,5 0** (h20–40: 16, davon 11 Beförderungen). Längste Lücke **224 min** (218–242); 1470 von 2040 min in Lücken > 30 min.
- **Leer** (letzte Neuheit, h): Liga 0,8 · Feuds 5,9 · Forschung 8,3 · Skins 8,4 · Stufen/KIs/CEOs/Deko 8,7 · Vorstand 14,1 · Challenges 14,3 · Perks/Kapitel 12 17,3 · Term Sheets 23 · Erfolge 24 · Singularitäten 26 (SG1–7: 13,6/14,4/15,0/15,6/17,3/18,9/27) · Sterne ★1–4 18,9/19,6/26,9/28,9 (★5 braucht SG8 > 40 h). Nur Beförderungen tröpfeln bis 38 h.
- **Schleife:** nach SG steht Stufe 7 in < 1 min, Einkommen ab h19 flach (10^36,7/s), h20–40 nur ~5 Exits mit 2–7 h Warten.
- **Ziel nach SG1:** Kapitel 11/12 → fertig 17,3 h; danach nur der nächste Stern, ab h29 nichts Erreichbares.
- **Erfolge:** 29 in h0–1, 14 h1–4, 4 h4–6, 6 h6–10, 7 h10–20, **1 h20–40**; „Serial Seller“ doppelt (`a_prestige_5`, `a7_deals_10`).

**Ziel:** ab der ersten Dyson-Stufe (~8,5 h) ein sichtbar wachsendes Dauerziel bis ~38 h plus wiederkehrende Rivalen-Saisons. Alles hängt an „Stufe 7 einmal erreicht“ → h0–6 unverändert. Save-`VERSION` bleibt 7; `data-v9.js` nach `data-v8.js`, `ctx.js` nach `deals.js`; `sw.js` `CACHE_VERSION = 'tt-cache-v19-1'`.

### 1. Context Window (L; neu `js/ctx.js` = `KI.ctx`, `economy.js`, `state.js`, `pixel.js`, `ui.js`)
- Öffnet beim ersten `s.level >= 7`. 12 Stufen **8K 16K 32K 64K 128K 256K 512K 1M 2M 4M 10M ∞**. Stufe k braucht **Füllung** (Minuten auf Stufe 7, `C.check()` 1×/s aus `E.tick`) `T = 40,50,70,90,110,130,140,150,150,150,150,150` **und** einen **Prompt**: `visitors`+10 · `feuds`+1 · `prestige`+2 · `singularity` 1 · `promotions`+3 · `research` 20 · `halluc_fixed`+15 · `feuds`+3 · `visitors`+25 · `feuds`+2 · `stars` 3 · `feuds`+3. „+n“ = seit Stufenbeginn über Schnappschuss `s.ctx.base[type]` und neues `E.metric(type)`. Werte als `DEF` in `ctx.js` (wie `chron.js`), Daten liefern nur Texte.
- Stufe fertig: `k++`, `fill = 0`, neuer Schnappschuss, `E.earn(600 × E.gross())`, `KI.emit('ctxstage')`, Banner „CONTEXT WINDOW 128K“ + `doneText`, `A.milestone()`, `P.flashGold()`. Banner wartet wie Kapitel-Banner (`KI.chron.free()`, kein `bannerBusy`/SOLD/Welcome back/Abspann). **Wirkung** `recalc()`: `f.exitInv *= 1 + 0.01·k`.
- **Save** `s.ctx = {open, k, fill, base}`; normalize: `open` bool (Fallback `level >= 7 || singularities >= 1`), `k` Int 0..12, `fill` 0..T[k]·60, `base` nur bekannte Typen endlich ≥ 0 (fehlt → Schnappschuss beim nächsten Check; beim Laden schließt keine Stufe). Überlebt Exit, Challenge, Singularität. Offline +50 % der Zeit, wenn auf Stufe 7 gespeichert (max 4 h).
- **Büro:** Panel an der Rückwand rechts vom Regal (x 154–250, y 3–21, ±8 px), vor `open` unsichtbar; Breite `12 + 7·k` px (0 = Rollladen, ∞ = 96), innen fallende 2×3-px-Token-Glyphen in Skin-Datenfarbe (≤ 12 Rechtecke/Frame, RUHIG statisch), gecachte Ebene (Signatur `k`), 1 s Aufziehen. Hover wie Regal: „Context Window 128K · 256K: 62 % · Prompt 1/3“.
- **ZENTRALE:** Box `#hq-ctx` oben in `#hq-r` (12 Punkte, Füllbalken, Prompt + Fortschritt, „+1 % exit investors per stage“). HUD-Chip `#ctx-chip` „🪟 128K · 62 %“ → ZENTRALE. **Gestapelt:** Box volle Breite über `#hq-chron`, Chip bricht um, Ellipse.

### 2. Rival Seasons (M; `board.js`, `league.js`, `pixel.js`, `state.js`)
- `s.board.season` (Int ≥ 1), `s.board.sstep = {}` (Rivale → 0..3), `feud[r]` = höchste gewonnene Saison (alte 1 = Saison 1). Saison n → n+1, wenn alle 5 `feud ≥ n`, Context Window offen, `singularities ≥ n−1`; dann `sstep = {}`, Toast „⚔ SEASON 3 · The rivals are back“, News aus `seasonIntro`.
- Saison 1 = v0.18 (+ Filter `season === 1`). Ab Saison 2 Karten mit `rival`, `season: 2`, `step` 1–3 (kein `after`): Gating `feud[r] < season && step === (sstep[r]||0)+1`, beim Zeigen `sstep[r] = step`; `feudDue`/`chainOf`/`rivalLine`/`feudInfo` saisonbezogen. Ab Saison 3 dieselben Karten: Schritt 1 mit Text aus `seasonTaunts[rival][n−3]`, Showdown `chance.p − 0.05·(n−2)` (≥ 0,4), `cost.secs × (1 + 0.25·(n−2))`, danach `normOne`-Klemmen. Rematch-Regel bleibt.
- Sieg: `feud[r] = season`, Toast „🏆 Season 3: You outplayed Entropic!“. Kopf „RIVAL MOVE · Entropic · S3 · 1/3“, Liga-Tag „S3 ⚔ 1/3“ / „🏆3“; Wimpelfarbe = `feud[r]` (Bronze, Silber, Gold, Neon, ab 5 Skin-Akzent), `feudSig` mit Werten.
- `E.check('feuds')` = Summe der `feud`-Werte (Saison 1 identisch); neuer Typ `seasons` = `season − 1`. normalize: `season` Int 1..99 (sonst `1 + min feud`), `sstep` Rivalen-ids Int 0..3, `feud` Int 1..99.

### 3. Späte Karten & Term Sheets (S)
`board.js pick()` filtert zusätzlich `(minCtx||0) ≤ ctx.k` (Regel 2 zeigt Ungesehenes zuerst). `deals.js`: Feld `minSg` normieren, Pool `minSg ≤ singularities`. `state.js` merged `boardEventsV9`, `termSheetsV9`, `achievementsV9`.

### 4. Erfolge (S; `economy.js` Typen `ctx`, `seasons` + `reqText`)
**Neu (14, Sim-Zeitpunkt h):** `ctx` 1/6/12 (9,6/19,9/38) · `seasons` 2/4/6 (14/26/37) · `singularity` 6 (17,7) · `perks` 12 (16) · `stars` 1/3 (18/26) · `prestige` 25 (33) · `promotions` 55 (27) · `deals_unique` 14 (~25) · `totalEarned` 1e40 (19). **Geändert:** `a_total_1brd` (1e15, 6 min nach 1e12) → 1e30 „Nonillion Total“ (~10 h); `a7_deals_10` → „Repeat Vendor“. Danach: h0–1 28 · h6–10 7 · h10–20 15 · **h20–40 8**; Skins (10/20) und Kapitel 10 (45) unberührt.

### Ziel-Sim (12 Seeds, Median, h6–40)
| | v0.18 | v0.19 |
|---|---|---|
| je 2 h ab h20 | 1 2,5 2 1 3,5 1 1 0 1,5 0 | 8 8 8,5 8 7,5 7,5 6,5 7 6,5 6,5 |
| Neuheiten h6–40 / h20–40 | 100 / 16 | 212 / 75 |
| längste Lücke | 224 min (218–242) | **66 min** (46–95) |
| min in Lücken > 30 / Lücken > 60 | 1470 / 9,5 | 548 / 1 |
| Context 1/4/8/12 · Saisons 2…7 | – | 9,6/15,5/27,2/38 h · 8,5/14/20,5/25,8/31,2/37,3 h |
| Kapitel 9–12 · SG1 | 8,3/10,0/14,4/17,3 · 13,6 h | 8,3/9,6/13,7/16,2 · 13,0 h |

Kapitel 1–8 in allen 12 Seeds **minutengleich**.

### Haiku: `js/data-v9.js`
```js
window.KI = window.KI || {}; KI.DATA = KI.DATA || {};
KI.DATA.ctxStages = [ // 12, nur Texte
  { name: '8K', title: 'Sticky Note Memory', doneText: 'The window opens a crack. The AI remembers your name. Mostly.' } ];
KI.DATA.boardEventsV9 = [ // 15 Saisonkarten (5 Rivalen × step 1–3) + 24 bd9_* (je 2 × minCtx 1..12)
  { id: 'fd2_grs_1', rival: 'GRS', season: 2, step: 1, title: 'They Are Back',
    text: 'Goggle DeepMined renamed its model again and calls it a comeback.',
    options: [ { label: 'Send Flowers', effects: [{ type: 'fp', secs: 300 }], resultText: 'Passive-aggressive tulips. Research loves it.' },
               { label: 'Leak Benchmarks', effects: [{ type: 'rival', target: 'GRS', pts: -80 }], resultText: 'Their slide deck takes a hit.' } ],
    timeout: { effects: [], resultText: 'You ignore them. They post about it.' } } ];
KI.DATA.seasonTaunts = { DWL: [/* 5 für Saison 3..7 */], FLK: [], GRS: [], SCH: [], NNA: [] };
KI.DATA.seasonIntro = [ /* 6, Platzhalter {n} */ ];
KI.DATA.termSheetsV9 = [ /* 4, Schema data-v7 + minSg 2/4/6/7 */ ];
KI.DATA.achievementsV9 = [ /* 14 wie Punkt 4, ids a9_* */ ];
```
**Regeln:** Schritt 3 = Showdown mit `trophy: true`, sichere Option (`cost` + Plus) + `chance` (p 0,55–0,7); Effekte in v0.9-Bereichen, Term Sheets in v0.17-Bereichen (halbierte Werte). Nur Parodie-Namen aus `D.stocks`/`D.rivals`; title ≤ 26, text ≤ 120, resultText/Taunt ≤ 80, doneText ≤ 90 Zeichen. Die zwei Erfolgs-Änderungen trägt Sonnet ein.

### Aufwand & Risiken
1 L · 1 M · 2 S (≈ v0.17). **Banner-Stau** nach SG (Stufe + Kapitel + Saison) → eine Warteschlange, Saison nur Toast. **Challenge-Läufe** unter Stufe 7 pausieren die Füllung (gewollt, im Prompt erwähnen). **Panel/Wimpel** nur Skin-Variablen, keine Klickflächen überdecken; 5 Skins, 375 px, 820×1180 prüfen. **Ab Saison 3** wiederholen sich Karten (nur Taunt neu); Abwechslung tragen Prompts und `bd9`-Karten. **Balance:** +12 % Exit-Investoren und 600-s-Belohnungen ziehen Kapitel 11/12 um ≤ 6 % vor (nur > h8). **Tests:** neu `test19` (normalize-Müll `ctx`/`season`/`sstep`, Delta-Prompts, keine Stufe beim Laden, Saisonwechsel, Gating `season/step/minCtx/minSg`, `feuds`-Summe, ohne `data-v9`); `test18` an `feuds`-Summe anpassen.

## Umsetzungsstand v0.19

**Umgesetzt (alles aus der Spezifikation; Save-`VERSION` bleibt 7, `sw.js` = `tt-cache-v19-1`, `data-v9.js` nach `data-v8.js`, `ctx.js` nach `deals.js` in `index.html`; `SHELL` listet keine JS-Dateien).**
- **Context Window (`js/ctx.js` = `KI.ctx`)**: `DEF` (Fuellung 40,50,70,90,110,130,140,150×5 min + Prompt je Stufe) liegt im Code, `D.ctxStages` liefert nur `title`/`doneText` (Fallback „The context window grows to 8K.“). `C.check(dt)` laeuft 1×/s aus `E.tick` (`achTimer`, hinter `chron.check`): oeffnet beim ersten `level >= 7` (Toast, `ctxopen`, Schnappschuss `s.ctx.base` aller 8 Prompt-Typen), Fuellung zaehlt nur auf Level 7 (Challenge-Laeufe darunter pausieren). Stufe schliesst, wenn Fuellung voll **und** Prompt erfuellt **und** `ready()` (kein Modal/SOLD/Welcome back/Abspann/Tutorial/Vorstandskarte/Stufen-Banner, `U.bannerBusy()` leer) → kein Banner-Stau nach der Singularitaet; die Stufe wartet statt zu stauen. Danach: `k++`, `fill = 0`, neuer Schnappschuss, `E.earn(600 × E.gross())`, Banner „CONTEXT WINDOW 128K“ + `doneText`, News, `A.milestone()`, `P.flashGold()`, `KI.emit('ctxstage')`. Direkt nach Laden/`statereplaced` schliesst der erste Check nie eine Stufe. `E.metric(type)` (neu, `economy.js`) liefert die Prompt-Zaehler; `recalc()`: `exitInv *= 1 + 0.01·k`. Offline: `C.offline(sec)` (aus `E.applyOffline`) +50 % der Zeit (max. 4 h Basis), nur wenn auf Level 7 gespeichert, schliesst keine Stufe. Welcome back zeigt eine Zeile „Context“.
- **Save**: `s.ctx = {open, k, fill, base}` (`C.normalize`, Fallback in `state.js`: `open` fehlt → `level >= 7 || singularities >= 1`, `k` 0..12, `fill` 0..T[k]·60, `base` nur bekannte Typen endlich ≥ 0), `board.season`/`board.sstep`, `board.feud[r]` = Int 1..99 (alte `1` = Saison 1). `season` fehlt → `1 + min feud` **nur wenn das Context Window offen ist** (sonst Saison 1; sonst haetten Saves mit frueh gewonnenen Feuds schon vor dem Dyson-Raum Saison-2-Karten). Alte Saves verlieren nichts.
- **Anzeige**: ZENTRALE-Box `#hq-ctx` (12 Punkte, Fuell- und Prompt-Balken, „+1 % exit investors per stage · now +k %“, Hinweis zu Challenges; Ellipse/`overflow-wrap`), HUD-Chip `#ctx-chip` „🪟 128K · 62 %“ (bei voller Fuellung „… · prompt 1/20“; einzeilig mit Ellipse, bricht auf dem Handy nie um, Klick → ZENTRALE), Panel an der Rueckwand (`pixel.js drawCtxPanel`, x154/y3, 96×18): Fensterbreite 12 + 7k px, k = 0 Rollladen, gecachte Ebene je (k, Skin-Datenfarbe), 1 s Aufziehen (RUHIG: sofort), ≤ 12 fallende 2×3-Glyphen (RUHIG statisch), Fuell-Linie unten, Hover „Context Window 128K · 256K: 62 % · Prompt 1/20“ (`P.ctxAt`). Wimpel (Regal): Farbe = hoechste gewonnene Saison (1 Bronze, 2 Silber, 3 Gold, 4 Skin-Datenfarbe/Neon, ab 5 Skin-Akzent; ab Saison 2 weisser Glanzpunkt; die Rivalenfarben aus v0.18 entfallen); `feudSlots`/`feudSig` tragen den Wert (≤ 5), Regal-Ebene baut bei Skinwechsel neu. `drawCtxPanel`/`drawShelf` allozieren pro Frame nichts.
- **Rival Seasons (`board.js`)**: `B.seasonCheck()` (alle 2 s in `B.frame`, nur ohne offene Karte): alle 5 Rivalen `feud ≥ n`, `ctx.open`, `singularities ≥ n−1` **und** Daten fuer Saison ≥ 2 vorhanden → `season++`, `sstep = {}`, Toast „⚔ SEASON 3 · The rivals are back“, News aus `seasonIntro[(n−1) % len]`, `emit('season')`. Saison 1 unveraendert (`after`-Ketten). Ab Saison 2: `chainOf(rv, n)` nach `step`, Gating `feud < season && step === sstep+1` (Rematch des Showdowns: `sstep` am Ende, Regel „nach 2 anderen Karten“ bleibt), `sstep[r]` wird beim Zeigen gesetzt; ab Saison 3 dieselben Karten (`season: 2`), Schritt 1 mit `seasonTaunts[rival][n−3]`, Showdown `chance.p − 0,05·(n−2)` (≥ 0,4) und `cost.secs × (1 + 0,25·(n−2))` vor `normOne`. Sieg: `feud[r] = season`, Toast „🏆 Season 3: You outplayed Entropic!“, Kopf „RIVAL MOVE · Entropic · S3 · 1/3“, Liga-Tag „S3 ⚔ 1/3“ / „🏆3“. `E.check('feuds')` = Summe der Werte, neue Typen `ctx`, `seasons` (= `season − 1`) samt `reqText`. Ohne Saison-Karten in den Daten wechselt die Saison nie und es erscheinen keine Rivalen-Karten einer fremden Saison.
- **Gating/Daten**: `pick()` filtert `minCtx ≤ ctx.k` (Regel 2 zeigt Ungesehenes zuerst); `deals.js` normiert `minSg` (0..99), `makeOffer` nutzt `minSg ≤ singularities`; `state.js` mergt `boardEventsV9`, `termSheetsV9`, `achievementsV9` und legt alle `data-v9`-Felder leer an (Datei darf fehlen).
- **Erfolge**: `a_total_1brd` → 1e30 „Nonillion Total“, `a7_deals_10` → „Repeat Vendor“ (Namen jetzt eindeutig; bereits vergebene Erfolge bleiben). Die 14 neuen `a9_*` kommen aus `data-v9.js`.

**Sim-Gegenprobe (12 Seeds, Median, 40 h, wie Spec-Methode). `sim19r.js` = `sim19.js` mit echter `ctx.js`, echter `data-v9.js` und echter `B.pick()`/`B.seasonCheck()` statt Modell (`REAL19=1 TAUNT=1`; Taunt-Texte ab Saison 3 zaehlen als Neuheit wie im Spec-Modell). „Vorher“ = dieselbe Infrastruktur ohne `ctx.js`/`data-v9` (`NOCTX=1 NOV9=1`).**
| | vorher (v0.18) | nachher (v0.19) | Ziel-Sim |
|---|---|---|---|
| Neuheiten je 2 h h6–40 | 21 20 2 17 16,5 9 6 \| 1 3 2 2 4,5 0 1 1 1,5 0 | 21 26 14 21 29 18,5 12,5 \| 7 13 8,5 8 9 6 7 6 8,5 5 | ab h20: 8 8 8,5 8 7,5 7,5 6,5 7 6,5 6,5 |
| Neuheiten h6–40 / h20–40 | 103,5 / 16 | 225,5 / 78 | 212 / 75 |
| längste Lücke | 220 min (184–257) | **76 min** (61–108) | 66 (46–95) |
| min in Lücken > 30 / Lücken > 60 | 1495 / 9 | 611 / 2 | 548 / 1 |
| Context 1/4/8/12 | – | 9,5 / 15,4 / 25,2 / 36,8 h | 9,6/15,5/27,2/38 |
| Saisons 2…7 | – | 8,5 / 14,2 / 20,4 / 26,4 / 33,5 / 39 h (7/12 Seeds) | 8,5/14/20,5/25,8/31,2/37,3 |
| Kapitel 9 / 10 / 11 / 12 (h) | 8,4 / 9,6 / 14,0 / 17,0 | 8,4 / 9,9 / 14,1 / 16,1 | 8,3/9,6/13,7/16,2 |
| SG1…SG6 (h) | 13,3 14,0 14,6 15,2 17,0 18,4 | 13,3 14,0 14,6 15,2 16,5 17,9 | SG1 13,0 |
**Kapitel 1–9 in allen 12 Seeds minutengleich** (K1–9 identisch, K10 +3,1 % durch die 14 neuen Erfolge, K11 +0,3 %, K12 −5,6 % ≤ 6 %). Lueckenliste h6–40 (> 30 min, Beispiel Seed 1): 7,6–8,2 · 19,6–20,3 · 20,8–21,5 · 25,1–25,8 · 26,3–27,3 · 27,9–28,8 · 29,3–29,8 · 29,9–31,0 · 32,4–33,1 · 34,6–35,3 · 35,7–36,2 · 37,9–38,6 · 39,2–40,0 h (je Seed 11–16 Luecken; vor h19 nur h7–9 und h12–17 vereinzelt). Alle Ziele bis auf die Lueckenlaenge (76 statt 66 min, Streuung 61–108) und die Saisons 6/7 (+2 h) getroffen; die Spec laesst keinen Spielraum in `DEF`, Nachjustieren hat nur die Datenwerte (Vorschlaege unten in der Antwort) – nicht angefasst. Ohne Taunts als Neuheit: 204 / 61, laengste Lücke 94 min.

**Tests**: `scratchpad/test19.js` (Fixture mit den 2 Spec-Beispielen + Ketten fuer alle Rivalen; `NOV9=1` ohne Datei; `REAL=1` zusaetzlich Struktur-/Laengenpruefung der echten `data-v9.js`): Fuellung/Level 7/Challenge-Pause, Stufe nur mit Fuellung **und** Prompt, Delta-Prompts, alle 12 Stufen, Reward 600×gross, Exit-Bonus (auch ×IPO), Warteschlange (Banner, Modal, Abspann, SOLD, Tutorial), keine Stufe beim Laden, Offline, normalize-Muell (`ctx`, `season`, `sstep`, `feud`, `base`), Saisonwechsel inkl. `sg`-Gating, S2-Ablauf mit Rematch und Sieg, S3+ Taunt/Haerte (Klemmen), Wimpel/Slots/Tag, `minCtx` und `minSg`, Erfolge/Umbenennungen/Namenseindeutigkeit, Exit/Challenge/Roundtrip, Fehlen von `data-v9`, Render ohne Wurf, keine Allokation im Panel-Pfad. `test17` (Cache-Version v19-1) angepasst; `test10–13/16–18` unveraendert gruen.

### Hinweis Browsertest (offen)
Nicht im Browser geprueft (Vorgabe): Panel-Optik/Position vor der Rueckwand in allen 8 Raeumen, 5 Skins, 375 px / 820×1180, HUD-Chip-Umbruch, Box in der ZENTRALE.

### v0.19 – Nachjustiert im Browsertest (Chef)
- Sonnet-Wertvorschläge übernommen: a9_seasons_6 → 5 Saisons, a9_prestige_25 → 20 Resets, a9_unique_14 → 12 Käufer („A Dozen Suitors“); ids bleiben gleich (Save-Kompatibilität). test19-Erwartung angepasst.
- Geprüft: Late-Game-Stand Stufe 7, Context-Panel an der Rückwand + Wimpelreihe, HUD-Chip „128K · 76 %“, Stufe wartet auf Prompt, Saison-2-Banner, HQ-Box über der Chronik, Handy-Chip ohne Umbruch, Tablet volle Breite, keine Konsolenfehler.

## v0.20 – Online (Umsetzungsstand)
**Login, Cloud-Spielstand und Bestenliste – selbst gehostet in `../serve.js`, nur node-Bordmittel, keine Pakete, keine fremden Dienste. Per Fake-DOM- und Server-Tests geprüft (`testapi.js`, `testonline.js`); Browser-Sichtprüfung steht aus.**

**Alles läuft lokal auf dem eigenen Rechner.** Konten und Cloud-Stände liegen **außerhalb des ausgelieferten Ordners** in `..\Tycoon-data\` (`tycoon-db.json` + `saves\<id>.json`; per Umgebungsvariable `TT_DATA` änderbar); die Bestenliste zeigt nur Spieler, die **denselben Server** benutzen (z. B. Familie im selben WLAN, falls der Rechner erreichbar ist). Für ein echtes Internet-Ranking bräuchte es Hosting (Prozess dauerhaft, Backups) **und https** (sonst Passwörter/Cookies im Klartext); der Cookie bekommt `Secure` automatisch bei https bzw. `x-forwarded-proto: https`. Ohne den Server (file://, andere Hoster) bleiben alle Online-Funktionen unsichtbar, das Spiel läuft unverändert.

**Dateien.** Neu: `server/api.js` (API), `server/db.js` (JSON-DB), `ki-idle/js/online.js` (`KI.online`). Geändert: `serve.js` (exportiert `createServer({root, dataDir, now, limits, flushMs, quiet})`, startet nur bei `require.main === module`, flush bei SIGINT/SIGTERM/SIGHUP/exit), `ki-idle/index.html` (`#hq-online`, Script), `css/style.css` (Block „v0.20 Online“), `js/ui.js` (Options-Hook `KI.online.build`), `js/main.js` (`KI.online.init()`), `sw.js` (`tt-cache-v20-1`, `/api/` wird nie abgefangen/gecacht).

**Statik gehärtet.** `decodeURIComponent` in try/catch (400), NUL → 400, jedes Pfadsegment mit „.“ am Anfang (`.data`, `..`, `.git`) sowie `: * ? < > | "` → 403, `/server/…` und `/serve.js` → 403, Datenordner (auch ohne Punkt, auch im Root) per `path.relative` und zusätzlich per `realpath` (8.3-Kurznamen/Links) gesperrt. (Nachbesserung siehe unten: Allowlist, `~`, Groß-/Kleinschreibung.) Header: `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `X-Frame-Options: SAMEORIGIN`, `Cache-Control: no-store`. Drachenhort unverändert (`/` liefert weiter `index.html`).

**API (`/api/…`, nur JSON, kein CORS, Antworten `{ok, …}`).**
| Route | Zweck |
|---|---|
| `POST register {name,password}` | Konto + Session (Cookie), Name 3–16 `[A-Za-z0-9_-]`, case-insensitiv eindeutig, reservierte Namen (admin, toki, system, root …), Passwort 8–128 |
| `POST login` / `POST logout` / `GET me` | Anmelden (einheitlich „Wrong name or password.“), Abmelden, Status inkl. Save-Meta |
| `GET save` / `PUT save {save, rev}` | Cloud-Stand (Objekt, ≤ 512 KB) holen/ablegen; `rev` = zuletzt bekannte Revision, sonst **409** `{code:'conflict', save:meta}`; max. 1 PUT / 20 s / Nutzer (429 + `Retry-After`) |
| `GET leaderboard?board=&limit≤50` | Boards `earned`, `investors`, `ctx`, `ach`, `feuds`; Antwort `rows[{rank,name,value,me}]`, `total`, `me{rank,value}` (eigener Rang auch außerhalb der Top 50) |
| `POST password {old,next}` / `DELETE account {password}` | Passwort ändern (andere Sessions werden abgemeldet) / Konto samt Cloud-Stand löschen |

**Sicherheit.** Passwörter: `crypto.scrypt` (N=16384, r=8, p=1, 16-Byte-Salt je Nutzer, 64-Byte-Hash), `timingSafeEqual`; bei unbekanntem Namen wird trotzdem ein Dummy-Hash gerechnet (keine Enumeration per Timing). Sessions: 32 Zufallsbytes, in der DB nur als sha256, 30 Tage, max. 5 je Nutzer (älteste fliegt), Cookie `tt_session` (HttpOnly, SameSite=Lax, Path=/, Secure bei https). CSRF: alle nicht-GET-Aufrufe brauchen `X-TT: 1`, `Content-Type: application/json` und – falls vorhanden – passenden `Origin`/`Referer` (`null` und fremde Hosts → 403). Rate-Limits im Speicher: Login/Register/Passwort/Löschen je IP und je Name 10 / 15 min (429), Sperre auch für das richtige Passwort, IP = Socket-Adresse (kein `X-Forwarded-For`). Body-Limit 512 KB (413, Verbindung wird beendet). DB: atomar (`.tmp` + rename), gebündelt (≤ alle 2 s), Flush beim Beenden; kaputte/falsch strukturierte Datei → Kopie `tycoon-db.json.corrupt-<zeit>`, leerer Start, nie stilles Löschen. Keine E-Mail, keine echten Personendaten; öffentlich sichtbar ist nur der gewählte Name samt Bestenlisten-Werten.

**Cloud-Save und Plausibilität.** Der Client schickt den Spielstand (≈ 8 KB), **keine Punkte**; der Server leitet daraus Werte ab: `totalEarned`, `investors`, `ctx.k`/`ctx.fill` (Wert = k·10000 + Füllung s), Anzahl Erfolge, Summe `board.feud` (Rivals beaten inkl. Saisons). Unplausibel = gespeichert, aber `flagged=true` und **nicht in der Bestenliste** (Grund im Server-Log): Erdwerte/Erfolge/Feuds/Context sinken; Sprung > 10^(1+2·h) bei Einnahmen (h = Echtzeit seit dem letzten guten Upload, max. 30 d), Investoren 10^(1+h), Erfolge +30+30h, Feuds +10+10h, Context +3+h; erster Upload: Einnahmen ≤ 10^(12+5·Spielzeit-h). Basis ist immer der **letzte gute** Upload, ein Flag fällt von selbst, sobald ein Stand wieder plausibel ist; die Liste zeigt je Nutzer die Bestwerte (Investoren dürfen nach einer Singularität sinken). Wer einen älteren Stand/Backup zurückspielt, ist bis zum Überholen des alten Werts ausgeblendet – gewollt. Das ist nur eine Hürde gegen offensichtliches Cheaten; ein Idle-Spiel bleibt clientseitig.

**Client (`online.js`).** Erkennung per `GET /api/me` (bei file://, fehlender API, Netzfehler, fremder Antwort: Online-UI bleibt `display:none`, Spiel unverändert). **Options → „ONLINE ACCOUNT“**: „Sign in / Create account“ (Spiel-eigenes Formular, `type=password`, `autocomplete` username/current-password/new-password, Enter sendet, Esc schließt, Tasten werden im Feld nie ans Spiel gereicht; Passwörter werden nirgends gespeichert und nach Erfolg geleert); angemeldet: Name, „Cloud save: synced 2 min ago“, Sync now, Sign out, Change password, Delete account (Passwort + Warntext). **ZENTRALE → Box „ONLINE RANKS“** (`#hq-online`, unter der Liga): 5 Board-Knöpfe, Top 50 (scrollbar, Zeilen mit Ellipse), eigene Zeile hervorgehoben, „You: #73 · …“ außerhalb der Top 50, „Sign in to join the leaderboard“, Refresh, Lade-/Fehlerzustände; Farben nur über CSS-Variablen (alle 5 Skins), Handy: gestapelt, keine Überläufe; automatische Aktualisierung alle 2 min, solange HQ offen ist. **Sync:** alle 2 min nur bei Änderungen (Signatur ohne `lastSave`/`market`/`hist`), 1,5 s nach Exit/Singularität/`statereplaced` (Import, Restore, Reset), beim Schließen/Verstecken per `fetch(keepalive)`. **Nie ohne Wahl überschreiben:** weicht der Cloud-Stand vom Gerät ab (andere Revision und andere Eckwerte), erscheint „Cloud save found“ (Geld, Level, Investoren, Spielzeit, Datum beider Seiten) mit „Use cloud save“ (lokales Backup `cloud` über das bestehende Backup-System, dann Übernahme) / „Keep this device“ (Revision wird bestätigt, der nächste Sync ersetzt die Cloud). Das Modal wartet wie Term Sheets/Welcome back/Abspann/Tutorial/Vorstandskarte, bis nichts anderes offen ist; bei Esc ohne Wahl bleibt der Konflikt offen, es wird nicht hochgeladen, Options zeigt „Resolve cloud save…“. Server-409 (anderes Gerät war schneller) führt in dieselbe Auswahl. Lokal gemerkt: nur `token_tycoon_online_v1` = `{name, rev, sig, t}`.

**Tests (scratchpad).** `testapi.js` (Registrierung/Login/Logout, falsches Passwort + Timing, 429, CSRF/Origin/Content-Type, Session-Ablauf + Limit 5, Save-Roundtrip, 409, 20-s-Limit, Plausibilität/flagged, alle Boards + eigener Rang, Passwort/Löschen, keine Klartext-Daten in der DB, Neustart-Persistenz, 20 Pfad-Sperren inkl. `%2e`-Varianten, echte Wurzel, Body-Limit, kaputte DB, Flush) und `testonline.js` (ohne API ausgeblendet, echter Server hinter Fake-`fetch`: Formulare, Konflikt-Modal inkl. Warteschlange, Use/Keep, 409, Sync/flush/keepalive, 429-Wartezustand, Tastenkürzel in Eingabefeldern, Passwort/Löschen, `sw.js`). `test10–13`, `test16–19` grün (`test16/17/19`: erwartete Cache-Version auf `tt-cache-v20-1`).

**Offen (Browser):** Optik/Umbruch von Box + Formularen in allen 5 Skins, 375 px und 820×1180; echter Flow mit Passwortmanager; Ladeverhalten des Service Workers nach dem Update; Verhalten beim Schließen des Tabs (keepalive).

### v0.20 – Nachbesserung nach Security-Review (8 Funde)
1. **Datenordner außerhalb des Roots** (Standard `..\Tycoon-data`, `TT_DATA`); vorhandenes `Tycoon\.data\tycoon-db.json` wird beim Start einmalig übernommen (nie über ein vorhandenes Ziel), Original → `.migrated`. Statik zusätzlich: `fs.realpath.native` + erneute Prüfung des echten Pfads, Sperrliste case-insensitiv (`server`, `serve.js`, `tycoon-data`, `node_modules`), Segmente mit „.“ am Anfang, „~“ (8.3-Kurznamen), NTFS-Sonderzeichen oder Punkt/Leerzeichen am Ende → 403, **Allowlist der Endungen** (html, css, js, json, webmanifest, png, svg, ico; alles andere 403).
2. Case-Sperre (`/Server/api.js`, `/Serve.js`) durch 1 abgedeckt.
3. **Plausibilität neu:** Zeit kommt vom Server (nie vom Client): Echtzeit seit dem letzten guten Upload, wirksame Stunden = min(Echtzeit, Δ Spielzeit + 8 h Offline-Gutschrift); Spielzeit darf nicht schneller wachsen als Echtzeit; Einnahmen ≤ max(Basis, 1e9)·10^(2+3·h); Investoren ≤ (Singularitäten+1)·20·(Einnahmen/2e16)^0,2 + 100 (Formel aus economy.js, großzügig) und Sprung ≤ 10^(1+h); Erfolge ≤ 150 (Spiel hat 81); Feud-Siege ≤ 5·(Singularitäten+2); Context-Stufe > 0 nur ab Level 7 bzw. nach einer Singularität und höchstens, was die kumulierten Mindestfüllzeiten (ctx.js DEF, ×2 Offline-Spielraum) zur Spielzeit erlauben; Singularitäten ≤ 2 + 2·Spielstunden. **Erster Upload** (schon weit fortgeschrittener lokaler Stand) ist ok, wenn er in sich stimmt und Einnahmen ≤ min(1e150, 10^(14+1,5·Spielzeit-h)) (Sim: 40 h ≈ 1,5e30); die harte Zeitbremse gilt für Sprünge danach. Grenze bleibt: ein vollständig stimmig erfundener Stand fällt nicht auf – Ziel ist nur, offensichtliches Cheaten aus der Liste zu halten.
4. **Lesefehler ≠ ENOENT** (z. B. EBUSY): `db.broken`, Schreiben dauerhaft gesperrt, API 503 `broken`, Meldung im Serverfenster – nie eine leere DB über die vorhandene Datei.
5. **Lockfile** `tycoon.lock` (pid + Token; verwaistes Lock mit totem Prozess wird übernommen). Zweite Instanz (z. B. 8080 und 8090): Statik und Spiel laufen, **API 503 „Online features are running in another window.“**, schreibt nie; der Client blendet Login/Rangliste aus und zeigt den Hinweis unter Options → Online.
6. **Schreibfehler (EPERM/EBUSY)**: 6 Versuche mit wachsender Pause, danach bleibt `dirty` erhalten und der Flush-Timer plant mit Backoff (bis 30 s) neu.
7. **Rate-Limit**: Login/Passwort/Löschen je **Name+IP** (10/15 min), je IP gesamt 50, je Name global 100 (gegen verteiltes Raten); Registrierung je IP 10. Fremde IPs sperren das Opfer nicht mehr aus; Erfolg löscht nur den Zähler Name+IP.
8. **Saves als Einzeldateien** `saves\<id>.json` (zufällige Nutzer-ID, atomar), die DB-Datei hält nur Nutzer, Sessions und Metadaten (Rev, Zeit, Kurzinfo, Basiswerte). Alte Stände mit eingebettetem Save werden beim Start ausgelagert.
Tests: `testapi.js` (+ `testapi2.js`) deckt alle acht Punkte ab (DATA~1, /Server/api.js, ehrlicher 40-h-Verlauf mit Offline-Pause und Singularitäten nicht geflaggt, Cheats geflaggt, EBUSY-Start schreibt nicht, Lock 503, Name+IP-Limit, EPERM-Backoff, Save-Dateien); `testonline.js` prüft den 503-Hinweis.

### v0.20 – Nachjustiert im Browsertest (Chef)
- Security-Review (Opus) fand 8 Punkte, alle von Sonnet behoben: u. a. 8.3-Kurzname `DATA~1` lieferte die ganze DB → Daten jetzt in `..\Tycoon-data` (außerhalb des Web-Roots) + realpath/Allowlist; Anti-Cheat mit Serverzeit; Lockfile; Saves als Einzeldateien.
- online.js checkCloud: Sync-Merker (rev) liegt getrennt vom Spielstand. War der lokale Stand weg/leer, die Cloud aber nicht, hielt sich das Gerät für aktuell und bot den Cloud-Stand nicht an → jetzt Abfrage „Cloud save found“, wenn lokal kein Fortschritt und Cloud Fortschritt hat.
- Geprüft (127.0.0.1:8082): Sperrpfade 403, Registrieren über UI, HttpOnly-Cookie, Sync, HQ-Box ONLINE RANKS, Konflikt-Modal + „Use cloud save“ stellt Stand wieder her, Handy 375 ohne Überlauf, Konto löschen → Login 401, keine Restdaten in Tycoon-data.
- Hinweis: Port 8080 belegt ein fremdes Programm (`node tools/serve.js`), Vorschau-Server lief daher auf 8082. Zwei Server gleichzeitig (Vorschau + Spiele-starten.bat) → nur der erste hat Online-Funktionen (Lock).
