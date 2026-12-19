# End-to-end tests (Playwright, `e2e/`)

Several browser contexts (one per player, each with its own `localStorage`) play through the real
UI over real WebRTC, using a local signaling relay instead of public Nostr relays.

## 1. Setup and running

```sh
npx playwright install chromium        # once
npm run e2e                            # all specs (several minutes)
npx playwright test e2e/game.spec.ts   # one spec
npx playwright test -g "fits phone"    # tests whose title matches
```

- Use an installed Chromium instead: `WEBSKAT_CHROMIUM=/path/to/chromium npm run e2e`.
- In sandboxed shells Chromium may need to run unsandboxed (its single-instance socket is
  blocked); normal machines do not need this (`decisions.md` I86).
- Port 5173 (app) and 8787 (relay) must be free, or already serve this project (outside CI the
  servers are reused).

## 2. Configuration (`playwright.config.ts`)

- `webServer`: `node scripts/relay.mjs` (port 8787) and
  `npx vite --port 5173 --strictPort` with `VITE_SIGNALING=ws-relay`,
  `VITE_RELAY_URL=ws://localhost:8787`.
- Chromium only, `workers: 1`, not parallel, test timeout 240 s (long specs raise it with
  `test.setTimeout`), `expect` timeout 15 s.
- Launch arg `--disable-features=WebRtcHideLocalIpsWithMdns` (local WebRTC between contexts).
- `trace: 'retain-on-failure'`: on failure open the trace with
  `npx playwright show-trace test-results/<test>/trace.zip`.
- `tsconfig.e2e.json` types and lints the e2e code like the app code (`npm run check` covers it).

## 3. Specs

| Spec | Scenario | Duration |
|---|---|---|
| `game.spec.ts` (A) | Host + 2 players: create, join by key, start, robots play one game; all three see the same result and one history row; the host's "Analyze game" opens the analysis in a new tab (deal shown, replay steps, scores appear unless passed in) | ~1.5 min |
| `geberskat.spec.ts` (B) | Public table found in the list by a 4th player; 4 players; the dealer sits out; after Continue the next game has another dealer/sitter | ~3.5 min |
| `reconnect.spec.ts` (C) | Client reload mid-game gets seat and hand back; start page goes back to the stored table; host reload resumes and clients reconnect to the same game; a client that leaves the lobby disappears from the host's seats | — |
| `layout.spec.ts` (D) | Offline `#/dev/local?seed=6&bots=easy` at 12 viewports; checks every phase (§5) | — |
| `version.spec.ts` | The version label sits bottom left on Home and opens `#/changelog` in a new tab; the newest release is the shown version | ~5 s |
| `tutorial.spec.ts` | Offline, no relay: picker, basics quiz, suit lesson with a hint, the robot plays the game, lesson end, free play, nothing stored in localStorage; the grand lesson fits 360×640 with the tip line and the first card in view | ~20 s |
| `replace.spec.ts` | Host replaces a player who is gone by a waiting player (Players dialog, `replace-with`); a disconnected player takes its seat back through the invite link from Players | ~40 s |

## 4. Helpers (`e2e/helpers.ts`, `e2e/robot.ts`)

- `newPlayer(browser, name)`: new context, opens `/#/`, fills "Your name".
- `createTable(page, {tableName?, isPublic?})` → key text `ABCD-EFGH`; `joinTable(page, key)`;
  `startGame(host)`; `waitForHand(page)` (10 cards); `handCards(page)`; `storageKey`,
  `hasHostSnapshot`; `closeAll(players)`.
- Robot clicker `robotStep(page)`: takes the first option the page offers, in this order:
  Continue (if allowed), `pickup`, `play-hand`, `no-double` (doubling window), discard (select two cards, then
  `discard-submit`), declare (first enabled `declare-option-*`, then `declare-submit`),
  `bid-submit` / `bid-hold` / `bid-claim` / `bid-pass`, else the first **enabled** `hand-card-*`
  (illegal cards are disabled buttons).
  It needs no rule knowledge: the engine decides what is enabled.
- `playUntilResult(pages)` loops the robots until every page shows `result-dialog`;
  `continueAfterResult(pages)` presses Continue everywhere.
- Hand cards overlap: click the visible **left** part, `position: { x: 6, y: 40 }` (`decisions.md`
  I69, I88). A click on the center hits the next card.
- Labels and regexes are English (`getByLabel('Your name')`, `/Sitting out: …/`). They rely on a
  non-German browser locale; a `de*` locale would switch the UI to German.

## 5. Layout test details (`layout.spec.ts`)

Viewports: 360×640, 390×844, 844×390, 640×360, 768×1024, 1280×720, 1920×1080, 1366×768, 1280×800,
1024×768, 1440×900, 900×600 (width ≤ 900 also gets `isMobile` + `hasTouch`). The test opens `#/dev/local?seed=6&bots=easy`, presses Start, wins
the bidding (with seed 6 an easy bot always passes, because the fixed seed restarts the bot RNG on
each bot turn), picks up, discards (12 cards), declares, and plays. In each phase it asserts:

- no page scroll (`scrollHeight ≤ innerHeight + 1`, same for width);
- every `hand-card-*`, `opponent-seat`, `trick-area`, `status-line`, `bid-summary`, `phase-panel` box is
  inside the viewport;
- every corner of the Skat cards (`skat-pile` images) and of the trick slots (cards or empty spots) lies
  on the felt: inside the rounded rectangle of `felt` shrunk by its `--felt-rim` (1 px tolerance);
