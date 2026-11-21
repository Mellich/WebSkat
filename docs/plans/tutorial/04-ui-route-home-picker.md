# Step 04: routes, Home card and lesson picker (ui)

**Read first:** `AGENTS.md`, `docs/ui.md` §1 (routes), §2 (Home), §6 (settings), §9 (i18n), §10
(components, dark theme), `src/ui/AGENTS.md`, `docs/dev/testing.md` (component tests: jsdom pragma,
no jest-dom).

**Goal:** the start page gets a "Learn Skat" card; `#/tutorial` shows the lesson picker;
`#/tutorial/<lesson>` opens a lesson (a stub screen in this step; steps 07/08 fill it).

## 1. Files

| File | Change |
|---|---|
| `src/ui/tutorial/lessonIds.ts` (new) | `LESSON_IDS = ['basics', 'suit', 'grand', 'null', 'defense', 'scoring'] as const`, `LessonId`, `isLessonId(s)`, `PICKER_LESSONS` (the five tiles: all except `scoring`), `nextLesson(id): LessonId \| null` (basics → suit → grand → null → defense → null; scoring → null) |
| `src/ui/router.ts` | two new route kinds (§2) |
| `src/ui/router.test.ts` | new rows (§4) |
| `src/App.tsx` | lazy `TutorialPicker` and `TutorialScreen`, two `case`s |
| `src/ui/tutorial/TutorialCard.tsx` (+ `TutorialCard.module.css`) (new) | the Home card |
| `src/ui/screens/Home.tsx` | `<TutorialCard />` right after the name card (one import, one line) |
| `src/ui/tutorial/TutorialPicker.tsx` (+ `.module.css`, `.test.tsx`) (new) | the picker |
| `src/ui/tutorial/TutorialScreen.tsx` (new, stub) | title of the lesson + "Back to the lessons"; replaced in step 08 |
| `src/ui/persist/settings.ts` | `tutorialSeen: z.boolean().default(false)`; default `false` |
| `src/ui/persist/persist.test.ts` | old stored settings without the field load with `tutorialSeen: false` |
| `src/ui/i18n/parts/enTutorial.ts`, `deTutorial.ts` (new) | the keys of this step (§5); merged in `en.ts` / `de.ts` |

## 2. Routes

```ts
| { readonly kind: 'tutorial' }
| { readonly kind: 'tutorial-lesson'; readonly lesson: LessonId; readonly basics: boolean }
```

`parseRoute`:
- `#/tutorial` → `{ kind: 'tutorial' }`.
- `#/tutorial/<id>` with a valid id → `tutorial-lesson`; `basics` is true exactly when the query has
  `basics=1`. For `id === 'basics'` the flag is always false (the lesson *is* the basics).
- `#/tutorial/<unknown>` → `{ kind: 'tutorial' }`.

Add `tutorialHash(lesson?: LessonId, basics = false): string` next to `tableHash`
(`#/tutorial`, `#/tutorial/suit`, `#/tutorial/suit?basics=1`).

`App.tsx`: both screens are `React.lazy` (like `ChangelogScreen`), available in **all** builds.
`VersionBadge` stays visible on both routes.

## 3. Screens

**`TutorialCard`** (Home): a `section` with the Home `.card` look (copy the few CSS rules into its own
module; do not import `Home.module.css`): heading `tutorial.homeTitle`, one sentence
`tutorial.homeText`, button `tutorial.homeStart` (`data-testid="open-tutorial"`) → `navigate(tutorialHash())`.
When `settings.tutorialSeen` is false the button gets the accent style (class `primary` using
`--accent`), so new players notice it. No name is required to start a lesson.

**`TutorialPicker`** (`#/tutorial`, `data-testid="tutorial-picker"`):
- Header: title `tutorial.pickerTitle`, a sentence `tutorial.pickerIntro`.
- `Switch` "Explain the basics first" (`tutorial.basicsFirst`, test id `tutorial-basics-first`),
  default = `!settings.tutorialSeen`; local state only.
- A grid of tiles, one per `PICKER_LESSONS` entry: `button` with `data-testid="lesson-<id>"`,
  title `tutorial.lesson.<id>.title`, one line `tutorial.lesson.<id>.short`, and a small tag for the
  kind (`tutorial.kind.slides` for `basics`, `tutorial.kind.game` for the others). Clicking
  navigates to `tutorialHash(id, basicsFirst && id !== 'basics')`.
- Footer: link-styled button "Scoring and extras" (`lesson-scoring`, `tutorial.lesson.scoring.title`)
  and "Back to the start page" (`tutorial-home`, `tutorial.backHome`).
- Mobile first: one column below 600 px, two columns above, tiles ≥ 44 px high, dark theme tokens
  only (`--panel`, `--ink`, `--accent`).

