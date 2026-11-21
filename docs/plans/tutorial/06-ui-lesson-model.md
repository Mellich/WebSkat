# Step 06: lesson data and the coach logic (ui, pure)

**Read first:** `research.md` §4, `05-ui-texts.md` (the keys), `03-table-scenarios.md` §2,
`src/table/viewTypes.ts` (`TableView`, `GameView`), `src/ui/game/labels.ts`.

**Goal:** every lesson as plain data (slides and coach steps) plus one pure function that decides
which coach dialog or tip to show for a view. No React in this step; everything is unit-tested.

## 1. Files

| File | Contents |
|---|---|
| `src/ui/tutorial/lessonTypes.ts` | the types of §2 |
| `src/ui/tutorial/triggers.ts` (+ `triggers.test.ts`) | small predicates and readers on a `CoachContext` (§3) |
| `src/ui/tutorial/coach.ts` (+ `coach.test.ts`) | `nextCoachStep` (§4) |
| `src/ui/tutorial/lessons/common.ts` | `COMMON_TIPS` (§5.7) |
| `src/ui/tutorial/lessons/basics.ts`, `scoring.ts`, `suit.ts`, `grand.ts`, `null.ts`, `defense.ts` | one `Lesson` each (§5) |
| `src/ui/tutorial/lessons/index.ts` | `LESSONS: Readonly<Record<LessonId, Lesson>>` |
| `src/ui/tutorial/lessons.test.ts` | data checks and play-through checks (§6) |

## 2. Types

```ts
// src/ui/tutorial/lessonTypes.ts — lesson data of the tutorial (docs/plans/tutorial/).
import type { CardId } from '../../engine';
import type { GameView, PlayerId, ScenarioId, TableView } from '../../table';
import type { Translator } from '../i18n';
import type { TranslationKey } from '../i18n/en';
import type { LessonId } from './lessonIds';

export type SlideVisual =
  | { readonly kind: 'cards'; readonly cards: readonly CardId[]; readonly dim?: readonly CardId[] } // a row of cards; `dim` drawn disabled
  | { readonly kind: 'trick'; readonly cards: readonly [CardId, CardId, CardId]; readonly winner: 0 | 1 | 2 }
  | { readonly kind: 'points' }  // card point table (from engine `cardPoints`)
  | { readonly kind: 'values' }  // base values ♦ ♥ ♠ ♣ Grand and the four Null values (from engine values)
  | { readonly kind: 'bids' }    // the first 12 `BID_VALUES`
  | { readonly kind: 'roles' };  // dealer, forehand, middlehand, hindhand around a table

export interface QuizQuestion {
  readonly prompt: TranslationKey;
  readonly options: readonly TranslationKey[]; // 2–3
  readonly correct: number;                     // index into options
  readonly explain: TranslationKey;
}

export interface Slide {
  readonly id: string;
  readonly title: TranslationKey;
  readonly body: TranslationKey;
  readonly visual?: SlideVisual;
  readonly quiz?: QuizQuestion;
}

export interface CoachContext {
  readonly view: TableView;
  readonly game: GameView;
  readonly me: PlayerId;
}

export interface CoachStep {
  readonly id: string;
  readonly mode: 'dialog' | 'tip';            // dialog: once, modal-free card with "Got it"; tip: one line, repeats
  readonly when: (ctx: CoachContext) => boolean;
  readonly title?: TranslationKey;             // dialogs only
  readonly body: TranslationKey;
  readonly params?: (ctx: CoachContext, t: Translator) => Readonly<Record<string, string>>;
}

export interface Lesson {
  readonly id: LessonId;
  readonly scenario: ScenarioId | null;        // null: slides only (basics, scoring)
  readonly intro: readonly Slide[];
  readonly coach: readonly CoachStep[];        // empty for slide lessons
}
```

## 3. Triggers (`triggers.ts`)

Pure functions of a `CoachContext`; each is one or two lines. They only **read** the view; none
decides a rule (the legal moves come from `game.legal`).

| Function | Returns |
|---|---|
| `phaseIs(ctx, ...phases)` | `phases.includes(ctx.game.phase)` |
| `myTurn(ctx)` | `ctx.game.turnId === ctx.me` |
| `amDeclarer(ctx)` | `ctx.game.declarerId === ctx.me` |
| `tricksDone(ctx)` | sum of `game.tricksWon` values |
| `cardsInTrick(ctx)` | `game.trick.plays.length` |
| `mustFollow(ctx)` | `myTurn && phase playing && cardsInTrick > 0 && (legal.playableCards?.length ?? 0) < game.myHand.length` |
| `myBidEvents(ctx)` | number of `bidding.history` entries by `me` |
| `canClaim(ctx)`, `canHold(ctx)` | `game.legal.canClaim === true`, `game.legal.canHold === true` |
| `playedResult(ctx)` | the result when `kind === 'played'`, else null |
| `iWon(ctx)` | played result and `(result.declarerId === me) === result.won` |
| `partnerId(ctx)` | when a declarer exists and `me` is not it: the third active player's id, else null |
| `nameOf(ctx, id)` | the player's name from `view.table.players` (`''` when unknown) |
| `lastPasserId(ctx)` | player id of the last `pass` in `bidding.history`, or null |