- the `phase-panel` ends above the first hand card (it covers felt and status, never the hand);
- hand card width ≥ 60 px when `min(width, height) ≤ 480`, and ≤ 104 px always;
- saves `test-results/layout-<viewport>-<phase>.png` for review by eye.

If you change the seed logic, the bot RNG or `#/dev/local`, re-check that seed 6 still lets the
viewer win the bidding.

## 6. Test ids (`data-testid`, keep this list in sync with the code)

| Screen | Ids |
|---|---|
| Every screen | `app-version` (version link, opens `#/changelog` in a new tab) |
| Changelog | `changelog`, `changelog-release` |
| Analysis | `analysis-screen`, `analysis-invalid`, `analysis-deal`, `analysis-board`, `analysis-seat-<role>` (`aria-current` on the player to move), `analysis-card-<CardId>` (playable cards only), `analysis-trick`, `analysis-start`, `analysis-back`, `analysis-forward`, `analysis-end`, `analysis-play-best`, `analysis-reset`, `analysis-real-hands`, `analysis-epsilon`, `analysis-pause`, `analysis-status`, `analysis-variant`, `analysis-scores`, `analysis-score-<CardId>`, `analysis-tricks`, `analysis-trick-<n>`, `analysis-result` |
| Home | `create-table`, `join-key-input`, `join-invite-input`, `join-submit`, `public-table`, `public-join`, `open-tutorial` |
| Tutorial picker | `tutorial-picker`, `tutorial-basics-first` (switch), `lesson-<id>` (`basics`, `suit`, `grand`, `null`, `defense`, `scoring`), `tutorial-home` |
| Tutorial game | `tutorial-bar`, `tutorial-coach-toggle`, `tutorial-exit`, `coach-dialog`, `coach-ok`, `tutorial-tip`, `tutorial-hint`, `lesson-end`, `lesson-end-next`, `lesson-end-repeat`, `lesson-end-free`, `lesson-end-scoring`, `lesson-end-lessons` |
| Tutorial slides | `tutorial-slides` (the dialog), `tutorial-slide-back`, `tutorial-slide-next`, `tutorial-slide-done` (last slide), `tutorial-slide-skip`, `tutorial-quiz-option-<i>` |
| Table screen / TopBar | `connection-banner`, `connection-status`, `open-stats`, `open-log`, `open-players`, `open-settings`, `leave-table`, `retry-join` |
| Game log dialog | `log-dialog`, `log-list`, `log-entry` (one per entry, oldest first) |
| Players dialog | `players-dialog`, `players-row-<i>`, `replace-<i>`, `replace-with`, `replace-level`, `replace-confirm`, `players-kick-<i>`, `reinvite-<i>`, `invite-code`, `invite-link`, `players-pending`, `players-abort-game` |
| Lobby | `table-key`, `seat-<i>`, `bot-level-<i>`, `rule-ramsch`, `rule-bock`, `rule-kontra`, `game-limit`, `game-limit-status`, `add-bot`, `start-game` |
| Game | `bock-info`, `opponent-seat`, `trick-area`, `trick-slot-left`, `trick-slot-right`, `trick-slot-bottom`, `trick-dismiss`, `last-trick`, `status-line`, `bid-summary`, `bid-bubble-left`, `bid-bubble-right`, `bid-bubble-bottom`, `sitting-out`, `sitting-out-you`, `felt`, `felt-stamp`, `felt-rim` (winter), `snowfall`, `snow-drift`, `santa-hat`, `christmas-tree`, `light-string`, `winter-greeting`, `skat-pile`, `phase-panel`, `panel-info`, `panel-status`, `panel-summary`, `panel-bock`, `hand-card-<CardId>`, `abort-game` (host, player on turn disconnected) |
| Bidding | `bid-submit`, `bid-hold`, `bid-claim`, `bid-pass`, `bid-current`, `bid-turn` |
| Skat / declare | `pickup`, `play-hand`, `discard-submit`, `declare-option-0..5` (♣ ♠ ♥ ♦ Grand Null), `declare-submit` |
| Kontra / Re | `kontra`, `re`, `no-double` |
| Result | `result-dialog`, `continue`, `open-analysis` (opens `#/analysis` in a new tab) |
| Stats / settings | `stats-dialog`, `stats-tab-standings`, `stats-tab-history`, `stats-tab-charts`, `stats-scoring`, `history-row`, `stats-export-csv`, `settings-dialog`, `settings-tab-display`, `settings-tab-play`, `setting-language`, `setting-confirm`, `setting-scoring`, `setting-trick-display`, `setting-bid-bubble`, `setting-theme`, `setting-snow` |
| Dialogs | `dialog-close` (the × of every `Dialog`), `log-dialog`, `players-dialog`, `about-dialog` |

Find them all: `grep -rhoE 'data-testid=(\{`[^`]*`\}|"[^"]*")' src | sort -u`.

## 7. Writing a new e2e test

1. Prefer a unit or component test; use e2e only for multi-browser flows, real networking,
   reloads, or layout.
2. Reuse `helpers.ts` and `robot.ts`; add new shared steps there.
3. Address elements by `data-testid` (add one in the component if needed and list it in §6).
4. Wait with `expect(...).toBeVisible()` / `toHaveCount()`, not fixed sleeps.
5. Close every context in `finally` (`closeAll`).
6. Run the spec alone, then the whole suite, then `npm run check` (lint covers `e2e/`).
