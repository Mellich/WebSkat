# AGENTS.md — `src/ui` (React)

Read first: `docs/ui.md` (routes, screens, stores, settings, storage, i18n) and, for the in-game
screen, `docs/ui-game-screen.md`. Stats UI: `docs/statistics.md` §3. Test ids: `docs/dev/e2e.md` §6.

## Rules for this folder

- React 19 function components + hooks; TypeScript strict; plain CSS modules + variables in
  `styles/tokens.css`. **No** UI framework, Tailwind, router, chart or animation library.
- **The UI never decides whether a move is legal.** Enable cards/buttons strictly from
  `view.game.legal` (`playableCards`, `bidValues`, `canHold`, `canPassBid`, `canClaim`,
  `canPickUp`, `canPlayHand`, `discardFrom`, `declarations`). Do not import `legalCards`,
  `applyAction` or `applyCommand` into components. Read-only helpers are fine: `sortHand`,
  `declarationFloorValue`, `computeStats`, `formatKey`, …
- Send declarations/actions that come from `legal` (find by equality); never build your own.
- The UI talks to the game **only** through the `GameConnection` in the session store
  (`connection.send(command)`). Network setup lives in `net/actions.ts` only.
- All user-visible text through `useT()` / `t('key', params)`; add keys to **both**
  `i18n/parts/enApp|enGame|enPanels.ts` and the matching `de*.ts` part (`en.ts`/`de.ts` only merge). Error toasts use `error.<CODE>`.
- **Two looks: tavern (`classic`) and winter.** Both are dark. Winter decoration lives in `winter/`, is `aria-hidden` with `pointer-events: none`, and any animation must stop under `prefers-reduced-motion` (`docs/ui.md` §13).
- **Match the dark theme for every new element.** Use the tokens (`--ink`, `--panel-solid`, `--accent`); native controls (`select` + `option`, inputs, scrollbars) are themed in `styles/global.css` with `color-scheme: dark`. Never leave browser-default light controls; add a global rule for a new element type (`docs/ui.md` §10).
- Image URLs only via `assets.ts` (`import.meta.env.BASE_URL`).
- `localStorage` only through `persist/storage.ts` and `persist/*`; zod-validate on read; wrap in
  try/catch.
- Accessibility: real `<button>`s, `aria-label` on icon buttons, `aria-live` status line, Esc
  closes dialogs, tap targets ≥ 44 px.
- Mobile first. The game screen must fit the viewport without scrolling (360×640 … 1920×1080).
- Stable `data-testid` on interactive elements used by tests; list new ones in `docs/dev/e2e.md` §6.
- Components < 300 lines, one per file, `X.module.css` next to `X.tsx`.
- DEV-only screens are lazy imports behind `import.meta.env.DEV` (`App.tsx`).

## File map

