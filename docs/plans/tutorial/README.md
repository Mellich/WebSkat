# Skat tutorial: implementation plan

**Status:** implemented (steps 01–09). Decisions used: I192 (step 01), I193–I194 (02), I195 (03), I196 (04), I197 (05), I198 (06), I199 (07), I200–I201 (08). The e2e spec is `e2e/tutorial.spec.ts`; the feature's files are listed in §6, the docs in the steps.

The user's request: a **tutorial to learn Skat**, reachable from the start page. It explains the game
in **dialogs**. At the beginning the player **chooses which game type to learn**. The content was
researched first (`research.md`): cards and points, tricks and following suit, trumps per game type,
the two parties (declarer against the two defenders), bidding, Skat and discarding, game value and
scoring, Hand/Schneider/Schwarz/Ouvert, Kontra and Re.

This folder splits the work into nine steps. Each step is self-contained and small enough for a
smaller model. Do them **in order**; each step ends with a green `npm run check`.

## 1. What the player gets

1. Start page: a new card **"Learn Skat"** with a button that opens `#/tutorial`.
2. `#/tutorial`: the **lesson picker**. Five lessons, each as a tile:

   | Lesson id | Title (EN) | Kind | What the player does |
   |---|---|---|---|
   | `basics` | The basics | slides + quiz | Cards, card points, tricks, following suit, the parties, the course of a game. No game is played |
   | `suit` | Suit game (Farbspiel) | slides + guided game | **Bids** 18 as middlehand, picks up the Skat, discards, declares Hearts, plays and wins |
   | `grand` | Grand | slides + guided game | Nobody bids; as forehand the player **plays for 18**, declares Grand, wins Schwarz |
   | `null` | Null | slides + guided game | **Holds** 18, 20, 22 against a bot, discards the dangerous cards, wins a Null |
   | `defense` | Defending (with Kontra and Re) | slides + guided game | A bot is the declarer; the player defends together with the bot partner, sees the Kontra window and wins with the partner |

   A switch **"Explain the basics first"** (on by default for a first visit) puts the `basics`
   slides in front of the chosen lesson. A small "Scoring and extras" slide set (`scoring`) is
   offered after each guided game (game value, Spitzen, overbidding, Hand/Schneider/Schwarz/Ouvert,
   Kontra/Re factor, Ramsch and Bockrunden as optional table rules).
3. A guided game runs **offline** on this browser against two **Normal** bots, with a **fixed deal**
   that was chosen so that the lesson works (`03-table-scenarios.md`). The normal game screen is used
   unchanged; on top of it a **coach** explains each moment in a dialog (the first time a phase
   starts) or in a small **tip bar** (whose turn, what to do now). A **hint** button shows what a
   good player would do now (the suggested card is highlighted in the hand).
4. When the game is over the result dialog's "Continue" opens the **lesson end** dialog instead:
   repeat, next lesson, "keep playing freely" (normal random deals against the bots, no coach), or
   back to the start page.

## 2. Order (do not reorder)

| # | File | What | Layers | Protocol change |
|---|---|---|---|---|
| 01 | `01-engine-game-from-deal.md` | `gameFromDeal(deal, options)` and `validateDeal(deal)` | engine | no |
| 02 | `02-table-tutorial-setup.md` | `src/table/tutorial/`: `tutorialTable(setup)` (a table with the game already dealt from a fixed deal) and `suggestAction(...)` (the hint) | table | no |
| 03 | `03-table-scenarios.md` | The four fixed deals and their scripted choices; tests that the lessons play out as planned | table | no |
| 04 | `04-ui-route-home-picker.md` | Routes `#/tutorial`, `#/tutorial/<lesson>`; Home card; lesson picker screen | ui | no |
| 05 | `05-ui-texts.md` | All tutorial texts in English and German (i18n parts), so the lesson data can use checked keys | ui | no |
| 06 | `06-ui-lesson-model.md` | Lesson definitions (slides, coach steps with triggers on the `TableView`), pure `nextCoachStep` | ui | no |
| 07 | `07-ui-slides.md` | `SlideDeck` dialog: text, card pictures, examples, quiz questions | ui | no |
| 08 | `08-ui-guided-game.md` | `TutorialScreen`: offline host, `GameScreen`, coach dialog + tip bar, hint highlight, lesson end | ui | no |
| 09 | `09-e2e-docs-finish.md` | e2e spec, docs, decisions, changelog | e2e, docs | no |

