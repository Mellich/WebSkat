// Which coach step to show for a view (docs/plans/tutorial/06 §4). Pure.

import { COMMON_TIPS } from './lessons/common';
import type { CoachContext, CoachStep, Lesson } from './lessonTypes';

export interface CoachPick {
  readonly dialog: CoachStep | null; // first unseen dialog of the lesson whose moment is now
  readonly tip: CoachStep | null; // first matching tip: the lesson's own, then the common ones
}

/**
 * Steps are checked in array order. A dialog that was seen is skipped; a dialog whose moment has
 * passed is skipped too (no queue, no catch-up). Tips repeat, so `seen` does not apply to them.
 */
export function nextCoachStep(lesson: Lesson, ctx: CoachContext, seen: ReadonlySet<string>): CoachPick {
  const dialog = lesson.coach.find((s) => s.mode === 'dialog' && !seen.has(s.id) && s.when(ctx)) ?? null;
  const tip = [...lesson.coach, ...COMMON_TIPS].find((s) => s.mode === 'tip' && s.when(ctx)) ?? null;
  return { dialog, tip };
}
