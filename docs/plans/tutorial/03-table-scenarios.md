# Step 03: the four fixed deals (table)

**Read first:** `02-table-tutorial-setup.md`, `research.md` §4, `docs/bots.md` §4–§5 (how the
Normal bot bids and plays), `docs/skat-rules.md` §4, §7, §10.

**Goal:** the deals, roles, rules and scripts of the four guided lessons, as pure data, plus a test
that proves each lesson plays out as planned when the human follows the hints.

The deals below were **measured during planning** with the real Normal bots (a scratch test, human
following the scripted choices and the Normal bot's card for the human). Keep them unless the test
fails; §4 says how to repair a deal.

## 1. Files

| File | Contents |
|---|---|
| `src/table/tutorial/scenarios.ts` | `ScenarioId`, `TutorialScenario`, `SCENARIOS: Readonly<Record<ScenarioId, TutorialScenario>>`, `setupFor(id, args)` |
| `src/table/tutorial/scenarios.test.ts` | the play-through tests (§3) |
| `src/table/tutorial/index.ts` | add `export * from './scenarios';` |

```ts
export type ScenarioId = 'suit' | 'grand' | 'null' | 'defense';

export interface TutorialScenario {
  readonly id: ScenarioId;
  readonly humanRole: Role;
  readonly deal: Deal;
  readonly rules: TableRules;
  readonly script: TutorialScript;
}

/** The `TutorialSetup` of a scenario; the UI adds key, names and time. */
export function setupFor(id: ScenarioId, args: { key: string; tableName: string; humanName: string; now: number }): TutorialSetup;
```

Write the cards with a tiny local helper `cards('CJ SJ HA …')` that splits on spaces and is typed
`CardId[]` (validate with `isCardId` in the test, not with a cast at runtime: the scenario test calls
`validateDeal` for every scenario). Rules: `{ ramsch: false, bock: false, kontra: false }` except
`defense` (`kontra: true`).

## 2. The scenarios

### `suit`: Hearts game, the human **bids** (Sagen)

| | Cards |
|---|---|
| human = **middlehand** | ♣J ♠J ♥A ♥10 ♥K ♥8 ♥7 ♠A ♠10 ♦7 — `CJ SJ HA H10 HK H8 H7 SA S10 D7` |
| forehand (bot) | `HJ DJ CA C10 CK C9 S7 S8 HQ D9` |
| hindhand (bot) | `CQ C8 C7 DA D10 DK DQ SK SQ S9` |
| Skat | `H9 D8` |

Script: `maxBid 30` (Hearts "with 2" = 10 × 3 = 30), `skat 'pickup'`, `discard ['D7', 'D8']` (makes
Diamonds empty, tip T2), declaration Hearts, not Hand, no announcement, not ouvert.
Measured: human bids 18, forehand passes, hindhand passes → human declarer at 18; picks up ♥9 ♦8;
plays Hearts "with 2" and **wins with 88 points, 7 tricks**, game value **30** (just missed Schneider:
a talking point for the result coach step).

### `grand`: Grand, the human **plays for 18** (claim stage)

| | Cards |
|---|---|
| human = **forehand** | `CJ SJ HJ CA C10 CK SA S10 HA D7` |
| middlehand (bot) | `DJ C9 C8 C7 SK SQ S7 HK HQ H7` |
| hindhand (bot) | `CQ S9 S8 H9 H8 DA D10 DK DQ D9` |
| Skat | `H10 D8` |

Script: `maxBid 48`, `'pickup'`, `discard ['D7', 'D8']`, Grand, not Hand.
Measured: middlehand passes, hindhand passes, the human claims (plays for 18); Grand "with 3";
**wins all 10 tricks: 120 points, Schwarz**, game value 24 × (3 + 1 + 1 Schneider + 1 Schwarz) = **144**.

### `null`: Null, the human **holds** (Hören)

| | Cards |
|---|---|
| human = **forehand** | `C7 C8 C9 S7 S8 S9 H7 H8 D7 D8` |
| middlehand (bot) | `SJ CA C10 CK SA S10 HK HQ D10 D9` |
| hindhand (bot) | `CJ HJ DJ CQ SK SQ H10 H9 DK DQ` |
| Skat | `HA DA` |

Script: `maxBid 23` (Null = 23), `'pickup'`, `discard ['HA', 'DA']` (the two Aces from the Skat,
tip T4), Null, not Hand, not ouvert.
Measured: middlehand passes; hindhand bids 18, the human holds; 20, holds; 22, holds; hindhand
passes → human declarer at **22**; **wins the Null (no trick)**, value 23.

### `defense`: the human **defends**, Kontra/Re on

| | Cards |
|---|---|
| forehand (bot, becomes declarer) | `CJ SJ S10 SK S9 CQ D7 D8 H7 C7` |
| human = **middlehand** | `HA H10 HK DA D10 C10 CK HJ S7 D9` |
| hindhand (bot, the human's partner) | `DJ SQ SA S8 CA C9 C8 HQ H9 DK` |
| Skat | `H8 DQ` |

Script: `maxBid 0` (pass), `skat null`, `discard null`, `declaration null`. Rules: `kontra: true`.
Measured: the human passes, hindhand passes, forehand plays for 18, picks up, discards ♣Q ♣7 and
declares **Diamonds**; both defenders say no Kontra; **the defenders win (declarer 46 points)**.
The human is asked first in the Kontra window (defenders in seat order, skat-rules §14.2).

## 3. Tests (write first: create the file with the expectations, see it fail, then add the data)

Helper inside the test file (not exported):

```ts
/** Plays a scenario to the end; the human always follows the hint, bots move like the host lets them. */
function playThrough(id: ScenarioId): { state: TableState; history: ViewBidEvent[] } { … }
```

It calls `tutorialTable(setupFor(id, {...}))`, then loops: `suggestAction(state, TUTORIAL_HUMAN_ID, SCENARIOS[id].script)`,
`applyCommand(state, TUTORIAL_HUMAN_ID, { type: 'game', action }, ctx)`, then
`runBots(state, () => ctx, mulberry32(TUTORIAL_BOT_SEED))` (a **fresh** generator after every command,
as `createHost` does with `randomSeed: () => TUTORIAL_BOT_SEED`). Stop at `phase === 'finished'`;
guard with a step limit of 200. Read the bidding history and the result from `viewFor(state, TUTORIAL_HUMAN_ID)`.

Cases:
- every scenario: `validateDeal(deal)` is ok; the human's hand in game 1 equals the table above.
- `suit`: the human's first bid event is `bid 18`; declarer = human; bid 18; result `won`;
  `declaration.trump === 'H'`; declarer points ≥ 61 (measured 88).
- `grand`: the history has two bot passes and a human `claim`; declarer = human; `won`; `schwarz`;
  `gameValue === 144`.
- `null`: the history contains at least one human `hold`; declarer = human; bid ≤ 23; `won`;
  `declarerTricks === 0`.
- `defense`: declarer = the forehand bot; `rules.kontra` is true; the game passed through phase
  `doubling` (check the log or `doubling === 1` with the declaration present); result `won === false`.
- every scenario finishes within the step limit and every hint was accepted.

If a measured number differs slightly (for example 85 instead of 88 points), assert the rule-level
facts above, not the exact number, and write the actual number into the coach texts of step 06 only
if a text quotes it (the texts in step 06 avoid exact numbers except the game values).

## 4. If a scenario test fails

The Normal bot (`docs/bots.md`) decides from its hand. When its tuning changes, a deal may stop
working. Repair it, smallest change first:

1. **A bot bids too high** (outbids the human): move one Jack or one high trump from that bot to the
   other bot or to the Skat, or give the bot a scattered hand (no suit with 5+ cards).
2. **Nobody bids where the lesson needs a bid** (`null`: the hold): give the bidding bot one more
   Jack or a 5-card suit with an Ace.
3. **The human loses although following the hints** (`suit`, `grand`, `null`): make the human's
   hand stronger (a third Jack, an Ace instead of a King). In `defense` (defenders must win): take
   an Ace or 10 from the declarer bot and give it to the human's partner.
4. Keep the human's hand of `suit` with exactly ♣J ♠J (texts explain "with 2") and of `grand` with
   ♣J ♠J ♥J (texts explain "with 3"); keep the `null` hand all low cards.

Run: `npx vitest run src/table/tutorial`, then `npm run check`.

## 5. Docs

- `docs/table.md` (the section from step 02): table of the four scenarios (id, human role, game,
  what the lesson shows).
- `src/table/AGENTS.md` file map: `tutorial/` line lists `scenarios.ts`.
- `docs/decisions.md`: row "Fixed deals" (README §4).
