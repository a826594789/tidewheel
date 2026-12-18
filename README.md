# TIDEWHEEL

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/a826594789/tidewheel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/a826594789/tidewheel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Both hands face up. The trump suit rotates every round — forecast the next tide, win the lanes, sink the rival.**

TIDEWHEEL is an open-information lane-duel card game against The Harbourmaster.
There is no hidden information at all: his hand sits face up at the top of the
table, the trump ("tide") suit rotates one step every round along a fully
shown chain, and a live FORECAST panel computes exactly what happens if you
end your turn now. The game is reading the table two rounds ahead — banking a
STAR card because STAR is next round's tide, or spending it now because his
face-up hand can answer it.

## How to play

- **30 lanterns** (life) each, **6 cards** in hand each — both hands face up.
- **3 lanes**: LANTERN ROW (EMBER favoured +2), HARBOUR (TIDE +2), SHRINE
  (STAR +2). Up to 3 cards per side per lane.
- **The tide wheel**: one suit is trump each round; tide cards get **+3
  power**. The FORECAST rail always shows NOW → NEXT → THEN, plus the exact
  lane margins, damage dealt/taken and resulting lantern totals if you end
  your turn now (before the Harbourmaster replies — his hand is readable, so
  you can predict the reply).
- **Energy** grows 3 → 6 over the rounds; you draw 2 cards per round.
- Click a card, then a lane — or keys **1–9** select, **Q/W/E** play to a
  lane, **Enter/Space** end turn, **A** card atlas, **R** restart, **M** mute.
- At reckoning, each lane's excess power becomes damage (capped at 9 per
  lane). Cards then discard, except **Anchor** cards, which hold their lane.
- Win by sinking the Harbourmaster to 0 lanterns, or by holding more
  lanterns after round 10.

## The cards

**48 cards** — 4 suits (EMBER ▲ flame, TIDE ≈ wave, THORN ❧ leaf, STAR ★)
× 12 ranks, every card uniquely named with its own cost (1–4), power and
ability. Eight abilities, all implemented in the engine:

| Ability | Effect |
| --- | --- |
| BURN | Rival takes 2 extra damage at reckoning |
| MEND | Restore 2 lanterns at reckoning |
| DRAW | +1 card next round |
| SHIELD | Blocks 3 damage in its lane |
| ANCHOR | Stays in its lane next round |
| GUST | +3 power if its lane is losing |
| FORECAST | +4 power if its suit is the NEXT tide |
| SURGE | +2 extra power while its suit is the tide |

Press **A** in game for the full 48-card atlas.

## Screens

Title screen over the dealt table (both hands + FORECAST chain visible),
the duel table, the 48-card atlas, and victory/defeat reckonings with a full
ledger (damage dealt/taken, lanes won/lost, best lane margin, rounds).
Deterministic staged states for screenshots: `?stage=cover|duel|atlas|victory|defeat`.

## Run it

No build step, no dependencies, no network references. Open
`game/index.html` in a browser, or serve the folder:

```sh
cd game && python3 -m http.server 8000
# then visit localhost:8000
```

The engine (`game/src/engine.js`) is pure logic with no DOM; the FORECAST
preview and the real reckoning share one computation, so the forecast can
never lie about the current table.

Entry build (make.fun): `MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` to the output directory and writes `dossier.json`.
