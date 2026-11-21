# Step 02: tutorial table and hint (table)

**Read first:** `AGENTS.md`, `docs/table.md` (§1 state, §3 commands, §6 views), `src/table/AGENTS.md`,
`docs/bots.md` §2–§3 (`BotView`, `botAction`), `docs/hidden-information.md` §2.

**Goal:** two pure functions in a new folder `src/table/tutorial/`:

1. `tutorialTable(setup)`: a complete `TableState` (human host + two bots) whose **game 1 is
   already dealt from a fixed deal**, with the human in the role the lesson needs, and with the bots
   already moved until the human must act.
2. `suggestAction(state, playerId, script)`: the **hint**: what the human should do now.

Nothing here is sent over the network; there is no protocol change and no new command.

## 1. Files

| File | Contents |
|---|---|
| `src/table/tutorial/types.ts` | `TutorialScript`, `TutorialSetup` |
| `src/table/tutorial/setup.ts` (+ `setup.test.ts`) | `TUTORIAL_HUMAN_ID`, `TUTORIAL_BOT_SEED`, `tutorialTable` |
| `src/table/tutorial/hint.ts` (+ `hint.test.ts`) | `suggestAction` |
| `src/table/tutorial/index.ts` | `export * from './types'; export * from './setup'; export * from './hint';` (step 03 adds `scenarios`) |
| `src/table/index.ts` | `export * from './tutorial';` |

## 2. Types

```ts
// src/table/tutorial/types.ts — data of a guided tutorial game (docs/plans/tutorial/).
import type { CardId, Declaration, Deal, Role } from '../../engine';
import type { TableRules } from '../types';

/** What the lesson wants the human to do; the hint follows it while it is legal. */
export interface TutorialScript {
  readonly maxBid: number;                         // highest value the human bids or holds; 0 = always pass
  readonly skat: 'pickup' | 'hand' | null;         // null: the human is not the declarer
  readonly discard: readonly [CardId, CardId] | null;
  readonly declaration: Declaration | null;
}

export interface TutorialSetup {
  readonly key: string;           // table key (any valid key; the UI generates one)
  readonly tableName: string;
  readonly humanName: string;
  readonly deal: Deal;            // hands by role + Skat
  readonly humanRole: Role;       // the role of the human in game 1
  readonly rules: TableRules;     // usually all off; the defense lesson switches kontra on
  readonly now: number;           // ctx.now for the table reducer (record timestamps)
}
```

## 3. `tutorialTable(setup): Result<TableState, TableErrorCode>`

Steps (all with existing functions; never copy their logic):

1. `validateDeal(setup.deal)` (step 01); on error return it.
2. `createTable({ key, name: tableName, isPublic: false, hostId: TUTORIAL_HUMAN_ID, hostName: humanName, maxSeats: 3 })`.
3. Apply the host's commands with `applyCommand(state, TUTORIAL_HUMAN_ID, command, ctx)` where
   `ctx = { now: setup.now, seed: 0 }`: `add-bot` twice, then `set-rules` with `setup.rules`. The bots
   are created at level `normal` already (`addBot` in `table.ts`). Stop at the first error and return it.
4. Choose the dealer so that the human (seat 0) gets `humanRole`: forehand → dealer seat 2,
   middlehand → dealer seat 1, hindhand → dealer seat 0 (`rolesForDealer`, skat-rules §9:
   forehand = dealer + 1). Write it as a small exhaustive `switch` on the role.
5. `dealNext({ ...state, nextDealerIdx: dealer }, ctx)` deals game 1 with a seeded game. Replace its
   engine: `game: { ...dealt.game, engine: gameFromDeal(setup.deal, dealt.game.engine.options), seed: 0 }`
   and pass it through `touch()` (`seating.ts`). Check with a test that `game.roles[humanRole] === TUTORIAL_HUMAN_ID`.
6. Let the bots act until the human is on turn: `runBots(state, () => ctx, mulberry32(TUTORIAL_BOT_SEED))`
   (`bot.ts`). The host only runs bots after a command, so without this a lesson where a bot bids
   first would hang.
7. Return `ok(state)`.

