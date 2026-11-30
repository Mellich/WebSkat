// The tutorial lessons: ids, the picker's tiles, their order and their text keys (docs/plans/tutorial).

import type { TranslationKey } from '../i18n/en';

export const LESSON_IDS = ['basics', 'suit', 'grand', 'null', 'defense', 'scoring'] as const;
export type LessonId = (typeof LESSON_IDS)[number];

/** The tiles of the picker. `scoring` is offered in the picker's footer instead. */
export const PICKER_LESSONS: readonly LessonId[] = ['basics', 'suit', 'grand', 'null', 'defense'];

export function isLessonId(value: string): value is LessonId {
  return (LESSON_IDS as readonly string[]).includes(value);
}

const NEXT: Readonly<Record<LessonId, LessonId | null>> = {
  basics: 'suit',
  suit: 'grand',
  grand: 'null',
  null: 'defense',
  defense: null,
  scoring: null,
};

/** The lesson after `id` in the picker's order, or null at the end. */
export function nextLesson(id: LessonId): LessonId | null {
  return NEXT[id];
}

/** Title and one-line text of each lesson (typed, so a missing key is a compile error). */
export const LESSON_KEYS: Readonly<Record<LessonId, { readonly title: TranslationKey; readonly short: TranslationKey }>> = {
  basics: { title: 'tutorial.lesson.basics.title', short: 'tutorial.lesson.basics.short' },
  suit: { title: 'tutorial.lesson.suit.title', short: 'tutorial.lesson.suit.short' },
  grand: { title: 'tutorial.lesson.grand.title', short: 'tutorial.lesson.grand.short' },
  null: { title: 'tutorial.lesson.null.title', short: 'tutorial.lesson.null.short' },
  defense: { title: 'tutorial.lesson.defense.title', short: 'tutorial.lesson.defense.short' },
  scoring: { title: 'tutorial.lesson.scoring.title', short: 'tutorial.lesson.scoring.short' },
};
