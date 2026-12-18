# TIDEWHEEL

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/a826594789/tidewheel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/a826594789/tidewheel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Both hands face up. The trump suit rotates every round — forecast the next tide, win the lanes, sink the rival.**

TIDEWHEEL is an open-information lane-duel card game played as a five-keeper
campaign: Pip the Lantern Boy (24 lanterns) → Sister Brine (27) → the Thorn
Gardener (30) → Madame Starling (34) → the Harbourmaster (38). Early keepers
start one energy short; the last two play at full strength with sharper AI.
After each keeper falls you draft one of three boons — +4 lanterns, a wider
opening hand, or +1 energy every round — and boons stack for the rest of the
campaign. Lose and you retry the same keeper with your boons kept.

There is no hidden information at all: the keeper's hand sits face up at the
top of the table, the trump ("tide") suit rotates one step every round along
a fully shown chain, and a live FORECAST panel computes exactly what happens
if you end your turn now. The game is reading the table two rounds ahead —
banking a STAR card because STAR is next round's tide, or spending it now
because the face-up hand across the table can answer it.

Two or more cards of one suit in the same lane form a **suit CHAIN**: every
card past the first of that suit adds +3 (a pair +3, three of a suit +6),
shown live in the lane margin and the FORECAST rail before you commit. Stuck?
Press **H** (or the HINT button): a hint search tries every legal play
against the same reckoning the FORECAST prints, selects the best swing for
its energy, and honestly says "hold" when banking for the next tide beats
every play.

## How to play

- **30 lanterns** (life) for you, 24→38 across the five keepers, **6 cards**
  in hand each — both hands face up. Draft a boon after each win (they stack).
- **3 lanes**: LANTERN ROW (EMBER favoured +2), HARBOUR (TIDE +2), SHRINE
  (STAR +2). Up to 3 cards per side per lane.
- **The tide wheel**: one suit is trump each round; tide cards get **+3
  power**. The FORECAST rail always shows NOW → NEXT → THEN, plus the exact
  lane margins, damage dealt/taken and resulting lantern totals if you end
  your turn now (before the Harbourmaster replies — his hand is readable, so
  you can predict the reply).
- **Energy** grows 3 → 6 over the rounds; you draw 2 cards per round.
- **Suit chains**: same suit, same lane — +3 per extra card (pair +3,
  triple +6), for you and for the keeper.
- Click a card, then a lane — or keys **1–9** select, **Q/W/E** play to a
  lane, **H** hint search, **Enter/Space** end turn, **A** card atlas,
  **R** restart, **M** mute.
- At reckoning, each lane's excess power becomes damage (capped at 9 per
  lane). Cards then discard, except **Anchor** cards, which hold their lane.
- Win a duel by sinking the keeper to 0 lanterns, or by holding more
  lanterns after round 10. Beat all five keepers to win the campaign.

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

Title screen over the dealt table (both hands, FORECAST chain and the
five-keeper ladder visible), the duel table, the 48-card atlas, and
victory/defeat reckonings with a full ledger (damage dealt/taken, lanes
won/lost, best lane margin, rounds) plus the draft-a-boon choice.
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
