# ✦ The Comet Auction

[![make.fun bounty](https://img.shields.io/badge/make.fun-best--card--game-gold)](https://make.fun/competitions/best-card-game-20261218-0000)

**Outbid the sky. Keep your nerve.**

A bluffing auction card duel for the [make.fun best card game bounty](https://make.fun/competitions/best-card-game-20261218-0000).
Each lot, a Comet Shard is revealed centre-table. You and the Collector secretly
commit one bid card from your **face-up hands** — then both slam face-up together.
Higher bid wins the shard, but the **winning card burns**; the loser keeps theirs.
Winning cheap starves you. Winning dear starves you faster.

## How it plays

- Four sky-suits — ✧ Comet, ☾ Moon, ✦ Star, ◐ Eclipse. A bid matching the
  shard's suit resonates **+2**.
- A tie burns both bids and rolls half the shard's value into the next lot.
- Banked suit pairs pay **+3**. First to **30 points** takes the hall;
  the last three lots are Grand Lots.
- Three Collectors with readable habits to counter: **Vesper the Gambler**
  overpays early, **Mother Ledger** never overpays, **The Mirror** bids one
  above whatever you showed last lot.
- Keyboard (1–7, arrows + Enter, M sound, H help, R restart) and mouse.
  Original SVG card art and WebAudio synth sound; no network, no assets.

## Run it

Serve `game/` with any static server and open `index.html`:

```sh
python3 -m http.server -d game 8080
```

Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
(Node 22+), which copies `game/` and `screenshots/` out and writes
`dossier.json` via `vendor/makefun-game.ts`.

## Layout

- `game/src/cards.js` — bid and shard decks, resonance
- `game/src/ai.js` — the three Collectors
- `game/src/engine.js` — auction rules, scoring, suit pairs
- `game/src/art.js` — original SVG card scenes and portraits
- `game/src/audio.js` — WebAudio gavel, flips and chimes
- `game/src/render.js` — table, hands, overlays, starfield
- `game/src/main.js` — flow: title, bidding, reveal, win/loss

MIT licensed. Built for make.fun: https://make.fun/competitions/best-card-game-20261218-0000
