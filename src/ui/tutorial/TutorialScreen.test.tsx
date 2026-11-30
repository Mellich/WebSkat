// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useSettings } from '../store/settings';
import { LESSONS } from './lessons';
import { TutorialScreen } from './TutorialScreen';

afterEach(() => {
  cleanup();
  window.location.hash = '';
});

describe('TutorialScreen (slides phase)', () => {
  it('opens the basics lesson with its welcome slide', () => {
    render(<TutorialScreen lesson="basics" basics={false} />);
    expect(screen.getByRole('heading', { name: 'Welcome to Skat' })).toBeTruthy();
    expect(screen.getByText(`1 of ${String(LESSONS.basics.intro.length)}`)).toBeTruthy();
  });

  it('puts the basics slides in front of a game lesson when asked', () => {
    render(<TutorialScreen lesson="suit" basics />);
    expect(screen.getByRole('heading', { name: 'Welcome to Skat' })).toBeTruthy();
    expect(screen.getByText(`1 of ${String(LESSONS.basics.intro.length + LESSONS.suit.intro.length)}`)).toBeTruthy();
  });

  it('starts a game lesson with its own first slide when the basics are off', () => {
    render(<TutorialScreen lesson="suit" basics={false} />);
    expect(screen.getByRole('heading', { name: 'One suit is trump' })).toBeTruthy();
  });
});

describe('TutorialScreen (game phase)', () => {
  it('starts the game of a game lesson when its slides are skipped', () => {
    render(<TutorialScreen lesson="suit" basics={false} />);
    fireEvent.click(screen.getByTestId('tutorial-slide-skip'));
    expect(screen.getByTestId('tutorial-bar').textContent).toContain('Suit game');
    expect(screen.getByTestId('coach-dialog')).toBeTruthy();
  });

  it('finishes a slide lesson to the lesson end dialog and marks the tutorial as seen', () => {
    useSettings.setState({ tutorialSeen: false });
    render(<TutorialScreen lesson="scoring" basics={false} />);
    fireEvent.click(screen.getByTestId('tutorial-slide-skip'));
    expect(screen.getByTestId('lesson-end')).toBeTruthy();
    expect(useSettings.getState().tutorialSeen).toBe(true);
    expect(screen.queryByTestId('lesson-end-scoring')).toBeNull();
  });
});
