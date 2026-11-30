// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SCENARIOS, viewFor } from '../../table';
import { useSession } from '../store/session';
import { CoachLayer } from './CoachLayer';
import { LESSONS } from './lessons';
import { startTutorialTable } from './tutorialTable';

afterEach(() => {
  cleanup();
  useSession.getState().detach();
});

function setup() {
  const run = startTutorialTable('suit', 'Anna', 'Tutorial');
  if (!run.ok) throw new Error(run.error.message);
  const view = viewFor(run.value.host.getState(), run.value.host.getState().hostId);
  return { run: run.value, view };
}

describe('CoachLayer', () => {
  it('opens the coach dialog of the first moment, and "Got it" closes it and shows the tip', () => {
    const { run, view } = setup();
    render(
      <CoachLayer lesson={LESSONS.suit} view={view} coach host={run.host} script={SCENARIOS.suit.script} hint={null} onHint={() => undefined} />,
    );
    expect(screen.getByTestId('coach-dialog').textContent).toContain('Bidding');
    fireEvent.click(screen.getByTestId('coach-ok'));
    expect(screen.queryByTestId('coach-dialog')).toBeNull();
    expect(screen.getByTestId('tutorial-tip').textContent).toContain('Bid as long as the value is at most 30');
  });

  it('shows no dialog when the coach is off, but keeps the tip', () => {
    const { run, view } = setup();
    render(
      <CoachLayer lesson={LESSONS.suit} view={view} coach={false} host={run.host} script={SCENARIOS.suit.script} hint={null} onHint={() => undefined} />,
    );
    expect(screen.queryByTestId('coach-dialog')).toBeNull();
    expect(screen.getByTestId('tutorial-tip')).toBeTruthy();
  });
});
