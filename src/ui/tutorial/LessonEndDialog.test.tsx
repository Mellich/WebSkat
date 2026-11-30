// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LessonEndDialog } from './LessonEndDialog';
import type { LessonId } from './lessonIds';

afterEach(() => {
  cleanup();
  window.location.hash = '';
});

function renderEnd(lesson: LessonId, won: boolean | null = true) {
  const onRepeat = vi.fn();
  const onFree = vi.fn();
  render(<LessonEndDialog lesson={lesson} won={won} onRepeat={onRepeat} onFree={onFree} onClose={() => undefined} />);
  return { onRepeat, onFree };
}

describe('LessonEndDialog', () => {
  it('offers the next lesson, repeat, free play, scoring and all lessons for a game lesson', () => {
    renderEnd('suit');
    expect(screen.getByTestId('lesson-end-next')).toBeTruthy();
    expect(screen.getByTestId('lesson-end-repeat')).toBeTruthy();
    expect(screen.getByTestId('lesson-end-free')).toBeTruthy();
    expect(screen.getByTestId('lesson-end-scoring')).toBeTruthy();
    expect(screen.getByTestId('lesson-end-lessons')).toBeTruthy();
  });

  it('has no "Play freely" in the basics lesson, and no next lesson after defense', () => {
    renderEnd('basics');
    expect(screen.queryByTestId('lesson-end-free')).toBeNull();
    cleanup();
    renderEnd('defense');
    expect(screen.queryByTestId('lesson-end-next')).toBeNull();
  });

  it('has no "Scoring and extras" in the scoring lesson', () => {
    renderEnd('scoring', null);
    expect(screen.queryByTestId('lesson-end-scoring')).toBeNull();
  });

  it('says that the player won or lost the game', () => {
    renderEnd('null', true);
    expect(screen.getByText('Well played! You won this game.')).toBeTruthy();
    cleanup();
    renderEnd('null', false);
    expect(screen.getByText(/This time it did not work out/)).toBeTruthy();
  });

  it('repeats and plays freely through the callbacks, and goes to the next lesson by the hash', () => {
    const { onRepeat, onFree } = renderEnd('suit');
    fireEvent.click(screen.getByTestId('lesson-end-repeat'));
    fireEvent.click(screen.getByTestId('lesson-end-free'));
    expect(onRepeat).toHaveBeenCalledTimes(1);
    expect(onFree).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId('lesson-end-next'));
    expect(window.location.hash).toBe('#/tutorial/grand');
  });
});
