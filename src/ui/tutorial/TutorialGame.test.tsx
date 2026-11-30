// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SCENARIOS } from '../../table';
import { useSession } from '../store/session';
import { TutorialGame } from './TutorialGame';
import { startTutorialTable, type TutorialRun } from './tutorialTable';

afterEach(() => {
  cleanup();
  useSession.getState().detach();
});

function started(): TutorialRun {
  const run = startTutorialTable('suit', 'Anna', 'Tutorial');
  if (!run.ok) throw new Error(run.error.message);
  return run.value;
}

describe('TutorialGame', () => {
  it('shows the lesson bar, the first coach dialog and the game of the human', () => {
    const run = started();
    render(<TutorialGame run={run} lesson="suit" scenario="suit" mode="lesson" onFinished={() => undefined} onRestart={() => undefined} />);
    expect(screen.getByTestId('tutorial-bar').textContent).toContain('Suit game');
    expect(screen.getByTestId('coach-dialog').textContent).toContain('Bidding');
    expect(screen.getByTestId('tutorial-tip')).toBeTruthy();
  });

  it('hides the coach dialogs with the coach switch, and the tips stay', () => {
    const run = started();
    render(<TutorialGame run={run} lesson="suit" scenario="suit" mode="lesson" onFinished={() => undefined} onRestart={() => undefined} />);
    fireEvent.click(screen.getByTestId('coach-ok'));
    fireEvent.click(screen.getByTestId('tutorial-coach-toggle'));
    expect(screen.queryByTestId('coach-dialog')).toBeNull();
    expect(screen.getByTestId('tutorial-coach-toggle').textContent).toBe('Show the coach');
    expect(screen.getByTestId('tutorial-tip')).toBeTruthy();
  });

  it('starts free play with the free title, without the coach switch', () => {
    const run = started();
    render(<TutorialGame run={run} lesson="suit" scenario="suit" mode="free" onFinished={() => undefined} onRestart={() => undefined} />);
    expect(screen.getByTestId('tutorial-bar').textContent).toContain('Free play');
    expect(screen.queryByTestId('tutorial-coach-toggle')).toBeNull();
    expect(screen.queryByTestId('coach-dialog')).toBeNull();
    expect(SCENARIOS.suit.humanRole).toBe('middlehand');
  });
});
