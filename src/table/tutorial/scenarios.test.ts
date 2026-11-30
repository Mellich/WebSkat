import { describe, expect, it } from 'vitest';
import { mulberry32, validateDeal } from '../../engine';
import { runBots } from '../bot';
import { applyCommand } from '../table';
import type { Ctx, TableState } from '../types';
import { viewFor } from '../view';
import type { ViewBidEvent } from '../viewTypes';
import { suggestAction } from './hint';
import { SCENARIOS, setupFor, type ScenarioId } from './scenarios';
import { TUTORIAL_BOT_SEED, TUTORIAL_HUMAN_ID, tutorialTable } from './setup';

const CTX: Ctx = { now: 0, seed: 0 };
const STEP_LIMIT = 200;

interface PlayedThrough {
  readonly state: TableState;
  readonly history: readonly ViewBidEvent[];
  readonly steps: number;
  readonly rejected: string | null;
}

/** Plays a scenario to the end; the human always follows the hint, bots move as the host lets them. */
function playThrough(id: ScenarioId): PlayedThrough {
  const started = tutorialTable(setupFor(id, { key: `scenario-${id}`, tableName: id, humanName: 'You', now: 0 }));
  if (!started.ok) throw new Error(started.error.message);
  let state = started.value;
  const script = SCENARIOS[id].script;
  let steps = 0;
  for (; steps < STEP_LIMIT; steps++) {
    if (state.game?.engine.phase === 'finished') break;
    const action = suggestAction(state, TUTORIAL_HUMAN_ID, script);
    if (action === null) break;
    const sent = applyCommand(state, TUTORIAL_HUMAN_ID, { type: 'game', action }, CTX);
    if (!sent.ok) {
      return { state, history: [], steps, rejected: `${action.type}: ${sent.error.code}` };
    }
    state = runBots(sent.value.state, () => CTX, mulberry32(TUTORIAL_BOT_SEED));
  }
  const view = viewFor(state, TUTORIAL_HUMAN_ID);
  return { state, history: view.game?.bidding.history ?? [], steps, rejected: null };
}

describe('tutorial scenarios', () => {
  it.each(Object.keys(SCENARIOS) as ScenarioId[])('%s: the deal is valid and the human holds the planned cards', (id) => {
    const scenario = SCENARIOS[id];
    expect(validateDeal(scenario.deal).ok).toBe(true);
    const started = tutorialTable(setupFor(id, { key: 'k', tableName: id, humanName: 'You', now: 0 }));
    expect(started.ok).toBe(true);
    if (!started.ok) return;
    const view = viewFor(started.value, TUTORIAL_HUMAN_ID);
    expect(view.game?.myHand).toEqual(scenario.deal.hands[scenario.humanRole]);
  });

  it.each(Object.keys(SCENARIOS) as ScenarioId[])('%s: following the hints finishes within the step limit', (id) => {
    const played = playThrough(id);
    expect(played.rejected).toBeNull();
    expect(played.state.game?.engine.phase).toBe('finished');
    expect(played.steps).toBeLessThan(STEP_LIMIT);
  });

  it('suit: the human bids 18 and wins Hearts with the planned values', () => {
    const played = playThrough('suit');
    const first = played.history.find((e) => e.playerId === TUTORIAL_HUMAN_ID);
    expect(first).toEqual(expect.objectContaining({ type: 'bid', value: 18 }));
    const result = finishedResult(played.state);
    expect(result.kind).toBe('played');
    if (result.kind !== 'played') return;
    expect(result.declarerId).toBe(TUTORIAL_HUMAN_ID);
    expect(result.bid).toBe(18);
    expect(result.declaration).toEqual(expect.objectContaining({ kind: 'suit', trump: 'H' }));
    expect(result.won).toBe(true);
    expect(result.declarerPoints).toBeGreaterThanOrEqual(61);
  });

  it('grand: two bot passes, the human claims, wins Schwarz with value 144', () => {
    const played = playThrough('grand');
    expect(played.history.filter((e) => e.type === 'pass').length).toBeGreaterThanOrEqual(2);
    expect(played.history.some((e) => e.playerId === TUTORIAL_HUMAN_ID && e.type === 'claim')).toBe(true);
    const result = finishedResult(played.state);
    expect(result.kind).toBe('played');
    if (result.kind !== 'played') return;
    expect(result.declarerId).toBe(TUTORIAL_HUMAN_ID);
    expect(result.declaration).toEqual(expect.objectContaining({ kind: 'grand' }));
    expect(result.won).toBe(true);
    expect(result.schwarz).toBe(true);
    expect(result.gameValue).toBe(144);
  });

  it('null: the human holds at least once, plays a Null at 22 and wins it', () => {
    const played = playThrough('null');
    expect(played.history.some((e) => e.playerId === TUTORIAL_HUMAN_ID && e.type === 'hold')).toBe(true);
    const result = finishedResult(played.state);
    expect(result.kind).toBe('played');
    if (result.kind !== 'played') return;
    expect(result.declarerId).toBe(TUTORIAL_HUMAN_ID);
    expect(result.bid).toBeLessThanOrEqual(23);
    expect(result.declaration).toEqual(expect.objectContaining({ kind: 'null' }));
    expect(result.won).toBe(true);
    expect(result.declarerTricks).toBe(0);
  });

  it('defense: the forehand bot declares, the human defends with Kontra on, and the defenders win', () => {
    const played = playThrough('defense');
    const state = played.state;
    expect(state.rules.kontra).toBe(true);
    const result = finishedResult(state);
    expect(result.kind).toBe('played');
    if (result.kind !== 'played') return;
    expect(result.declarerId).toBe(state.game?.roles.forehand);
    expect(result.declaration).toEqual(expect.objectContaining({ kind: 'suit', trump: 'D' }));
    expect(result.won).toBe(false);
  });

  it('defense: the human is the middlehand defender', () => {
    const state = playThrough('defense').state;
    expect(state.game?.roles.middlehand).toBe(TUTORIAL_HUMAN_ID);
  });
});

function finishedResult(state: TableState) {
  return viewFor(state, TUTORIAL_HUMAN_ID).game?.result ?? { kind: 'passed-in' as const };
}
