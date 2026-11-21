# Step 08: the guided game (ui)

**Read first:** `docs/ui.md` §3–§5 (table screen, wiring, stores), `docs/ui-game-screen.md` (layout,
panels, result dialog), `src/ui/dev/localTable.ts` (the pattern to copy), `src/ui/store/session.ts`,
`src/net/connection.ts` (`GameConnection`), `02-table-tutorial-setup.md`, `06-ui-lesson-model.md`.

**Goal:** after the intro slides a game lesson starts a real game on this browser (fake network,
two Normal bots, the fixed deal), shows the normal `GameScreen`, and adds on top: coach dialogs, a
tip bar, a hint button, and the lesson end dialog.

## 1. Files

| File | Contents |
|---|---|
| `src/ui/tutorial/tutorialTable.ts` (+ test) | `startTutorialTable(scenario, humanName, tableName)` |
| `src/ui/tutorial/tutorialConnection.ts` (+ test) | `withInterceptor(connection, handlers)` |
| `src/ui/tutorial/TutorialGame.tsx` (+ `.module.css`, test) | starts/stops the table, renders bar, tip bar, `GameScreen`, `CoachLayer` |
| `src/ui/tutorial/TutorialBar.tsx` (+ `.module.css`) | lesson title, Coach on/off, End lesson |
| `src/ui/tutorial/CoachLayer.tsx` (+ test) | seen-set state, `nextCoachStep`, coach `Dialog`, `TipBar` |
| `src/ui/tutorial/TipBar.tsx` (+ `.module.css`) | the tip line and the Hint button |
| `src/ui/tutorial/hintContext.ts` | `HintContext` (`readonly CardId[]`, default `[]`), `useHintCards()` |
| `src/ui/tutorial/hintText.ts` (+ test) | `hintText(action, t)` |
| `src/ui/tutorial/LessonEndDialog.tsx` (+ test) | the end dialog |
| `src/ui/tutorial/TutorialScreen.tsx` | phases `slides → game → end → free` |
| `src/ui/game/GameScreen.tsx` | read `useHintCards()` for the hand highlight (≤ 3 lines; file must stay < 300) |
| `src/ui/store/session.ts` | `attach` gets an optional `cacheRecords?: boolean` (default true) |
| `src/ui/i18n/parts/enTutorial.ts` / `deTutorial.ts` | keys of §7 |

## 2. Starting the table (`tutorialTable.ts`)

```ts
export interface TutorialRun {
  readonly key: string;
  readonly host: Host;
  /** From now on deals use random seeds (free play after the lesson). */
  enableRandomDeals(): void;
}

export function startTutorialTable(scenario: ScenarioId, humanName: string, tableName: string): Result<TutorialRun, TableErrorCode>;
```

Copy the shape of `startLocalTable` (`dev/localTable.ts`):
- `key = normalizeKey(generateKey(randomBytes))`.
- `tutorialTable(setupFor(scenario, { key, tableName, humanName, now: Date.now() }))`; on error return it.
- `let random = false;` `createHost({ transport: createFakeNetwork().transportFor('tutorial'), table,
  now: () => Date.now(), randomSeed: () => (random ? randomUint32() : TUTORIAL_BOT_SEED) })`. No
  `persist`, no `lobby`: nothing is saved, nothing is advertised.
- `useSession.getState().attach({ key, connection: host.connection, host, cacheRecords: false })`.
  `attach` already closes a previous connection (a hosted real table keeps its snapshot and can be
  resumed from Home; say so in `docs/ui.md`).
- `enableRandomDeals()` sets `random = true`.

`session.ts`: `cacheRecords: false` skips `loadRecordCache` on attach and `cache(...)` on record
events, so tutorial games never land in `localStorage` (`webskat.records.<KEY>`). Test it in the
existing session store test.

## 3. The wrapped connection (`tutorialConnection.ts`)

```ts
export function withInterceptor(
  connection: GameConnection,
  handlers: { readonly onReady: (() => void) | null; readonly onAbort: () => void },
): GameConnection
```