Constants: `TUTORIAL_HUMAN_ID = 'tutorial-you'`, `TUTORIAL_BOT_SEED = 1` (the UI passes it as the host's
`randomSeed`, so the bots behave as in the scenario tests).

## 4. `suggestAction(state, playerId, script): GameAction | null`

- `null` when there is no game, the game is finished, or it is not `playerId`'s turn.
- Otherwise, with `role = roleOf(game, playerId)`, `legal = getLegal(game.engine, role)` and
  `fallback = botAction(game.engine, role, 'normal', mulberry32(TUTORIAL_BOT_SEED))`:

| Phase | Suggestion |
|---|---|
| `bidding` | `script === null` → fallback. Else: `legal.bidValues[0] ≤ maxBid` → `bid` that value; else `legal.canHold && (currentBid ?? 0) ≤ maxBid` → `hold`; else `legal.canClaim && maxBid ≥ 18` → `claim`; else `pass` |
| `skat-decision` | `script.skat === 'hand'` → `play-hand`; `'pickup'` → `pickup-skat`; null → fallback |
| `discarding` | `script.discard` when both cards are in `legal.discardFrom`, else fallback |
| `declaring` | `script.declaration` when an equal declaration is in `legal.declarations` (compare all fields), else fallback |
| `doubling` | `{ type: 'no-double' }` (the tutorial never suggests doubling) |
| `playing` | fallback (the Normal bot's card for the human's own view) |

`script` may be `null` (free play after the lesson): then every phase uses the fallback, except
`doubling`. `botAction` builds a `BotView` of the human's seat (`botViewOf`), so the hint never uses
hidden cards (`docs/hidden-information.md`). Every returned action must be legal; test it.

## 5. Tests (write first)

`setup.test.ts` (use a fixed deal written in the test, for example `deal(7)` from the engine):
- for each role: `game.roles[role] === TUTORIAL_HUMAN_ID`, three players, two bots at level normal,
  `status: 'in-game'`, `game.number === 1`, `game.seed === 0`, `game.engine.initialHands` equals the deal.
- after `tutorialTable` it is the human's turn or the game waits for the human (for forehand: the
  engine `turn` is `forehand`, or the bidding already moved on; assert `game.engine.turn === humanRole`
  for a deal where both bots pass, e.g. the `grand` deal of step 03 once it exists; until then
  assert that `turn` is not a bot role).
- `rules` are applied (`kontra: true` stays true).
- an invalid deal returns `err('UNKNOWN_CARD', …)`.
- `viewFor(state, TUTORIAL_HUMAN_ID).game.myHand` has the human's 10 cards and no other hand is
  visible (`openHands` empty, `initialHands` null).

`hint.test.ts`:
- bidding: with `maxBid 20` the hint is `bid 18`, `bid 20`, then `pass` at 22 (drive the state with
  `applyCommand`); as listener it is `hold` up to `maxBid`, then `pass`; in the claim stage `claim`
  when `maxBid ≥ 18`, else `pass`.
- Skat decision, discard and declaration follow the script; an illegal scripted discard (a card not
  in the hand) falls back to a legal discard.
- doubling: `no-double`.
- playing: the hint is one of `legal.playableCards`.
- not the player's turn / finished game / no game: `null`.
- property-like loop: over seeds 1…30, `tutorialTable` with `deal(seed)` and every role, play the
  whole game by always sending `suggestAction` for the human (and `runBots` after each command, with
  a fresh `mulberry32(TUTORIAL_BOT_SEED)`); every hint is accepted by `applyCommand` and the game
  reaches `finished`.

Run: `npx vitest run src/table/tutorial`, then `npm run check`.

## 6. Docs

- `docs/table.md`: new short section "Tutorial table (`src/table/tutorial/`)": what `tutorialTable`
  builds, that it is never sent over the network, and the hint rule.
- `docs/hidden-information.md`: one line: the tutorial hint is computed from the human's `BotView`.
- `src/table/AGENTS.md` file map: line for `tutorial/`.
- `docs/decisions.md`: rows "Tutorial table" and "Hint" (README §4).