## 4. `nextCoachStep(lesson, ctx, seen)`

```ts
export interface CoachPick {
  readonly dialog: CoachStep | null; // first step with mode 'dialog', not in `seen`, whose `when` is true
  readonly tip: CoachStep | null;    // first tip of lesson.coach then COMMON_TIPS whose `when` is true
}
export function nextCoachStep(lesson: Lesson, ctx: CoachContext, seen: ReadonlySet<string>): CoachPick;
```

Order matters: steps are checked in array order. Seen ids are kept by the screen (step 08); a dialog
that was never shown because its moment passed is simply skipped later only if its trigger is no
longer true (no queue, no catch-up).

## 5. The lessons

Write each step with the keys of step 05 (`title: 'tutorial.suit.bidStart.title'`, …). Keys are typed
`TranslationKey`, so a typo fails the typecheck. Visual card lists must use valid `CardId`s.

### 5.1 `basics` (scenario null, no coach)

| Slide id | Visual | Quiz |
|---|---|---|
| `welcome` | – | – |
| `deck` | cards `CA S10 HK DQ CJ S9 H8 D7` | – |
| `points` | `points` | prompt `tutorial.basics.points.quiz`, options a1 a2 a3, correct 1, explain |
| `roles` | `roles` | – |
| `trick` | trick `S10 SK SA`, winner 2 | – |
| `order` | cards `SA S10 SK SQ S9 S8 S7` | – |
| `follow` | cards `S8 HA D10`, dim `HA D10` | prompt `tutorial.basics.follow.quiz`, options a1 a2 a3, correct 0, explain |
| `parties` | – | – |
| `goal` | – | – |
| `flow` | – | – |

### 5.2 `scoring` (scenario null, no coach)

| Slide id | Visual | Quiz |
|---|---|---|
| `value` | `values` | – |
| `spitzen` | cards `CJ SJ HA H10 HK H8 H7` | prompt `tutorial.scoring.quiz`, options a1 a2 a3, correct 1, explain `tutorial.scoring.explain` |
| `extras` | – | – |
| `bids` | `bids` | – |
| `overbid` | – | – |
| `score` | – | – |
| `tableRules` | – | – |

### 5.3 `suit` (scenario `suit`)

Intro: `trump` (–), `order` (cards `CJ SJ HJ DJ HA H10 HK HQ H9 H8 H7`), `jacks` (cards `DJ C7`; quiz
`tutorial.suit.jacks.quiz`, options a1 a2, correct 1), `hand` (cards = the human's hand of scenario
`suit`: `CJ SJ HA H10 HK H8 H7 SA S10 D7`).

| Step id | Mode | `when` | Params |
|---|---|---|---|
| `bidStart` | dialog | bidding ∧ myTurn ∧ myBidEvents = 0 | – |
| `bidTip` | tip | bidding ∧ myTurn | – |
| `won` | dialog | skat-decision ∧ amDeclarer | `bid` = `game.bid` |
| `discard` | dialog | discarding ∧ amDeclarer | – |
| `declare` | dialog | declaring ∧ amDeclarer | `bid` |
| `play` | dialog | playing ∧ tricksDone = 0 | – |
| `follow` | dialog | mustFollow | – |
| `count` | dialog | playing ∧ amDeclarer ∧ tricksDone ≥ 3 | – |
| `resultWon` | dialog | finished ∧ iWon | `points` = declarer points |
| `resultLost` | dialog | finished ∧ playedResult ∧ ¬iWon | `points` |

### 5.4 `grand` (scenario `grand`)

Intro: `trump` (cards `CJ SJ HJ DJ`), `count` (–), `hand` (cards `CJ SJ HJ CA C10 CK SA S10 HA D7`).

| Step id | Mode | `when` | Params |
|---|---|---|---|
| `claim` | dialog | bidding ∧ myTurn ∧ canClaim | – |
| `skat` | dialog | skat-decision ∧ amDeclarer | – |
| `discard` | dialog | discarding ∧ amDeclarer | – |
| `declare` | dialog | declaring ∧ amDeclarer | – |
| `lead` | dialog | playing ∧ myTurn ∧ tricksDone = 0 ∧ cardsInTrick = 0 | – |
| `follow` | dialog (reuses `tutorial.suit.follow.*` keys, id `follow`) | mustFollow | – |
| `resultWon` | dialog | finished ∧ iWon | `points`, `tricks` (declarer tricks), `base`, `multiplier`, `value` (= `gameValue`) |
| `resultLost` | dialog | finished ∧ playedResult ∧ ¬iWon | `points` |

### 5.5 `null` (scenario `null`)

Intro: `goal` (cards `SA SK SQ SJ S10 S9 S8 S7`), `values` (visual `values`), `hand` (cards
`C7 C8 C9 S7 S8 S9 H7 H8 D7 D8`).