Delegates `playerId`, `subscribe`, `leave`, `close` unchanged. `send(command)`:
`ready` and `handlers.onReady !== null` → `onReady()` (not sent); `abort-game` → `onAbort()` (not
sent; the host's "Abort game" button restarts the lesson); everything else → `connection.send`.
Pass a new wrapper when the handlers change (memoize with `useMemo`).

## 4. `TutorialScreen` phases

```
slides ──(last slide / skip)──► game ──(Continue in the result dialog)──► end ──(Play freely)──► free
  ▲                               │ (End lesson in the bar) ─────────────► #/tutorial
  └────────── (Repeat: attempt + 1, back to slides? no: straight to game) ◄── end
```

- Slide lessons (`scenario === null`): `slides → end` (no game).
- `game` renders `<TutorialGame key={attempt} lesson scenario coach={true} onReady={() => setPhase('end')} onAbort={() => setAttempt(a => a + 1)} />`.
- `end` keeps `TutorialGame` mounted (the finished table stays visible) and shows `LessonEndDialog`.
  Entering `end` sets `settings.tutorialSeen = true`.
- `free`: calls `run.enableRandomDeals()`, then sends the real `ready` (the wrapper's `onReady` is
  `null` from now on), coach dialogs off (`coach={false}`), tips and hint stay on.
- Unmount of `TutorialGame` (leaving the route, Repeat): `useSession.getState().detach()`; the host
  stops with its connection.

`TutorialGame` reads `view`, `connection`, `host` from `useSession`. Until `view?.game` exists it
shows `table.loading`. Layout: a full-height column like `TableScreen`'s `fixed` mode (`100dvh`, no
scrolling): `TutorialBar`, `TipBar`, then `GameScreen` (`key={view.game.number}`, `connection` =
the wrapper). Do **not** render `TopBar` (no key, no Players dialog, no Leave: the bar replaces it).

## 5. Coach, tips and hint

**`CoachLayer({ lesson, view, coach, script })`**:
- `const [seen, setSeen] = useState<ReadonlySet<string>>(new Set())`.
- `pick = nextCoachStep(lesson, { view, game: view.game, me: view.you.id }, seen)` (skip when
  `view.game === null`).
- When `coach && pick.dialog !== null`: `<Dialog title={t(step.title)} size="sm" testId="coach-dialog" onClose={markSeen}>`
  with the body (`t(step.body, step.params?.(ctx, t))`) and one button `coach-ok` ("Got it") that
  marks the step seen. Rendered after `GameScreen`, so it sits on top of the result dialog too.
- Always renders `TipBar` with `pick.tip` (or nothing).