| Path | Contents |
|---|---|
| `router.ts` | `Route` (table route carries `invite`; `analysis` carries the raw `g` data; `tutorial`, `tutorial-lesson`), `parseRoute`, `useRoute`, `navigate`, `tableHash(key, invite?)`, `tutorialHash(lesson?, basics?)` |
| `version.ts` | `APP_VERSION` (from `package.json` via Vite `define __APP_VERSION__`; `docs/dev/versioning.md`) |
| `changelog/` | `changelogText.ts` (`CHANGELOG.md?raw`), `parseChangelog.ts` (`parseChangelog`, `splitInlineCode`, `parseSemver`); `changelog.test.ts` checks the changelog against `APP_VERSION` |
| `screens/ChangelogScreen.tsx` | `#/changelog`: releases from `CHANGELOG.md`, translated headings |
| `tutorial/lessonIds.ts` (+ test) | `LESSON_IDS`, `LessonId`, `isLessonId`, `PICKER_LESSONS`, `nextLesson`, `LESSON_KEYS` (title and short text keys per lesson) |
| `tutorial/TutorialCard.tsx` (+ css) | the Home card `open-tutorial`; accent highlight until `tutorialSeen` |
| `tutorial/TutorialPicker.tsx` (+ css, test) | `#/tutorial`: five lesson tiles, "basics first" switch (default `!tutorialSeen`), scoring and home buttons |
| `tutorial/tutorialTable.ts` (+ test) | `startTutorialTable(scenario, humanName, tableName)`: the tutorial table on the fake network, attached to the session with `cacheRecords: false`; `enableRandomDeals()` for free play |
| `tutorial/tutorialConnection.ts` (+ test) | `withInterceptor(connection, { onReady, onAbort })`: `ready` and `abort-game` go to the lesson, everything else is forwarded |
| `tutorial/TutorialGame.tsx` (+ css, test) | a lesson's game: bar, hint provider, `CoachLayer`, the normal `GameScreen` on the wrapped connection; modes `lesson`, `end`, `free` |
| `tutorial/TutorialBar.tsx` (+ css) | the lesson title, the coach switch (`tutorial-coach-toggle`), "End lesson" (`tutorial-exit`) |
| `tutorial/CoachLayer.tsx` (+ css, test) | seen dialogs (local state), `nextCoachStep`, the coach dialog (`coach-dialog`, `coach-ok`) and the `TipBar` |
| `tutorial/TipBar.tsx` (+ css, test) | the tip line (`tutorial-tip`) and the Hint button (`tutorial-hint`, enabled on the human's turn) |
| `tutorial/hintText.ts` (+ test) | `hintText(action, t)`: one exhaustive switch, the action in words |
| `tutorial/hintContext.ts` | `HintState`, `HintCardsProvider`, `useHintCards()` (empty outside the tutorial; `GameScreen` highlights these cards) |
| `tutorial/LessonEndDialog.tsx` (+ css, test) | the end of a lesson: result text and the buttons `lesson-end-*` |
| `tutorial/TutorialScreen.tsx` (+ css, test) | `#/tutorial/<lesson>`: the slides of the lesson (`basics=1` puts the basics first), then the game (step 08); slide lessons finish to the picker and set `tutorialSeen`; keyed by lesson in `App.tsx` |
| `tutorial/SlideDeck.tsx` (+ css, test) | the slides in the shared `Dialog`: Back/Next, progress, Skip, arrow keys, the quiz keyed by slide |
| `tutorial/SlideVisual.tsx` (+ css) | one visual per slide kind (cards, trick, points table, values table, bids, roles); numbers from the engine |
| `tutorial/Quiz.tsx` (+ css, test) | one multiple-choice question; feedback in a `role="status"` line, Try again resets; never blocks Next |
| `tutorial/lessonTypes.ts` | `Slide`, `SlideVisual`, `QuizQuestion`, `CoachContext`, `CoachStep`, `Lesson`, `Params` (lesson data types) |
| `tutorial/triggers.ts` (+ test) | pure readers of a `CoachContext`: `phaseIs`, `myTurn`, `amDeclarer`, `tricksDone`, `cardsInTrick`, `mustFollow`, `myBidEvents`, `canClaim`, `canHold`, `playedResult`, `iWon`, `partnerId`, `nameOf`, `lastPasserId` |
| `tutorial/coach.ts` (+ test) | `nextCoachStep(lesson, ctx, seen)`: first unseen dialog, first matching tip (lesson tips, then common) |
| `tutorial/lessons/` | the lesson data: `basics.ts`, `scoring.ts` (slides), `suit.ts`, `grand.ts`, `null.ts`, `defense.ts` (slides and coach steps), `common.ts` (`COMMON_TIPS`, `cardIds`, `cardTrio`), `index.ts` (`LESSONS`) |
| `tutorial/lessons.test.ts`, `lessons.play.test.ts` | data checks (ids, quiz indices, card ids, keys, dealt hands) and the play-through of the four game lessons with the hints: the order of the coach dialogs |
| `analysis/link.ts` (+ test) | `encodeAnalysis`, `decodeAnalysis` (zod + `validateInput`, never throws), `analysisHash`, `analysisUrl`, `openAnalysis` (new tab) |
| `analysis/inputSchema.ts` | `AnalysisInputSchema` (zod) for the link data |
| `analysis/AnalysisScreen.tsx` (+ css, test) | `#/analysis`: decodes the link once, summary line, `DealOverview`, `AnalysisReplay` (not for passed-in games); optional `workerFactory` prop for tests |
| `analysis/AnalysisReplay.tsx` (+ css) | owns the line, real-hands switch, pause and `useCardScores` (hook call only here); layout, keyboard (ArrowLeft/Right, Home/End) |
| `analysis/DealOverview.tsx` (+ css, test) | starting cards per role (`sortHand`), declarer `*`, Skat, discarded after a pickup |
| `analysis/ReplayBoard.tsx` (+ css, test) | the board: three `SeatHand`s and the current trick; `analysis-board` |
| `analysis/SeatHand.tsx` (+ css) | one seat: name, points, tricks, hand; the mover's playable cards are buttons with a win-rate badge |
| `analysis/ReplayControls.tsx` (+ css) | step buttons, status line, variant badge and reset, real-hands switch, play best, pause, samples |
| `analysis/ScoreList.tsx` (+ css) | score rows per playable card (`rankStats`), notice for Ramsch and errors |
| `analysis/TrickHistory.tsx` (+ css) | every trick of the line, click jumps to its end; variant marks |
| `analysis/AnalysisResult.tsx` (+ css) | result of a finished line: played (won/lost, points, value) and Ramsch (losers, Durchmarsch, per-player) |
| `analysis/analysisSummary.ts` (+ test) | `summaryText(input, t)`: the one-line game summary |
| `analysis/scoreFormat.ts` (+ test) | `percent`, `points`, `rankStats`, `winTone` (score text, order and badge colour) |
| `analysis/lineNav.ts` (+ test) | pure cursor moves (`moveTo`, back, forward, `jumpToTrick`, `resetToActual`) |
| `analysis/roleKey.ts` | seat role to translation key (exhaustive) |
| `analysis/analysisFixtures.ts` | test-only: played, Ramsch and passed-in inputs, `fakeWorker` (the real runner with a step queue); not used by the app |
| `analysis/workerProtocol.ts` | `WorkerRequest` (`analyze` with an id, `stop`), `WorkerResponse` (`scores`, `error`); typed only, never leaves the tab |
| `analysis/runner.ts` (+ test) | `createRunner({post, schedule, seed})`: the sampling loop (batches via `scoreBatch`, stale ids dropped, cap `MAX_SAMPLES_PER_CARD`); no worker, no DOM |
| `analysis/analysis.worker.ts` | the module worker: `createRunner` on `postMessage`; `setTimeout` as scheduler |
| `analysis/useCardScores.ts` (+ test) | `useCardScores(input, plays, useRealHands, paused)`: one worker per screen, restarts on a new position, pause/resume keeps the stats; `defaultWorkerFactory` (the real `Worker`) |
| `assets.ts` | `cardUrl`, `backUrl`, `logoUrl`, `stampUrl` (felt stamp), each with an optional `Theme` (`classic` \| `winter`), `BackIndex`, `DEFAULT_BACK` |
| `preload.ts` | `cardImageUrls(back)`, `preloadImages(urls)`: loads card faces and back once per page |
| `cardNames.ts` | `cardLabel` (English fallback card name, default prop of components) |
| `classNames.ts` | `cls(...)` joins class names |
| `screens/Home.tsx` | start page: name, rejoin/resume, create, join by key, public list, About |
| `screens/TableScreen.tsx` | `#/t/KEY`: name form, `openTable(key, name, invite)`, TopBar, connection banner (Retry for `TIMEOUT`), lobby or game |
| `screens/TableLobby.tsx` | key + copy, seats, bot strength selects, Add bot, Start, Kick |
| `game/GameScreen.tsx` (+ `.module.css`) | in-game grid (portrait, side layout, compact extras), bid bubbles, phase panel overlay, hand (highlights the tutorial hint, `useHintCards`), result |
| `game/phasePanelContent.tsx` | `phasePanelContent(...)`: the panel content per phase (bidding, Skat, discard, declare, Kontra/Re) or null |
| `game/PanelInfo.tsx` (+ `PhasePanel.module.css`) | the panel's info block: what the covered status row says and the panel needs (declarer, Bock, reconnect wait, Abort) |
| `game/StatusArea.tsx` (+ `.module.css`) | status line row, declarer summary (`bid-summary`), Bock line (`bock-info`), sitting-out line |
| `game/TableCenter.tsx` (+ `.module.css`) | the felt: stamped logo, Skat pile, bottom bid bubble, trick at fixed positions, last-trick bubble; trick/Skat card size fitted to the felt |
| `game/AbortGameButton.tsx` | host's "Abort game" button in the status row, with a confirm dialog |
| `game/BiddingPanel.tsx` | current bid, whose turn, Bid N / Hold / Play (18) / Pass |
| `game/bidBubbles.ts` | `latestPerPlayer`, `bubbleText` (pure) for the bid bubbles |
| `game/useBidBubbles.ts` | bubbles per player from the growth of `bidding.history`, timers per bubble |
| `game/declarerSummary.ts` | the declarer line per phase (`declarerSummary`, pure) |
| `game/SkatPanels.tsx` | `SkatDecision` (pick up / Hand), `DiscardPanel` |
| `game/DoublingPanel.tsx` | `DoublingPanel`: Kontra / Re / no-double buttons (`kontra`, `re`, `no-double` test ids) |
| `game/DeclarationPicker.tsx` | game tiles, extras, floor-value hint, Declare |
| `game/ResultDialog.tsx` | result sheet, score table of the selected scoring system, "Analyze game" (`open-analysis`, `analysisInputFromView` + `openAnalysis`), Continue / ready state |
| `game/viewFixtures.ts` | test helper: `finishedGameFixture`, `tableViewFixture` (not used by the app) |
| `game/RamschResult.tsx` | the Ramsch part of the result sheet: headline (losers or Durchmarsch), Jungfrau line, card points and score change per player, Skat |
| `game/useShownTrick.ts` | holds a finished trick for `trickDisplayMs` |
| `game/seats.ts` | `opponentsOf` (seat order relative to the viewer), `namesById` |
| `game/trickPositions.ts` | `trickSeats` (who is left / right / bottom), `placeTrick` (plays → positions) |
| `game/labels.ts` | `cardName`, `cardShort`, `declarationLabel`, `spitzenLabel`, `suitKey`, `suitSymbol` |
| `components/` | `Card` (`disabled` = button that cannot be clicked), `Hand` (interactive hands are all buttons), `OpponentSeat`, `TrickArea`, `SkatPile`, `SpeechBubble`, `CardChip(s)`, `ConnectionDot`, `VersionBadge` (version link bottom left), `TopBar`, `Toast(s)`, `ConfirmDialog`, `SettingsDialog` (two tabs), `AboutDialog`, `PlayersDialog` (+ `PlayerRow`, `ReplaceChooser`, `InviteBox` (copy box; table invite and per-player invite); `PlayersDialog.module.css`), `GameLogDialog` (`GameLogDialog.module.css`), `Dialog` (shared modal shell with the × close button; `Dialog.module.css`), `Tabs`, `SegmentedControl`, `Switch` (each with its `.module.css`) |
| `stats/` | `StatsPanel` (a `Dialog` with `Tabs`; scoring is a `SegmentedControl`), `Standings`, `History`, `ScoreChart`, `ByType`, `chartGeometry.ts`, `gameLabel.ts`, `csv.ts` (CSV export of the history) |
| `store/session.ts` | `useSession` (connection, host, status, view, records, toasts), `errorText` |
| `store/settings.ts` | `useSettings` (settings + `update`) |
| `log/logText.ts` | `logText(entry, t)`: the text of one game-log entry (plan 10) |
| `persist/` | `storage.ts` (`browserStorage`), `settings.ts`, `session.ts`, `hosted.ts` (host snapshots), `hostedMigrate.ts` (`migrateSnapshot`, all snapshot upgrades), `records.ts` (record cache) |
| `net/actions.ts` | `hostTable`, `openTable`, `resumeHostedTable`, `leaveTable` |
| `net/transport.ts` | `getTransport()` (one Trystero transport per page) |
| `i18n/` | `en.ts` (source, `TranslationKey`), `de.ts`, `index.ts` (`translate`, `useT`, `translateNow`, `Language`) |
| `i18n/parts/` | `enApp`, `enGame`, `enPanels`, `enAnalysis`, `enLog`, `enTutorial`, `enTutorialBasics`, `enTutorialLessons` and their `de*` twins: the dictionary split (each key in one part) |
| `styles/` | `tokens.css` (colors, `--card-w`…), `global.css`, `winter.css` (winter theme token and body overrides, `[data-theme='winter']`) |
| `winter/` | the winter theme (`docs/ui.md` §13): `WinterLayer` (`data-theme` on `<html>`, snow drift, `SnowFall`), `SnowFall` (+ css; `flakeAt` pure), `ChristmasTree`, `SantaHat`, `LightString`, `FeltDecor` (each with its `.module.css`), `season.ts` (`themeFor`: auto = winter in December) + `useTheme` (the look in effect; components never read `settings.theme` directly), `season.test.ts`, `WinterLayer.test.tsx` |
| `dev/` | `DevLocal.tsx` + `localTable.ts` (`#/dev/local`), `Gallery.tsx` (`#/dev/gallery`) |
| `*.test.ts(x)` | component/hook tests (jsdom pragma) and pure UI helper tests |

## State handling

- `useSession` is updated only from `ConnectionEvent`s (`attach` subscribes). Components read it
  with selectors (`useSession((s) => s.view)`).
- Local UI state (selected card, discard picks, open dialog, trick hold) stays in components and
  is never sent over the network.
- `GameScreen` is keyed by the game number, so local state resets for each game.

## Recipes

- **New dialog:** wrap the content in `<Dialog title size testId>` (`components/Dialog.tsx`). It
  brings the title bar, the × button and Esc. Do not write a backdrop or a close button of your own.
  Tab sets go in `toolbar` with `Tabs`; buttons beside × go in `actions`.
- **New on/off setting or option:** `Switch` for a boolean; `SegmentedControl` for two or three
  options; a `<select>` for longer lists.

- **New button that sends a command:** read the permission from `view.game.legal` (or
  `view.table` / `view.you` for lobby actions), call `connection.send(...)`, add `data-testid`,
  add i18n keys, write a jsdom test that checks enabled/disabled and the sent command.
- **New setting:** `persist/settings.ts` (schema with `.default()`, `defaultSettings`) →
  `SettingsDialog.tsx` → i18n → `persist.test.ts` → `docs/ui.md` §6.
- **Layout change in the game screen:** edit `GameScreen.module.css` (grid layouts), `TableCenter.module.css`
  (felt, card fit) or `PhasePanel.module.css` (panel overlay) and check
  with `npx playwright test e2e/layout.spec.ts` plus a look at the screenshots in `test-results/`.
