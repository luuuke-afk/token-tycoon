# TOKEN TYCOON

An 8-bit idle game about building an AI company. Start with a paperclip in a garage, automate compute cycles, hire questionable CEOs, feud with rivals and sell the company until the Singularity.

**Play:** https://luuuke-afk.github.io/token-tycoon/

Bonus game (German): [Drachenhort AG](https://luuuke-afk.github.io/token-tycoon/drachenhort/), an idle game about a dragon's hoard.

All companies, products and people in the game are fictional parodies.

## Saves

Your progress is stored in your browser. Use **Options → Export save** to back it up or move it to another device.

## Run it locally, with accounts and leaderboard

Plain HTML, CSS and JavaScript, no build step and no npm packages. You only need [Node.js](https://nodejs.org).

```
node serve.js
```

Then open http://localhost:8080/ki-idle/. On Windows you can double-click `Spiele-starten.bat` instead.

Accounts, cloud saves and the leaderboard need this server. GitHub Pages only serves static files, so those features are hidden there. Account data is stored outside this folder, in `../Tycoon-data`.

## Structure

| Path | Content |
|---|---|
| `ki-idle/` | TOKEN TYCOON |
| `index.html`, `css/`, `js/` | Drachenhort AG |
| `serve.js`, `server/` | Local server with accounts, cloud saves and leaderboard |
| `ki-idle/DESIGN.md` | Design notes (German) |
