import { describe, expect, it } from 'vitest';
import { mulberry32, type GameAction } from '../../engine';
import {
  applyCommand,
  runBots,
  SCENARIOS,
  setupFor,
  suggestAction,
  TUTORIAL_BOT_SEED,
  TUTORIAL_HUMAN_ID,
  tutorialTable,
  viewFor,
} from '../../table';
import type { Ctx, ScenarioId, TableState } from '../../table';
import { nextCoachStep } from './coach';
import type { CoachContext } from './lessonTypes';
import { LESSONS } from './lessons';

const CTX: Ctx = { now: 0, seed: 0 };

function ctxOf(state: TableState): CoachContext {
  const view = viewFor(state, TUTORIAL_HUMAN_ID);
  if (view.game === null) throw new Error('no game');
  return { view, game: view.game, me: TUTORIAL_HUMAN_ID };
}

function start(id: ScenarioId): TableState {
  const started = tutorialTable(setupFor(id, { key: 'coach', tableName: 'C', humanName: 'You', now: 0 }));
  if (!started.ok) throw new Error(started.error.message);
  return started.value;
}

function act(state: TableState, action: GameAction): TableState {
  const sent = applyCommand(state, TUTORIAL_HUMAN_ID, { type: 'game', action }, CTX);
  if (!sent.ok) throw new Error(sent.error.code);
  return runBots(sent.value.state, () => CTX, mulberry32(TUTORIAL_BOT_SEED));
}

describe('nextCoachStep', () => {
  it('shows the first unseen dialog whose moment is now, and the lesson tip', () => {
    const pick = nextCoachStep(LESSONS.suit, ctxOf(start('suit')), new Set());
    expect(pick.dialog?.id).toBe('bidStart');
    expect(pick.tip?.id).toBe('bidTip');
  });

  it('skips a seen dialog but keeps the tips', () => {
    const pick = nextCoachStep(LESSONS.suit, ctxOf(start('suit')), new Set(['bidStart']));
    expect(pick.dialog).toBeNull();
    expect(pick.tip?.id).toBe('bidTip');
  });

  it('puts the lesson tips before the common tips', () => {
    const pick = nextCoachStep(LESSONS.null, ctxOf(start('null')), new Set(['hold']));
    expect(pick.tip?.id).toBe('holdTip');
  });

  it('falls back to the common tip of the phase when the lesson has no tip for it', () => {
    // the human is the declarer in the Skat decision: the suit lesson has a dialog for it, then only
    // the common tip "pick up the Skat or play Hand" remains
    const declarer = ctxOf(act(start('suit'), { type: 'bid', value: 18 }));
    expect(nextCoachStep(LESSONS.suit, declarer, new Set()).dialog?.id).toBe('won');
    const afterWon = nextCoachStep(LESSONS.suit, declarer, new Set(['won']));
    expect(afterWon.dialog).toBeNull();
    expect(afterWon.tip?.id).toBe('skat');
  });

  it('shows the finished tip for a finished game in a lesson without result steps', () => {
    const finished = playToEnd('suit');
    const pick = nextCoachStep(LESSONS.scoring, ctxOf(finished), new Set());
    expect(pick.dialog).toBeNull();
    expect(pick.tip?.id).toBe('finished');
  });
});

/** Plays a scenario with the hints until the game is finished. */
function playToEnd(id: ScenarioId): TableState {
  let current = start(id);
  for (let i = 0; i < 200 && current.game?.engine.phase !== 'finished'; i++) {
    const action = suggestAction(current, TUTORIAL_HUMAN_ID, SCENARIOS[id].script);
    if (action === null) break;
    current = act(current, action);
  }
  return current;
}
