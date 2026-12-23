# DRACHENHORT AG – Design (v0.1)

Idle Clicker für den Browser. Du bist ein Drache, der Gold hortet, und wirst zum Chef eines Finanzkonzerns.
Sprache im Spiel: **Deutsch**. Ton: humorvoll, leicht satirisch (Fantasy trifft Hochfinanz).

## Kern-Loop
Goldhaufen klicken → Gold → Generatoren kaufen (produzieren Gold/s) → Upgrades → Epochen-Wechsel (Optik) → Prestige „Jahrhundertschlaf“.

## Technik (verbindlich)
- Reines HTML/CSS/JS, **klassische `<script>`-Tags, KEINE ES-Module** (Spiel muss per Doppelklick auf `index.html` laufen).
- Ein globaler Namensraum: `window.DH`. Jede Datei hängt sich dort an (`DH.DATA`, `DH.state`, `DH.fmt`, …).
- Ladereihenfolge in `index.html`: `js/data.js`, `js/format.js`, `js/state.js`, `js/economy.js`, `js/audio.js`, `js/fx.js`, `js/ui.js`, `js/main.js`.
- Logik-Tick 10×/s (Zeit per `Date.now()`-Differenz), Rendering per `requestAnimationFrame`.
- Speichern: `localStorage['drachenhort_save_v1']`, Autosave alle 15 s + beim Schließen (`beforeunload`). Export/Import als Base64-Text. Reset mit Bestätigung.
- Keine externen Bibliotheken, keine Bilddateien. Grafik = Emojis + CSS + Canvas.

## Dateien
| Datei | Inhalt | Zuständig |
|---|---|---|
| `index.html` | Grundgerüst, Layout-Container | Sonnet |
| `css/style.css` | Komplettes Styling, 3 Epochen-Themes, Mobile | Sonnet |
| `js/data.js` | **Nur Daten** (Generatoren, Upgrades, Erfolge, News, Boni, Epochen) | Haiku |
| `js/format.js` | Zahlenformat | Sonnet |
| `js/state.js` | Zustand, Speichern/Laden, Offline | Sonnet |
| `js/economy.js` | Kosten, Produktion, Kaufen, Prestige, Upgrades/Erfolge prüfen | Sonnet |
| `js/audio.js` | WebAudio-Sounds (synthetisch), Stumm-Schalter | Sonnet |
| `js/fx.js` | Canvas: Goldhaufen, Partikel, Zahlen-Popups | Sonnet |
| `js/ui.js` | DOM-Aufbau, Listen, Tooltips, Modals, Ticker | Sonnet |
| `js/main.js` | Start, Game-Loop | Sonnet |

## Datenformat `DH.DATA` (verbindlicher Vertrag zwischen data.js und Engine)
```js
window.DH = window.DH || {};
DH.DATA = {
  epochs: [ // Optik-Wechsel nach Gold, das in DIESEM Lauf verdient wurde (runEarned)
    { id: 0, name: 'Die Höhle',     minRunEarned: 0,   theme: 'cave' },
    { id: 1, name: 'Das Bankhaus',  minRunEarned: 1e6, theme: 'bank' },
    { id: 2, name: 'Der Glasturm',  minRunEarned: 1e9, theme: 'tower' }
  ],
  generators: [ // genau diese 8, in dieser Reihenfolge
    { id: 'kobold', name: 'Gieriger Kobold', icon: '👺', baseCost: 10, baseProd: 0.1, desc: 'Flavor-Text, 1 Satz' },
    // …
  ],
  upgrades: [
    { id: 'u_kobold_1', name: '…', icon: '…', desc: 'Effekt klar + kurzer Witz', cost: 100,
      effect: { type: 'gen_mult', target: 'kobold', value: 2 },
      req: { type: 'gen', target: 'kobold', value: 1 } },
  ],
  achievements: [
    { id: 'a_clicks_100', name: 'Fingerübung', desc: 'Bedingung in Worten', icon: '🏅',
      cond: { type: 'clicks', value: 100 } },
  ],
  bonusEffects: [ // für das seltene Bonus-Objekt (Funkelnder Edelstein 💎)
    { id: 'frenzy', name: 'Goldrausch', desc: 'Produktion ×7 für 30 s', kind: 'prod_mult', value: 7, duration: 30 },
  ],
  news: { cave: ['Schlagzeile', …], bank: [...], tower: [...] }, // je 12+ Schlagzeilen
  offlineHeadlines: ['… {gold} …'] // Zeitungstitel beim Zurückkehren, {gold} = Platzhalter
};
```

### Erlaubte `effect.type`
- `click_mult` – Klickwert × value
- `click_gps_pct` – Klick bekommt zusätzlich value % der Gold/s (z. B. 1 = 1 %)
- `gen_mult` – Produktion von Generator `target` × value
- `global_mult` – gesamte Produktion × value
- `cost_mult` – alle Generator-Kosten × value (z. B. 0.95)
- `bonus_freq` – Bonus-Objekt erscheint value-mal so oft (z. B. 1.5)
- `offline_mult` – Offline-Anteil × value

