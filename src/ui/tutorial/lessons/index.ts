// All lessons by id (docs/plans/tutorial/06 §1).

import type { LessonId } from '../lessonIds';
import type { Lesson } from '../lessonTypes';
import { BASICS } from './basics';
import { DEFENSE } from './defense';
import { GRAND } from './grand';
import { NULL_LESSON } from './null';
import { SCORING } from './scoring';
import { SUIT } from './suit';

export const LESSONS: Readonly<Record<LessonId, Lesson>> = {
  basics: BASICS,
  suit: SUIT,
  grand: GRAND,
  null: NULL_LESSON,
  defense: DEFENSE,
  scoring: SCORING,
};
