// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SCENARIOS, suggestAction, TUTORIAL_HUMAN_ID, viewFor, type TableState } from '../../table';
import { startTutorialTable } from './tutorialTable';
import { useSession } from '../store/session';
import type { CoachContext, CoachStep } from './lessonTypes';
import type { HintState } from './hintContext';
import { TipBar } from './TipBar';

afterEach(() => {
  cleanup();
  useSession.getState().detach();
});

function ctxOf(state: TableState): CoachContext {
  const view = viewFor(state, TUTORIAL_HUMAN_ID);
  if (view.game === null) throw new Error('no game');
  return { view, game: view.game, me: TUTORIAL_HUMAN_ID };
}

const TIP: CoachStep = { id: 'bidTip', mode: 'tip', when: () => true, body: 'tutorial.suit.bidTip.body' };

describe('TipBar', () => {
  it('shows the tip and asks the table for the hint', () => {
    const run = startTutorialTable('suit', 'Anna', 'Tutorial');
    if (!run.ok) throw new Error(run.error.message);
    const ctx = ctxOf(run.value.host.getState());
    const onHint = vi.fn();
    render(<TipBar tip={TIP} ctx={ctx} host={run.value.host} script={SCENARIOS.suit.script} hint={null} onHint={onHint} />);
    expect(screen.getByTestId('tutorial-tip').textContent).toContain('Bid as long as the value is at most 30');
    fireEvent.click(screen.getByTestId('tutorial-hint'));
    expect(onHint).toHaveBeenCalledWith({ seq: ctx.view.seq, text: 'Hint: bid 18.', cards: [] });
  });

  it('highlights the suggested card when the hint is a card to play', () => {
    const run = startTutorialTable('suit', 'Anna', 'Tutorial');
    if (!run.ok) throw new Error(run.error.message);
    // play the human's game until the human has to play a card
    let state = run.value.host.getState();
    for (let i = 0; i < 200; i++) {
      const action = suggestAction(state, TUTORIAL_HUMAN_ID, SCENARIOS.suit.script);
      if (action === null || action.type === 'play') break;
      useSession.getState().connection?.send({ type: 'game', action });
      state = run.value.host.getState();
    }
    const ctx = ctxOf(state);
    expect(ctx.game.phase).toBe('playing');
    const onHint = vi.fn<(hint: HintState) => void>();
    render(<TipBar tip={null} ctx={ctx} host={run.value.host} script={SCENARIOS.suit.script} hint={null} onHint={onHint} />);
    fireEvent.click(screen.getByTestId('tutorial-hint'));
    const hint = onHint.mock.calls[0]?.[0];
    expect(hint?.cards).toHaveLength(1);
    expect(hint?.text.startsWith('Hint: play ')).toBe(true);
  });

  it('disables the hint button when it is not the human turn', () => {
    const run = startTutorialTable('suit', 'Anna', 'Tutorial');
    if (!run.ok) throw new Error(run.error.message);
    const ctx = ctxOf(run.value.host.getState());
    const notMine: CoachContext = { ...ctx, game: { ...ctx.game, turnId: 'someone-else' } };
    render(<TipBar tip={null} ctx={notMine} host={run.value.host} script={null} hint={null} onHint={() => undefined} />);
    expect(screen.getByTestId<HTMLButtonElement>('tutorial-hint').disabled).toBe(true);
  });
});
