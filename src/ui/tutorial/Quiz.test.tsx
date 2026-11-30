// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Quiz } from './Quiz';
import type { QuizQuestion } from './lessonTypes';

afterEach(() => {
  cleanup();
});

const QUESTION: QuizQuestion = {
  prompt: 'tutorial.basics.points.quiz',
  options: ['tutorial.basics.points.a1', 'tutorial.basics.points.a2', 'tutorial.basics.points.a3'],
  correct: 1,
  explain: 'tutorial.basics.points.explain',
};

describe('Quiz', () => {
  it('shows the prompt and one button per option', () => {
    render(<Quiz question={QUESTION} />);
    expect(screen.getByText('A trick holds ♥A, ♥10 and ♥K. How many points is it worth?')).toBeTruthy();
    expect(screen.getByTestId('tutorial-quiz-option-0').textContent).toBe('21');
    expect(screen.getByTestId('tutorial-quiz-option-2').textContent).toBe('14');
  });

  it('confirms a correct answer and gives the explanation', () => {
    render(<Quiz question={QUESTION} />);
    fireEvent.click(screen.getByTestId('tutorial-quiz-option-1'));
    const feedback = screen.getByRole('status');
    expect(feedback.textContent).toContain('Correct!');
    expect(feedback.textContent).toContain('11 + 10 + 4 = 25.');
  });

  it('says "Not quite." for a wrong answer, and Try again resets the feedback', () => {
    render(<Quiz question={QUESTION} />);
    fireEvent.click(screen.getByTestId('tutorial-quiz-option-0'));
    expect(screen.getByRole('status').textContent).toContain('Not quite.');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.queryByRole('status')?.textContent ?? '').not.toContain('Not quite.');
  });
});