**`TutorialScreen` stub:** props `{ lesson: LessonId; basics: boolean }`; shows
`t('tutorial.lesson.' + lesson + '.title')` (use a typed lookup map `Record<LessonId, TranslationKey>`,
not string concatenation, so keys are checked) and a back button to `#/tutorial`.

## 4. Tests (write first)

- `router.test.ts`: `#/tutorial` → tutorial; `#/tutorial/suit` → lesson suit, basics false;
  `#/tutorial/grand?basics=1` → basics true; `#/tutorial/basics?basics=1` → basics false;
  `#/tutorial/poker` → tutorial; `tutorialHash()` / `tutorialHash('null', true)` strings.
- `lessonIds` (in `router.test.ts` or its own test): `nextLesson` order; `isLessonId('x')` false.
- `TutorialPicker.test.tsx` (jsdom): five tiles rendered; clicking `lesson-suit` sets
  `location.hash` to `#/tutorial/suit?basics=1` when the switch is on and `#/tutorial/suit` after
  switching it off; `lesson-basics` never adds `basics=1`; with `tutorialSeen: true` the switch
  starts off.
- `Home.test.tsx`: the `open-tutorial` button exists and navigates to `#/tutorial`.
- `persist.test.ts`: settings stored without `tutorialSeen` parse with `false`.

## 5. Texts (this step)

| Key | English | German |
|---|---|---|
| `tutorial.homeTitle` | Learn Skat | Skat lernen |
| `tutorial.homeText` | New to Skat? Learn the rules step by step and play guided games against bots. | Neu beim Skat? Lerne die Regeln Schritt für Schritt und spiele angeleitete Spiele gegen Bots. |
| `tutorial.homeStart` | Start the tutorial | Tutorial starten |
| `tutorial.pickerTitle` | Skat tutorial | Skat-Tutorial |
| `tutorial.pickerIntro` | Choose what you want to learn. Each game lesson explains the game type and then lets you play one guided game. | Wähle, was du lernen möchtest. Jede Spiel-Lektion erklärt die Spielart und lässt dich dann ein angeleitetes Spiel spielen. |
| `tutorial.basicsFirst` | Explain the basics first | Zuerst die Grundlagen erklären |
| `tutorial.kind.slides` | Explanation | Erklärung |
| `tutorial.kind.game` | Guided game | Angeleitetes Spiel |
| `tutorial.backHome` | Back to the start page | Zurück zur Startseite |
| `tutorial.backLessons` | Back to the lessons | Zurück zu den Lektionen |
| `tutorial.lesson.basics.title` | The basics | Die Grundlagen |
| `tutorial.lesson.basics.short` | Cards, points, tricks and the two parties | Karten, Augen, Stiche und die beiden Parteien |
| `tutorial.lesson.suit.title` | Suit game | Farbspiel |
| `tutorial.lesson.suit.short` | The most common game: a suit is trump. You bid and play Hearts. | Das häufigste Spiel: Eine Farbe ist Trumpf. Du reizt und spielst Herz. |
| `tutorial.lesson.grand.title` | Grand | Grand |
| `tutorial.lesson.grand.short` | Only the four Jacks are trump. You play a Grand. | Nur die vier Buben sind Trumpf. Du spielst einen Grand. |
| `tutorial.lesson.null.title` | Null | Null |
| `tutorial.lesson.null.short` | No trumps, and you must not take a single trick. | Kein Trumpf, und du darfst keinen einzigen Stich machen. |
| `tutorial.lesson.defense.title` | Defending | Gegenspiel |
| `tutorial.lesson.defense.short` | Play together with your partner against the declarer. With Kontra and Re. | Spiele mit deinem Partner gegen den Alleinspieler. Mit Kontra und Re. |
| `tutorial.lesson.scoring.title` | Scoring and extras | Abrechnung und Extras |
| `tutorial.lesson.scoring.short` | Game value, Spitzen, Hand, Schneider, Schwarz, overbidding, table rules | Spielwert, Spitzen, Hand, Schneider, Schwarz, Überreizen, Tischregeln |

`enTutorial.ts` / `deTutorial.ts` hold the app-level tutorial keys (this step and step 08); the
lesson content goes to the parts of step 05. Add the new parts to the merge in `en.ts` / `de.ts`;
the i18n test checks that a key lives in exactly one part.

Run: the four test files, then `npm run check`.

## 6. Docs

- `docs/ui.md` §1: the two routes; §2: the Home card (position 2, after the name); §6: the
  `tutorialSeen` setting (not in the dialog).
- `src/ui/AGENTS.md` file map: `tutorial/` lines (picker, card, lessonIds, screen stub).
- `docs/dev/e2e.md` §6: test ids `open-tutorial`, `tutorial-picker`, `tutorial-basics-first`,
  `lesson-<id>`, `tutorial-home`.
- `docs/decisions.md`: row "Tutorial routes" (README §4).
