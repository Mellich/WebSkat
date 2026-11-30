// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { SCENARIOS, suggestAction, TUTORIAL_HUMAN_ID } from '../../table';
import { useSession } from '../store/session';
import { startTutorialTable } from './tutorialTable';

function started() {
  const run = startTutorialTable('suit', 'Anna', 'Tutorial');
  if (!run.ok) throw new Error(run.error.message);
  return run.value;
}

describe('startTutorialTable', () => {
  it('attaches the table with the scenario hand of the human', () => {
    started();
    const view = useSession.getState().view;
    expect(view?.game?.myHand).toEqual(SCENARIOS.suit.deal.hands.middlehand);
    expect(view?.game?.roles.middlehand).toBe(view?.you.id);
    useSession.getState().detach();
  });

  it('stores nothing in localStorage for the game records', () => {
    window.localStorage.clear();
    started();
    const keys = Object.keys(window.localStorage);
    expect(keys.filter((k) => k.startsWith('webskat.records'))).toEqual([]);
    useSession.getState().detach();
  });

  it('plays the lesson with the hints, then deals a random game after enableRandomDeals', () => {
    const run = started();
    const script = SCENARIOS.suit.script;
    for (let i = 0; i < 200; i++) {
      const state = run.host.getState();
      if (state.game?.engine.phase === 'finished') break;
      const action = suggestAction(state, TUTORIAL_HUMAN_ID, script);
      if (action === null) break;
      useSession.getState().connection?.send({ type: 'game', action });
    }
    expect(run.host.getState().game?.engine.phase).toBe('finished');

    run.enableRandomDeals();
    useSession.getState().connection?.send({ type: 'ready' });
    const next = useSession.getState().view?.game;
    expect(next?.number).toBe(2);
    expect(next?.myHand).not.toEqual(SCENARIOS.suit.deal.hands.middlehand);
    useSession.getState().detach();
  });
});