**`TipBar({ tip, ctx, script })`** (`data-testid="tutorial-tip"`, `aria-live="polite"`): the tip text
on the left; on the right a Hint button (`tutorial-hint`, enabled only when it is the human's turn).
Clicking it:
1. `action = suggestAction(host.getState(), view.you.id, script)` (table, step 02; `host` from the
   session store; `script = null` in free play).
2. shows `hintText(action, t)` in the bar instead of the tip until the view's `seq` changes;
3. when `action.type === 'play'`, provides `[action.card]` through `HintContext` until `seq` changes.

**`GameScreen`** (the only change outside `src/ui/tutorial/`): `const hintCards = useHintCards();`
and the hand's `highlight` becomes `isDiscarding && game.skat !== null ? game.skat : hintCards`. The
context default is `[]`, so normal tables are unchanged (test that `GameScreen` tests still pass).

**`hintText(action, t)`**: one exhaustive `switch (action.type)` (`assertNever` in `default`):
`bid` → `tutorial.hint.bid {value}`; `hold`; `pass`; `claim`; `pickup-skat`; `play-hand`;
`discard` → `{cards}` = the two `cardShort` texts joined with " and " / " und " (key
`tutorial.hint.and`); `declare` → `{game}` = `declarationLabel`; `kontra`, `re`, `no-double`;
`play` → `{card}` = `cardShort` text; `null` action → `tutorial.hint.none`.

**`TutorialBar`** (`data-testid="tutorial-bar"`): `t(lesson title)`; a toggle button
`tutorial-coach-toggle` ("Hide the coach" / "Show the coach", only in `game` phase; hiding stops coach
dialogs, tips stay); "End lesson" (`tutorial-exit`) → `navigate(tutorialHash())`. Icon-only on narrow
screens with `aria-label`s, like `TopBar`.

## 6. `LessonEndDialog`

`<Dialog title={t('tutorial.end.title')} size="sm" testId="lesson-end" onClose={toLessons}>`:
- Text: game lessons: `tutorial.end.won` or `tutorial.end.lost` (from `iWon` of step 06); slide
  lessons: `tutorial.end.slidesDone` for `basics`, nothing extra for `scoring`.
- Buttons (each a `<button>` ≥ 44 px, in this order, only when they apply):
  `lesson-end-next` (`tutorial.end.next` with `{title}` of `nextLesson(id)`; hidden when null),
  `lesson-end-repeat`, `lesson-end-free` (game lessons only), `lesson-end-scoring` (hidden in the
  `scoring` lesson), `lesson-end-lessons` (→ `#/tutorial`).

## 7. New texts

| Key | English | German |
|---|---|---|
| `tutorial.hint.and` | and | und |
| `tutorial.hint.kontra` | Hint: say Kontra. | Tipp: Sag Kontra. |
| `tutorial.hint.re` | Hint: say Re. | Tipp: Sag Re. |
| `tutorial.free.title` | Free play | Freies Spiel |

(`tutorial.free.title` replaces the lesson title in the bar during free play.)

## 8. Tests (write first)

- `tutorialConnection.test.ts`: `ready` calls `onReady` and is not forwarded; with `onReady: null`
  it is forwarded; `abort-game` calls `onAbort`; `game` commands are forwarded unchanged.
- `tutorialTable.test.ts` (jsdom not needed): `startTutorialTable('suit', 'Anna', 'Tutorial')` attaches
  a host; the session view's `game.myHand` equals the scenario hand; the human is middlehand;
  `localStorage` has no `webskat.records.*` key afterwards; after `enableRandomDeals()` and a finished
  game + `ready`, the next game's hand differs from the scenario hand (drive the game with
  `suggestAction` through `connection.send`).
- `hintText.test.ts`: one case per action type, English and German.
- `CoachLayer.test.tsx` (jsdom): with the suit table started, the `coach-dialog` shows the
  `bidStart` title; "Got it" hides it and the tip bar shows `tutorial.suit.bidTip.body`; with
  `coach={false}` no dialog appears.
- `TutorialGame.test.tsx` (jsdom): Hint while playing highlights exactly one hand card (the hand
  card has the highlight state class / `data-state`; check how `Card` marks it) and the bar text starts
  with "Hint:".
- `LessonEndDialog.test.tsx`: buttons per lesson kind (`basics` has no "Play freely"; `defense` has no
  "Next lesson"; `scoring` has no "Scoring and extras").
- `TutorialScreen` test: finishing the slides of `suit` shows the game (`tutorial-bar` present).

Run: `npx vitest run src/ui/tutorial src/ui/game src/ui/store`, then `npm run check`. Then look at it:
`npm run dev`, every lesson at 360×640, 640×360 (compact landscape) and 1440×900. The coach dialog
must not hide the buttons the dialog tells the player to press after "Got it" (it is modal, so this
is about the tip bar: it must not push the hand off-screen; if it does, give the bar a fixed small
height and let the text ellipsize with the full text in `title`).

## 9. Docs

- `docs/ui.md` §12 Tutorial (started in step 07): the guided game, the wrapped connection, coach,
  tips, hint, end dialog, free play; §5: `attach(..., cacheRecords)`.
- `docs/ui-game-screen.md`: one sentence: the hand highlight also shows the tutorial hint
  (`HintContext`, empty outside the tutorial).
- `src/ui/AGENTS.md` file map: all new files; the `GameScreen` line mentions the hint highlight.
- `docs/dev/e2e.md` §6: `tutorial-bar`, `tutorial-tip`, `tutorial-hint`, `tutorial-coach-toggle`,
  `tutorial-exit`, `coach-dialog`, `coach-ok`, `lesson-end`, `lesson-end-next`, `lesson-end-repeat`,
  `lesson-end-free`, `lesson-end-scoring`, `lesson-end-lessons`.
- `docs/decisions.md`: rows "Lesson end" and "First visit" (README §4).
