# Step 07: the slide dialog with pictures and quiz (ui)

**Read first:** `docs/ui.md` §10 (components, `Dialog`, dark theme), `src/ui/AGENTS.md` (recipes: new
dialog), `src/ui/components/Dialog.tsx`, `src/ui/components/Card.tsx`, `06-ui-lesson-model.md` §2.

**Goal:** a reusable `SlideDeck` that shows a lesson's slides one by one inside the shared `Dialog`,
with card pictures and optional quiz questions. The `basics` and `scoring` lessons become fully usable
(`TutorialScreen` shows their slides); the game lessons show their intro slides and, for now, end there
(step 08 adds the game).

## 1. Files

| File | Contents |
|---|---|
| `src/ui/tutorial/SlideDeck.tsx` (+ `SlideDeck.module.css`, `SlideDeck.test.tsx`) | the dialog |
| `src/ui/tutorial/SlideVisual.tsx` (+ `SlideVisual.module.css`) | renders one `SlideVisual` |
| `src/ui/tutorial/Quiz.tsx` (+ `Quiz.module.css`, `Quiz.test.tsx`) | one question |
| `src/ui/tutorial/TutorialScreen.tsx` | replace the stub: slides phase (§4) |

## 2. `SlideDeck`

```ts
export interface SlideDeckProps {
  readonly slides: readonly Slide[];
  readonly lastLabel: TranslationKey;   // 'tutorial.slides.startGame' or 'tutorial.slides.finish'
  readonly onDone: () => void;           // after the last slide
  readonly onClose: () => void;          // × or Esc: leave the slides (screen decides what happens)
}
```

- `<Dialog title={t(slide.title)} size="md" testId="tutorial-slides" onClose={onClose}>`.
- Body: the slide text (`<p>`), then `<SlideVisual>` when present, then `<Quiz>` when present.
- Footer row: Back (`tutorial-slide-back`, hidden on the first slide), progress text
  `tutorial.slides.progress` with `n` and `total` (`aria-live="polite"`), Next (`tutorial-slide-next`)
  or, on the last slide, the `lastLabel` button (`tutorial-slide-done`). A "Skip the explanation" text
  button (`tutorial-slide-skip`) calls `onDone` at once.
- Local state: the slide index. Changing the slide resets the quiz state (key the `Quiz` by slide id).
- Keyboard: ArrowRight / ArrowLeft move like Next / Back (ignored while focus is in a form field);
  Esc is handled by `Dialog`.
- Phone: the dialog body scrolls when the text and pictures are taller than the screen; the footer
  stays visible (`position: sticky; bottom: 0` inside the body, or a flex column).

## 3. `SlideVisual` and `Quiz`

`SlideVisual({ visual })` — one `switch (visual.kind)` with `assertNever` in `default`:

| Kind | Rendering |
|---|---|
| `cards` | a wrapping row of `<Card id size="trick" label={cardName(card, t)} />`; cards in `dim` get `state="disabled"` (never `disabled` prop: these are pictures, not buttons) |
| `trick` | three `Card`s side by side, the winner with `state="highlight"` and a caption under it (`tutorial.visual.wins`: "wins" / "sticht") |
| `points` | a two-column table: `t('rank.A')` … `t('rank.7')` and `cardPoints` of a card of that rank (engine), last row "Total" / "Summe" 120 (`tutorial.visual.total`) |
| `values` | table rows: the four suits (`t('suit.D')`, …) with `SUIT_BASE`, Grand with `GRAND_BASE`, then Null, Null Hand, Null Ouvert, Null Ouvert Hand with `declarationLabel(decl, t)` and `nullValue(decl)` |
| `bids` | `BID_VALUES.slice(0, 12).join(' · ')` in a monospace line |
| `roles` | four labelled boxes around a felt-coloured square: `t('role.dealer')` bottom, `t('role.forehand')` left, `t('role.middlehand')` top, `t('role.hindhand')` right, with arrows "→" for the clockwise order (pure CSS, no images) |

New keys (add to `enTutorial.ts` / `deTutorial.ts`): `tutorial.visual.wins` (wins / sticht),
`tutorial.visual.total` (Total / Summe), `tutorial.visual.points` (Points / Augen),
`tutorial.visual.value` (Value / Wert).

All numbers come from the engine exports (`cardPoints`, `SUIT_BASE`, `GRAND_BASE`, `nullValue`,
`BID_VALUES`), never typed into the component, so the tutorial can never disagree with the rules.

`Quiz({ question })`:
- Title `tutorial.quiz.title`, the prompt, one `<button>` per option (`tutorial-quiz-option-<i>`).
- After a click: the chosen button gets a class `correct` or `wrong` (colours `--analysis-good` /
  `--analysis-bad` exist in the tokens; reuse them), and a feedback line (`role="status"`):
  `tutorial.quiz.correct` + explain, or `tutorial.quiz.wrong` + a "Try again" button that resets.
- The quiz never blocks Next.

## 4. `TutorialScreen` (slides phase)

Props `{ lesson: LessonId; basics: boolean }`.

```
slides = basics && lesson !== 'basics' ? [...LESSONS.basics.intro, ...LESSONS[lesson].intro] : LESSONS[lesson].intro
```

- Phase state: `'slides' | 'game' | 'end'` (`'game'` is added in step 08; in this step a game
  lesson goes from slides to a placeholder `<p>` "game follows").
- Slide lessons (`scenario === null`): `lastLabel = 'tutorial.slides.finish'`; `onDone` → the lesson
  end dialog of step 08 (in this step: navigate to `#/tutorial`). Also set `settings.tutorialSeen = true`
  when a slide lesson is finished.
- `onClose` (× / Esc) → navigate to `#/tutorial`.
- The screen background is the normal app background; the dialog sits on top.
- Re-key the screen by `lesson + basics` in `App.tsx` so a new lesson starts fresh.

## 5. Tests (write first)

`SlideDeck.test.tsx` (jsdom pragma, no jest-dom; see `docs/dev/testing.md`):
- shows the first slide's title and "1 of N"; Next → second slide; Back hidden on the first slide.
- the last slide shows the `lastLabel` button; clicking it calls `onDone` once.
- Skip calls `onDone`; × calls `onClose`.
- ArrowRight moves forward.
- a slide with `visual: cards` renders one image per card with the card name as label.

`Quiz.test.tsx`: correct option → "Correct!" and the explanation; wrong option → "Not quite." and
"Try again" resets the feedback.

`TutorialScreen` (a small test in this step): `lesson="basics"` shows the `welcome` slide;
`lesson="suit" basics` starts with the `welcome` slide and the total equals
`basics.intro.length + suit.intro.length`.

Run: `npx vitest run src/ui/tutorial`, then `npm run check`. Look at it: `npm run dev`,
`#/tutorial/basics` at 360×640 and desktop size.

## 6. Docs

- `docs/ui.md`: new section "§12 Tutorial" (start it here: routes, picker, slides; step 08 adds the
  guided game).
- `src/ui/AGENTS.md` file map: `SlideDeck`, `SlideVisual`, `Quiz`, `TutorialScreen`.
- `docs/dev/e2e.md` §6: `tutorial-slides`, `tutorial-slide-back`, `tutorial-slide-next`,
  `tutorial-slide-done`, `tutorial-slide-skip`, `tutorial-quiz-option-<i>`.
