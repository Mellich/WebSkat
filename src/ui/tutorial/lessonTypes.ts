// Lesson data of the tutorial: slides with quiz questions and coach steps (docs/plans/tutorial/06 §2).

import type { CardId } from '../../engine';
import type { GameView, PlayerId, ScenarioId, TableView } from '../../table';
import type { Translator } from '../i18n';
import type { TranslationKey } from '../i18n/en';
import type { LessonId } from './lessonIds';

export type SlideVisual =
  | { readonly kind: 'cards'; readonly cards: readonly CardId[]; readonly dim?: readonly CardId[] }
  | { readonly kind: 'trick'; readonly cards: readonly [CardId, CardId, CardId]; readonly winner: 0 | 1 | 2 }
  | { readonly kind: 'points' }
  | { readonly kind: 'values' }
  | { readonly kind: 'bids' }
  | { readonly kind: 'roles' };

export interface QuizQuestion {
  readonly prompt: TranslationKey;
  readonly options: readonly TranslationKey[]; // 2 or 3
  readonly correct: number; // index into options
  readonly explain: TranslationKey;
}

export interface Slide {
  readonly id: string;
  readonly title: TranslationKey;
  readonly body: TranslationKey;
  readonly visual?: SlideVisual;
  readonly quiz?: QuizQuestion;
}

/** What the coach reads: the table view of the human, the game part and the human's id. */
export interface CoachContext {
  readonly view: TableView;
  readonly game: GameView;
  readonly me: PlayerId;
}

export type Params = Readonly<Record<string, string>>;

export interface CoachStep {
  readonly id: string;
  readonly mode: 'dialog' | 'tip'; // dialog: shown once, with "Got it"; tip: one line, repeats
  readonly when: (ctx: CoachContext) => boolean;
  readonly title?: TranslationKey; // dialogs only
  readonly body: TranslationKey;
  readonly params?: (ctx: CoachContext, t: Translator) => Params;
}

export interface Lesson {
  readonly id: LessonId;
  readonly scenario: ScenarioId | null; // null: slides only (basics, scoring)
  readonly intro: readonly Slide[];
  readonly coach: readonly CoachStep[]; // empty for slide lessons
}