| Step id | Mode | `when` | Params |
|---|---|---|---|
| `hold` | dialog | bidding ∧ myTurn ∧ canHold | `name` = caller's name (`bidding.callerId`), `value` = `bidding.currentBid` |
| `holdTip` | tip | bidding ∧ myTurn | – |
| `skat` | dialog | skat-decision ∧ amDeclarer | `name` = last passer's name, `bid` |
| `discard` | dialog | discarding ∧ amDeclarer | – |
| `declare` | dialog | declaring ∧ amDeclarer | `bid` |
| `play` | dialog | playing ∧ myTurn | – |
| `resultWon` | dialog | finished ∧ iWon | – |
| `resultLost` | dialog | finished ∧ playedResult ∧ ¬iWon | – |

### 5.6 `defense` (scenario `defense`)

Intro: `team` (–), `kontra` (–), `hand` (cards `HA H10 HK DA D10 C10 CK HJ S7 D9`).

| Step id | Mode | `when` | Params |
|---|---|---|---|
| `pass` | dialog | bidding ∧ myTurn | – |
| `declared` | dialog | doubling ∧ myTurn | `name` = declarer's name, `game` = `declarationLabel(game.declaration, t)` (`game/labels.ts`) |
| `partner` | dialog | playing ∧ tricksDone = 0 ∧ partnerId ≠ null | `name` = partner's name |
| `lead` | dialog | playing ∧ myTurn ∧ cardsInTrick = 0 | – |
| `last` | dialog | playing ∧ myTurn ∧ cardsInTrick = 2 | – |
| `half` | dialog | playing ∧ tricksDone ≥ 5 | – |
| `resultWon` | dialog | finished ∧ iWon | `points` = declarer points |
| `resultLost` | dialog | finished ∧ playedResult ∧ ¬iWon | `points` |

### 5.7 `COMMON_TIPS` (`lessons/common.ts`; mode `tip`, checked after the lesson's own tips)

| Id | `when` | Key | Params |
|---|---|---|---|
| `claim` | bidding ∧ myTurn ∧ canClaim | `tutorial.tip.claim` | – |
| `bid` | bidding ∧ myTurn | `tutorial.tip.bid` | – |
| `skat` | skat-decision ∧ myTurn | `tutorial.tip.skat` | – |
| `discard` | discarding ∧ myTurn | `tutorial.tip.discard` | – |
| `declare` | declaring ∧ myTurn | `tutorial.tip.declare` | – |
| `doubling` | doubling ∧ myTurn | `tutorial.tip.doubling` | – |
| `lead` | playing ∧ myTurn ∧ cardsInTrick = 0 | `tutorial.tip.lead` | – |
| `follow` | playing ∧ myTurn | `tutorial.tip.follow` | – |
| `finished` | finished | `tutorial.tip.finished` | – |
| `wait` | `game.turnId !== null` ∧ ¬myTurn | `tutorial.tip.wait` | `name` = name of `turnId` |

## 6. Tests (write first)

`triggers.test.ts`: build views with the existing fixtures (`game/viewFixtures.ts`:
`tableViewFixture`, `finishedGameFixture`) or, simpler and more realistic, with
`viewFor(tutorialTable(setupFor(...)).value, TUTORIAL_HUMAN_ID)` from `src/table`. One case per
function (true and false).

`coach.test.ts`:
- the first unseen matching dialog wins; a seen dialog is skipped; tips repeat (seen does not apply).
- lesson tips come before `COMMON_TIPS`.
- no dialog and the `finished` tip for a finished game in a lesson without result steps.

`lessons.test.ts`:
- `LESSONS` has an entry for every `LESSON_IDS` id; `lesson.id` matches the key.
- slide ids and step ids are unique within a lesson; quiz `correct` is a valid index; 2–3 options.
- every `cards` visual has valid, distinct card ids (`isCardId`).
- the `hand` slide of `suit`, `grand`, `null`, `defense` shows exactly the human's dealt hand of its
  scenario (`SCENARIOS[id].deal.hands[SCENARIOS[id].humanRole]`, compare as sets).
- `basics` and `scoring` have `scenario: null` and no coach steps; the four game lessons have a
  scenario and both a `resultWon` and a `resultLost` step.
- **play-through** for each game lesson: start with `tutorialTable(setupFor(scenario))`, follow the
  hints like `03-table-scenarios.md` §3 (`suggestAction` → `applyCommand` → `runBots`), and at every
  state call `nextCoachStep` with the human's view, marking each returned dialog as seen. Assert the
  sequence of dialog ids:
  - `suit`: `bidStart, won, discard, declare, play, …, resultWon` (and it contains `count`).
  - `grand`: `claim, skat, discard, declare, lead, …, resultWon`.
  - `null`: `hold, skat, discard, declare, play, …, resultWon`.
  - `defense`: `pass, declared, partner, …, half, …, resultWon`.
  "…" means other dialogs may appear in between (for example `follow`); check the listed ids appear
  in this order. Also call every `params` function once with a German and an English translator and
  assert no value is empty.

Run: `npx vitest run src/ui/tutorial`, then `npm run check`.

## 7. Docs

- `src/ui/AGENTS.md` file map: lines for `lessonTypes.ts`, `triggers.ts`, `coach.ts`, `lessons/`.
- `docs/decisions.md`: row "Coach model" (README §4).