`research.md` is not a step. It is the content source for steps 05 and 06: read it before step 05.

```mermaid
graph TD
  S01[01 engine: game from deal] --> S02[02 table: tutorial table + hint]
  S02 --> S03[03 table: scenarios]
  S03 --> S06
  S04[04 ui: routes, Home, picker] --> S05[05 ui: texts]
  S05 --> S06[06 ui: lesson model]
  S06 --> S07[07 ui: slides]
  S07 --> S08[08 ui: guided game]
  S08 --> S09[09 e2e + docs]
```

## 3. Architecture of the feature (read once)

```
Home ──► #/tutorial  TutorialPicker (ui)  ──► #/tutorial/<lesson>?basics=1
                                                TutorialScreen (ui)
                                                 ├─ SlideDeck (intro slides, quiz)          pure lesson data: src/ui/tutorial/lessons/*
                                                 ├─ startTutorialTable(scenario)  ─► createHost(fake network)   like #/dev/local
                                                 │     tutorialTable(setup)  (table, pure) ─► gameFromDeal(deal) (engine, pure)
                                                 ├─ GameScreen (unchanged, gets a wrapped connection)
                                                 ├─ CoachLayer: nextCoachStep(lesson, view, seen) (ui, pure) → coach Dialog / TipBar
                                                 └─ TipBar + Hint: suggestAction(host.getState(), you, script) (table, pure)
```

- **No network, no storage, no protocol change.** The tutorial table lives on the in-memory fake
  network (`src/net/fake`), exactly like `#/dev/local` (`src/ui/dev/localTable.ts`), but in **all
  builds**. No host snapshot is saved (no `persist` option), so nothing is resumed after a reload; a
  reload restarts the lesson.
- **The game logic stays in the engine/table** (`AGENTS.md` hard rules 1 and 2). The UI enables
  exactly what `view.game.legal` allows. The coach only *reads* the view and shows texts; it never
  blocks or changes a move. The hint comes from the table (`suggestAction`), which uses only what the
  human's seat may know (a `BotView`, `docs/hidden-information.md`).
- **The fixed deal** is the only engine/table change: `gameFromDeal` builds the same `GameState` as
  `newGame(seed)` but from given hands. `tutorialTable` puts the human into the role the lesson
  needs. The bots play at level **normal** with a fixed random seed, so the lesson is reproducible.
  The player may deviate at any time; the coach then still explains what happens (won and lost texts
  exist for every lesson).
- **The result dialog stays as it is.** `TutorialScreen` passes `GameScreen` a wrapped
  `GameConnection` whose `send({type: 'ready'})` opens the lesson end dialog instead of dealing the
  next game (and whose `abort-game` restarts the lesson). Only "Keep playing freely" sends the real
  `ready`; from then on the deals are random.

## 4. Decisions this plan takes (log them in `docs/decisions.md`)

The last decision row today is **I190**. Use the next free numbers when you implement; the step
files say which row to add. Suggested texts:

| Step | Decision | Text (adapt to what you did) |
|---|---|---|
| 01 | Games from a fixed deal | `gameFromDeal(deal, options)` builds the dealt `GameState` from given hands and Skat; `newGame(seed)` is `gameFromDeal(deal(seed))`. `validateDeal` checks 10/10/10/2 different valid cards and returns `Result` (`UNKNOWN_CARD`). Used only by the tutorial |
| 02 | Tutorial table | `tutorialTable(setup)` returns a `TableState` with the human as host, two bots at level normal, rules off except the lesson's, and game 1 already dealt from the fixed deal with the human in the lesson's role. The seed of the active game is 0 (no shuffle happened). Never sent over the network; no snapshot |
| 02 | Hint | `suggestAction(state, playerId, script)`: the lesson's scripted choice (bid limit, Skat decision, discard, declaration, no Kontra) when it is legal, otherwise the Normal bot's choice from the human's `BotView`. The hint never uses hidden cards |
| 03 | Fixed deals | Four deals (suit, grand, null, defense), checked by `scenarios.test.ts`: if the human follows the hints, the bidding and the result are the planned ones. Bots play at level normal with seed 1 |
| 04 | Tutorial routes | `#/tutorial` (picker) and `#/tutorial/<lesson>` (`basics=1` puts the basics slides first). Unknown lesson ids go to the picker. Available in all builds; the screens are lazy chunks |
| 06 | Coach model | A lesson is pure data: intro slides and coach steps with a `when(view)` trigger and `mode` dialog or tip. `nextCoachStep` returns the first unseen dialog step whose trigger matches, else the matching tip. Seen steps are local component state; nothing is stored |
| 08 | Lesson end | In a tutorial the result dialog's Continue opens the lesson end dialog (next lesson, repeat, play freely, scoring, all lessons). The wrapped connection intercepts `ready` (and `abort-game`, which restarts the lesson); "Play freely" switches the host to random seeds and sends `ready`; then coach dialogs are off, tips and hint stay. Tutorial games are not cached in `localStorage` (`attach(..., cacheRecords: false)`) |
| 08 | First visit | `settings.tutorialSeen` (boolean, `.default(false)`) decides the default of "Explain the basics first" and whether the Home card is highlighted; set to true when any lesson is finished |

