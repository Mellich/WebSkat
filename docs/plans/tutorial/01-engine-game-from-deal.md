# Step 01: a game from a fixed deal (engine)

**Read first:** `AGENTS.md`, `docs/engine.md` (state, `newGame`), `src/engine/AGENTS.md`,
`docs/dev/testing.md` §2 (engine tests).

**Goal:** the tutorial needs games whose cards are chosen by hand. Add a pure function that builds
the dealt `GameState` from given hands and Skat, and a validator for such a deal. No other behaviour
changes; `newGame(seed)` must return exactly the same state as before.

## 1. Files

| File | Change |
|---|---|
| `src/engine/dealCheck.ts` (new) | `validateDeal(deal: Deal): Result<Deal, GameErrorCode>` and the shared card check |
| `src/engine/dealCheck.test.ts` (new) | tests below |
| `src/engine/playingState.ts` | use the shared check instead of its private `checkCards` (same error code and message) |
| `src/engine/game.ts` | `gameFromDeal(deal, options)`; `newGame` calls it |
| `src/engine/game.test.ts` | one new `describe` (see §3) |
| `src/engine/index.ts` | `export * from './dealCheck';` |

## 2. Code shape

```ts
// src/engine/dealCheck.ts — checks that a deal uses every card of the deck exactly once.
import { isCardId } from './cards';
import type { Deal } from './deck';
import { err, ok, ROLES, type CardId, type GameErrorCode, type Result, type Role } from './types';

/** 10 different valid cards per role and 2 in the Skat, 32 different cards in total. */
export function cardsComplete(hands: Readonly<Record<Role, readonly CardId[]>>, skat: readonly CardId[]): boolean { … }

export function validateDeal(deal: Deal): Result<Deal, GameErrorCode> {
  return cardsComplete(deal.hands, deal.skat)
    ? ok(deal)
    : err('UNKNOWN_CARD', 'Each player needs 10 different cards and the Skat 2 cards of the deck.');
}
```

`playingState.ts` keeps its `checkCards(setup)` signature but its body becomes
`cardsComplete(setup.hands, setup.skat) ? null : err('UNKNOWN_CARD', …same message…)`.

```ts
// src/engine/game.ts
export function gameFromDeal(dealt: Deal, options: GameOptions = DEFAULT_GAME_OPTIONS): GameState {
  return { phase: 'bidding', hands: dealt.hands, initialHands: dealt.hands, skat: dealt.skat, …the rest of today's newGame… };
}

export function newGame(seed: number, options: GameOptions = DEFAULT_GAME_OPTIONS): GameState {
  return gameFromDeal(deal(seed), options);
}
```

`gameFromDeal` does **not** validate (it is total, like `newGame`); callers with untrusted or
hand-written deals call `validateDeal` first. Keep the hands as given (do not sort them; the UI sorts
for display).

## 3. Tests (write first)

`dealCheck.test.ts`:
- `validateDeal(deal(s))` is `ok` for seeds 1…50.
- error `UNKNOWN_CARD` for: a hand with 9 cards; a Skat with 3 cards; a duplicate card (same card in
  two hands); an invalid id (`'X9'`); 32 entries but one card twice and one missing.

`game.test.ts`, new `describe('gameFromDeal')`:
- `newGame(seed)` deep-equals `gameFromDeal(deal(seed))` for seeds 1…20 (with and without options).
- the state from a hand-written deal has `phase: 'bidding'`, `turn: 'middlehand'`, `hands` and
  `initialHands` equal to the given hands, `skat` equal to the given Skat.
- the input objects are not mutated (freeze the input with `Object.freeze` deep, then call).

Run: `npx vitest run src/engine` (fuzz tests must stay green), then `npm run check`.

## 4. Docs

- `docs/engine.md`: in the module API, add `gameFromDeal` next to `newGame` and `validateDeal`
  ("used by the tutorial, `docs/plans/tutorial/`").
- `src/engine/AGENTS.md` file map: new line for `dealCheck.ts`; `game.ts` line gets `gameFromDeal`.
- `docs/decisions.md`: row "Games from a fixed deal" (README §4).
