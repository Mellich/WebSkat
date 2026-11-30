import { describe, expect, it } from 'vitest';
import { mulberry32, type GameAction } from '../../engine';
import { applyCommand, runBots, setupFor, TUTORIAL_BOT_SEED, TUTORIAL_HUMAN_ID, tutorialTable, viewFor } from '../../table';
import type { Ctx, TableState } from '../../table';
import type { CoachContext } from './lessonTypes';
import {
  amDeclarer,
  canClaim,
  canHold,
  cardsInTrick,
  iWon,
  lastPasserId,
  mustFollow,
  myBidEvents,
  myTurn,
  partnerId,
  phaseIs,
  playedResult,
  tricksDone,
} from './triggers';

const CTX: Ctx = { now: 0, seed: 0 };

function ctxOf(state: TableState): CoachContext {
  const view = viewFor(state, TUTORIAL_HUMAN_ID);
  if (view.game === null) throw new Error('no game');
  return { view, game: view.game, me: TUTORIAL_HUMAN_ID };
}

function start(id: 'suit' | 'grand' | 'null' | 'defense'): TableState {
  const started = tutorialTable(setupFor(id, { key: 'trig', tableName: 'T', humanName: 'You', now: 0 }));
  if (!started.ok) throw new Error(started.error.message);
  return started.value;
}

/** The human acts, then the bots answer, as the lesson does. */
function act(state: TableState, action: GameAction): TableState {
  const sent = applyCommand(state, TUTORIAL_HUMAN_ID, { type: 'game', action }, CTX);
  if (!sent.ok) throw new Error(sent.error.code);
  return runBots(sent.value.state, () => CTX, mulberry32(TUTORIAL_BOT_SEED));
}

describe('coach triggers', () => {
  it('reads the phase and the turn', () => {
    const ctx = ctxOf(start('suit'));
    expect(phaseIs(ctx, 'bidding')).toBe(true);
    expect(phaseIs(ctx, 'playing', 'finished')).toBe(false);
    expect(myTurn(ctx)).toBe(true);
    expect(amDeclarer(ctx)).toBe(false);
  });

  it('counts the own bids', () => {
    const state = start('suit');
    expect(myBidEvents(ctxOf(state))).toBe(0);
    expect(myBidEvents(ctxOf(act(state, { type: 'bid', value: 18 })))).toBe(1);
  });

  it('offers a hold when the bots bid to the human as listener (null lesson)', () => {
    // the scenario null: the middlehand passes, the hindhand bids 18 to the forehand human
    const ctx = ctxOf(start('null'));
    expect(canHold(ctx)).toBe(true);
    expect(canClaim(ctx)).toBe(false);
  });

  it('offers a claim when both bots passed (grand lesson)', () => {
    const ctx = ctxOf(start('grand'));
    expect(canClaim(ctx)).toBe(true);
  });

  it('reports the declarer after the bidding (suit lesson)', () => {
    // the scenario suit: the human bids 18, both bots pass
    const ctx = ctxOf(act(start('suit'), { type: 'bid', value: 18 }));
    expect(phaseIs(ctx, 'skat-decision')).toBe(true);
    expect(amDeclarer(ctx)).toBe(true);
    expect(tricksDone(ctx)).toBe(0);
    expect(cardsInTrick(ctx)).toBe(0);
  });

  it('reports the other defender as partner when the human defends', () => {
    // the scenario defense: the human passes, the forehand bot plays for 18
    const ctx = ctxOf(act(start('defense'), { type: 'pass' }));
    expect(amDeclarer(ctx)).toBe(false);
    expect(ctx.game.declarerId).toBe(ctx.game.roles.forehand);
    expect(partnerId(ctx)).toBe(ctx.game.roles.hindhand);
  });

  it('has no partner for the declarer', () => {
    expect(partnerId(ctxOf(act(start('suit'), { type: 'bid', value: 18 })))).toBeNull();
  });

  it('has no result and no won flag while the game runs', () => {
    const ctx = ctxOf(start('grand'));
    expect(playedResult(ctx)).toBeNull();
    expect(iWon(ctx)).toBe(false);
    expect(mustFollow(ctx)).toBe(false);
  });

  it('finds the last passer: the hindhand bot passes after the human', () => {
    const ctx = ctxOf(act(start('defense'), { type: 'pass' }));
    expect(lastPasserId(ctx)).toBe(ctx.game.roles.hindhand);
  });
});