## 5. Rules for every step

1. Start: read the root `AGENTS.md`, `docs/dev/workflow.md`, and the "Read first" list of the step.
   `git --no-optional-locks status` must show only the changes of earlier steps. Run
   `npm run check` and make sure it is green **before** you change anything (`npm install` first if
   `node_modules/` is missing; Node ≥ 22.12).
2. **One step at a time.** Finish it completely (code, tests, docs listed in the step, `npm run check`
   green) before starting the next. Do not commit unless the user asks.
3. **Tests first** in the lowest layer (`docs/dev/testing.md`): write the test, see it fail
   (`npx vitest run path/to/file.test.ts`), then implement.
4. **Hard rules** (`AGENTS.md` §3): pure `src/engine` / `src/table` (no `Math.random`, `Date`,
   timers, DOM); no `any`, no `@ts-ignore`, no eslint-disable; exhaustive `switch` with
   `assertNever`; `Result` instead of throwing; zod for stored data; every visible text through
   `t()` with keys in **both** languages; files < 300 lines; **no new dependencies**; never touch
   `assets/`.
5. **Rules content comes only from `docs/skat-rules.md`.** The tutorial texts must say exactly what
   the app does (for example: bids go up one step at a time, house rule §4.1; Kontra/Re is a table
   rule, §14). Strategy tips are marked as tips, never as rules. `research.md` §3 lists the facts the
   texts must match.
6. **File size watch list.** These files are close to 300 lines. Never push one over 300:

   | File | Lines now | Steps that touch it | What to do |
   |---|---|---|---|
   | `src/ui/game/GameScreen.tsx` | 286 | 08 | add at most 3 lines (the hint context read); everything else lives in `src/ui/tutorial/` |
   | `src/ui/screens/Home.tsx` | 240 | 04 | the new card is its own component `TutorialCard.tsx` (one import + one line in Home) |
   | `src/engine/game.ts` | 216 | 01 | fine; `validateDeal` goes into its own file |

   Check with `wc -l <file>` after each step.
7. If the code differs from what a step describes (a name changed, a line moved), trust the code,
   keep the step's intent, and mention the deviation in the decision row.
8. Code blocks show **shapes and intent**. Follow the style of the file you edit (readonly fields,
   small functions, a one-line header comment per file, comments only for non-obvious intent).
9. i18n entries are given as `key`: English / German. Test ids are kebab-case and go into
   `docs/dev/e2e.md` §6.
10. **Changelog:** one entry under `## [Unreleased]` in `CHANGELOG.md` for the whole feature is
    written in step 09 (create the `## [Unreleased]` heading above the newest release if it is
    missing). Never bump the version.
11. Finish each step by reporting what changed, which files, which checks ran with which result.

## 6. New files at a glance

