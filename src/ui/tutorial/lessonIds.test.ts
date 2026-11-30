import { describe, expect, it } from 'vitest';
import { isLessonId, LESSON_IDS, nextLesson, PICKER_LESSONS } from './lessonIds';

describe('lesson ids', () => {
  it('lists the six lessons, the scoring set last', () => {
    expect(LESSON_IDS).toEqual(['basics', 'suit', 'grand', 'null', 'defense', 'scoring']);
  });

  it('shows five tiles in the picker, without scoring', () => {
    expect(PICKER_LESSONS).toEqual(['basics', 'suit', 'grand', 'null', 'defense']);
  });

  it('follows the order basics, suit, grand, null, defense', () => {
    expect(nextLesson('basics')).toBe('suit');
    expect(nextLesson('suit')).toBe('grand');
    expect(nextLesson('grand')).toBe('null');
    expect(nextLesson('null')).toBe('defense');
    expect(nextLesson('defense')).toBeNull();
    expect(nextLesson('scoring')).toBeNull();
  });

  it('accepts only known ids', () => {
    expect(isLessonId('suit')).toBe(true);
    expect(isLessonId('x')).toBe(false);
    expect(isLessonId('Suit')).toBe(false);
  });
});