### Erlaubte `req.type` / `cond.type`
`gen` (target + value = Anzahl), `runEarned`, `totalEarned`, `clicks`, `gps`, `prestige` (Anzahl Jahrhundertschlafe), `bonusClicked`, `upgrades` (Anzahl gekaufter Upgrades), `genAll` (value = mindestens so viele von JEDEM Generator).

### Bonus `kind`
`prod_mult` (Produktion × value für duration s), `click_mult` (Klick × value für duration s), `instant` (sofort value Sekunden Produktion, duration = 0).

## Zahlen / Balancing
- Generator-Kosten: `baseCost × 1,15^anzahl` (× cost_mult).
- Meilensteine: Produktion eines Generators ×2 bei 25, 50, 100, 200, 300, 400 Stück (fest in Engine).
- Basisklick = 1 Gold.
- Prestige „Jahrhundertschlaf“: `Sagenruhm = floor(sqrt(totalEarned / 1e9)) − bisher erhaltener Sagenruhm`. Jeder Punkt: +5 % Gesamtproduktion und Klick. Ab 1 neuem Punkt möglich. Setzt Gold, Generatoren, Upgrades, runEarned zurück; behält Erfolge, Sagenruhm, Statistik, totalEarned.
- Offline: 50 % der Gold/s, max. 8 h; Rückkehr ab 60 s Abwesenheit zeigt Zeitungsseite „Der Drachenkurier“.
- Bonus-Objekt: erscheint alle 120–300 s (÷ bonus_freq), bleibt 12 s, Effekt zufällig aus `bonusEffects`.
- Erfolge: jeder gibt +1 % Gesamtproduktion.

## Generatoren (Zahlen verbindlich, nach Opus-Simulation angepasst: Bankhaus ~15–22 Min., 1. Prestige ~45–72 Min.)
| # | id | Name | Icon | baseCost | baseProd |
|---|---|---|---|---|---|
| 1 | kobold | Gieriger Kobold | 👺 | 10 | 0.1 |
| 2 | jungdrache | Brandschatzender Jungdrache | 🦎 | 120 | 1 |
| 3 | schmelze | Zinsfeuer-Schmelze | 🔥 | 1 500 | 10 |
| 4 | loesegeld | Ritter-Lösegeld-Büro | 🛡️ | 18 000 | 90 |
| 5 | filiale | Drachenbank-Filiale | 🏦 | 220 000 | 800 |
| 6 | orakel | Kristallkugel-Börse | 🔮 | 2 700 000 | 7 200 |
| 7 | hedgefonds | Hort-Hedgefonds | 📈 | 33 000 000 | 66 000 |
| 8 | zentralbank | Drachen-Zentralbank | 👑 | 400 000 000 | 570 000 |

## Look & Feel
- **Epochen-Themes** über `body.theme-cave|bank|tower`: Höhle (dunkles Braun/Fackel-Orange, Stein), Bankhaus (Dunkelgrün, Messing, Marmor), Glasturm (Nachtblau, Glas, Neon-Gold). Gold bleibt immer Akzentfarbe.
- Mitte: Canvas mit **Goldhaufen**, der logarithmisch mit dem aktuellen Gold wächst (Münz-Ellipsen), großer Drache 🐉 obendrauf. Klick = Drache wackelt, Münz-Partikel, „+X“-Popup.
- Rollender Goldzähler oben (groß), darunter „pro Sekunde“.
- Nachrichten-Ticker unten („Drachenkurier“), Schlagzeilen je Epoche.
- Kaufbare Dinge leuchten, zu teure sind abgedunkelt. Kaufmenge ×1 / ×10 / ×100 / Max.
- Sounds per WebAudio (Münzklingeln mit leichter Tonhöhen-Variation, Kauf-„Kaching“, Erfolg-Fanfare), Stumm-Schalter, Start erst nach erstem Klick.
- Zahlen: Deutsch. `< 1 000`: bis 1 Nachkommastelle; dann `1.234`; ab 1e6: `1,23 Mio.`, `Mrd.`, `Bio.`, `Brd.`, `Trio.`, `Trd.`, `Quadr.`, `Quadrd.`; danach `1,23e33`.

## Layout
- **Desktop:** links (25 %) Statistik + Erfolge-Kurzansicht; Mitte (50 %) Goldzähler + Hort-Canvas + Ticker; rechts (25 %) Tabs „Generatoren“ / „Upgrades“ / „Schlaf“ (Prestige) / „Optionen“.
- **Handy (< 800 px):** oben Goldzähler, Mitte Canvas, unten Tab-Leiste; Panels als Bottom-Sheet. Touch-Ziele ≥ 44 px.

## Roadmap
- **v0.1:** alles oben.
- **v0.2:** „Der Rivale bist du“ (Konkurrent spielt deinen alten Lauf nach), „Die Welt lief ohne dich weiter“ (Verwalter-Story bei Offline-Rückkehr), Hort schiebt die UI weg.
- **v0.3:** Entscheidungsbaum, Tages-Challenge, Skins.