| File | Step | Contents |
|---|---|---|
| `src/engine/dealCheck.ts` (+ test) | 01 | `validateDeal(deal)`; `checkCards` of `playingState.ts` moves here and is reused |
| `src/table/tutorial/types.ts` | 02 | `TutorialSetup`, `TutorialScript`, `ScenarioId` |
| `src/table/tutorial/setup.ts` (+ test) | 02 | `tutorialTable(setup)`, `TUTORIAL_HUMAN_ID`, `TUTORIAL_BOT_SEED` |
| `src/table/tutorial/hint.ts` (+ test) | 02 | `suggestAction(state, playerId, script)` |
| `src/table/tutorial/scenarios.ts` (+ test) | 03 | `SCENARIOS`: the four fixed deals with role and script |
| `src/table/tutorial/index.ts` | 02 | re-exports (also re-exported from `src/table/index.ts`) |
| `src/ui/tutorial/TutorialPicker.tsx` (+ css, test) | 04 | `#/tutorial`: lesson tiles, basics switch |
| `src/ui/tutorial/TutorialCard.tsx` (+ css) | 04 | the Home card |
| `src/ui/tutorial/lessonIds.ts` | 04 | `LESSON_IDS`, `LessonId`, `isLessonId`, `nextLesson` |
| `src/ui/tutorial/lessonTypes.ts` | 06 | `Slide`, `SlideVisual`, `QuizQuestion`, `CoachStep`, `Lesson` |
| `src/ui/tutorial/lessons/basics.ts`, `scoring.ts`, `suit.ts`, `grand.ts`, `null.ts`, `defense.ts`, `common.ts`, `index.ts` | 06 | the lesson data |
| `src/ui/tutorial/triggers.ts` (+ test) | 06 | small pure predicates on `TableView` (`isPhase`, `myTurn`, `trickNumber`, …) |
| `src/ui/tutorial/coach.ts` (+ test) | 06 | `nextCoachStep(lesson, view, seen)` |
| `src/ui/tutorial/lessons.test.ts` | 06 | every key exists, every slide/step id unique, every scenario id exists |
| `src/ui/i18n/parts/enTutorial.ts`, `deTutorial.ts` (04/05), `enTutorialBasics.ts`, `deTutorialBasics.ts`, `enTutorialLessons.ts`, `deTutorialLessons.ts` (05) | 04/05 | texts (split so each file stays < 300 lines) |
| `src/ui/tutorial/SlideDeck.tsx` (+ css, test) | 07 | slides in a `Dialog`: back/next, dots, card pictures, quiz |
| `src/ui/tutorial/SlideVisual.tsx` (+ css) | 07 | renders a `SlideVisual` (cards, a trick, a table of values) |
| `src/ui/tutorial/Quiz.tsx` (+ test) | 07 | one multiple-choice question with feedback |
| `src/ui/tutorial/TutorialScreen.tsx` (+ css, test) | 08 | the lesson route: slides → game → end |
| `src/ui/tutorial/tutorialTable.ts` (+ test) | 08 | `startTutorialTable(scenario, name)` (fake network host, like `dev/localTable.ts`) |
| `src/ui/tutorial/tutorialConnection.ts` (+ test) | 08 | `withInterceptor(connection, { onReady, onAbort })` |
| `src/ui/tutorial/TutorialGame.tsx`, `TutorialBar.tsx` (+ css, test) | 08 | the running lesson game: starts/stops the table, bar with coach toggle and End lesson |
| `src/ui/tutorial/CoachLayer.tsx`, `TipBar.tsx` (+ css, tests) | 08 | the coach on top of the game (coach dialogs use the shared `Dialog`), tip line with the Hint button |
| `src/ui/tutorial/hintContext.ts`, `hintText.ts` (+ test) | 08 | the hint: context for the highlighted card, text of a suggested action |
| `src/ui/tutorial/LessonEndDialog.tsx` (+ test) | 08 | repeat / next / play freely / home |
| `e2e/tutorial.spec.ts` | 09 | picker → basics slides → suit lesson played with hints → lesson end |

## 7. Done criteria for the whole feature

- `npm run check` green; `npx playwright test e2e/tutorial.spec.ts e2e/layout.spec.ts` green.
- Manual check (`npm run dev`): Home → "Learn Skat" → each of the five lessons. In every guided
  lesson: the intro slides, then the game; each phase opens its coach dialog once; the tip bar
  always says what to do; "Hint" highlights a card while playing and names the action otherwise;
  following the hints reaches the planned result (`03-table-scenarios.md` §2); the result dialog's
  Continue opens the lesson end dialog; "Play freely" deals a random game without coach. Check a phone
  size (360×640) and a desktop size; the coach never covers the hand or the phase panel buttons.
- Both languages read naturally (German uses the German Skat terms: Reizen, Sagen, Hören, Passe,
  Alleinspieler, Gegenspieler, Drücken, Stich, Augen, Trumpf, Bedienen, Schmieren).
- Docs updated (each step lists its docs), decisions logged, one changelog entry.
