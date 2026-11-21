# Step 09: e2e test, docs, changelog (finish)

**Read first:** `docs/dev/e2e.md` (setup, robot clicker, test ids), `e2e/AGENTS.md`, `e2e/robot.ts`,
`docs/dev/docs-maintenance.md` §3, `docs/dev/versioning.md` §3.

**Goal:** one Playwright spec for the tutorial, all docs in sync, one changelog entry.

## 1. `e2e/tutorial.spec.ts` (new)

The tutorial needs no relay (fake network), so the spec is quick. One page, Chromium, like the
other specs. Steps:

1. `page.goto('/')` → click `open-tutorial` → `tutorial-picker` visible; five `lesson-*` tiles.
2. **Basics:** click `lesson-basics` → `tutorial-slides` visible with "1 of 10" → click
   `tutorial-quiz-option-1` on the points slide (go there with `tutorial-slide-next`) → the feedback
   says "Correct!" → click Next until `tutorial-slide-done` → `lesson-end` visible → click
   `lesson-end-next` → the URL is `#/tutorial/suit`.
3. **Suit lesson:** click `tutorial-slide-skip` → `tutorial-bar` visible → `coach-dialog` visible with
   the bidding title ("Bidding") → `coach-ok`.
   - Click `tutorial-hint` → `tutorial-tip` text starts with "Hint: bid 18".
   - Click `tutorial-coach-toggle` (hide the coach), then `playUntilResult([page])` from
     `e2e/robot.ts` plays the rest (the robot clicks the first offered option; the lesson must not
     hang on any choice).
   - In the result dialog click Continue (`continueAfterResult` or the result dialog's continue test
     id) → `lesson-end` visible (and **no** new game was dealt: the result dialog is still behind it).
   - Click `lesson-end-free` → a new game is dealt (`hand-card-*` buttons present, the hand differs
     from the scenario hand `CJ SJ HA H10 HK H8 H7 SA S10 D7`).
4. **Layout check** at 360×640 (a second `test` with `page.setViewportSize`): open
   `#/tutorial/grand`, skip the slides, close the first coach dialog; assert
   `document.documentElement.scrollHeight <= innerHeight` and that `tutorial-tip` and the first
   `hand-card-*` are inside the viewport.
5. **No storage:** after the suit lesson, `localStorage` has no key starting with `webskat.records.`
   and no `webskat.host.`.

Run: `npx playwright test e2e/tutorial.spec.ts`; also `npx playwright test e2e/layout.spec.ts`
(GameScreen changed in step 08) and `npx playwright test e2e/game.spec.ts` (Home changed).

## 2. Docs checklist (`docs/dev/docs-maintenance.md` §3)

| Doc | Update |
|---|---|
| `docs/overview.md` §3 | new feature row "F18 Tutorial: lesson picker from Home, slides with quiz, guided games for suit, Grand, Null and defending with coach, hints and lesson end" → `ui.md` §12, `table.md` (tutorial section) |
| `docs/ui.md` | §1 routes, §2 Home card, §5 `cacheRecords`, §6 `tutorialSeen`, §9 new i18n parts, §12 Tutorial (complete it) |
| `docs/ui-game-screen.md` | hint highlight sentence (step 08) |
| `docs/table.md` | tutorial section with scenarios (steps 02/03) |
| `docs/engine.md` | `gameFromDeal`, `validateDeal` (step 01) |
| `docs/hidden-information.md` | hint uses the human's `BotView` (step 02) |
| `docs/dev/e2e.md` | §3 specs table: `tutorial.spec.ts` (E); §6 all new test ids |
| `docs/dev/testing.md` §4 | test inventory: new test files |
| `e2e/AGENTS.md`, `src/*/AGENTS.md` | file maps |
| `docs/README.md` §1 | `plans/` row: mention `plans/tutorial/` (nine steps) |
| `docs/plans/tutorial/README.md` | **Status:** "implemented (steps 01–09)", with the decision numbers used |
| `docs/decisions.md` | check that every row of README §4 was added (next free I numbers) |

## 3. Changelog

Add under `## [Unreleased]` at the top of `CHANGELOG.md` (create the heading above the newest
release if it does not exist). Do **not** bump the version.

```markdown
## [Unreleased]

### Added

- Skat tutorial: "Learn Skat" on the start page opens five lessons. "The basics" explains cards, card points, tricks, following suit and the two parties with pictures and quick questions. The game lessons (suit game, Grand, Null, defending with Kontra and Re) explain the game type and then let you play one guided game against two bots with a prepared deal: a coach explains each step, a tip line says what to do, and "Hint" shows a good move. "Scoring and extras" explains game value, Spitzen, Hand, Schneider, Schwarz, overbidding and the table rules. After a lesson you can repeat it, go to the next one or keep playing freely.
```

## 4. Final checks

1. `npm run check` green.
2. `npx playwright test e2e/tutorial.spec.ts e2e/layout.spec.ts e2e/game.spec.ts` green.
3. Manual check from `README.md` §7 in both languages.
4. Report: what changed (per step), files, the checks and their results, what was not verified.
