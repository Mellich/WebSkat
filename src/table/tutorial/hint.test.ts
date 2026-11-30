import { describe, expect, it } from 'vitest';
import {
  deal,
  gameFromDeal,
  mulberry32,
  ROLES,
  type CardId,
  type GameAction,
  type GameState,
  type Role,
} from '../../engine';
import { runBots } from '../bot';
import { applyCommand } from '../table';
import { DEFAULT_RULES } from '../rules';
import { roleOf } from '../rotation';
import type { Ctx, TableState } from '../types';
import { suggestAction } from './hint';
import { TUTORIAL_BOT_SEED, TUTORIAL_HUMAN_ID, tutorialTable } from './setup';
import type { TutorialScript } from './types';

const CTX: Ctx = { now: 0, seed: 0 };
const NO_SCRIPT: TutorialScript | null = null;

function start(role: Role, seed = 7): TableState {
  const result = tutorialTable({
    key: 'hint-test',
    tableName: 'Hint',
    humanName: 'You',
    deal: deal(seed),
    humanRole: role,
    rules: DEFAULT_RULES,
    now: 0,
  });
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}

/** Replaces the engine state of the running game (hand-built positions for hint tests). */
function withEngine(state: TableState, engine: GameState): TableState {
  if (state.game === null) throw new Error('no game');
  return { ...state, game: { ...state.game, engine } };
}

/** Sends the human's action and lets the bots answer, like the lesson does. */
function act(state: TableState, action: GameAction): TableState {
  const sent = applyCommand(state, TUTORIAL_HUMAN_ID, { type: 'game', action }, CTX);
  if (!sent.ok) throw new Error(`${action.type} rejected: ${sent.error.code}`);
  return runBots(sent.value.state, () => CTX, mulberry32(TUTORIAL_BOT_SEED));
}

/** A middlehand declarer (bid 18) after picking up the Skat, at the discard step. */
function discardingState(state: TableState): TableState {
  const engine = gameFromDeal(deal(7));
  const hand = [...engine.hands.middlehand, ...engine.skat];
  return withEngine(state, {
    ...engine,
    phase: 'discarding',
    declarer: 'middlehand',
    bid: 18,
    pickedUpSkat: true,
    hands: { ...engine.hands, middlehand: hand },
    turn: 'middlehand',
  });
}

/** The declarer at the declaration step, after the Skat was picked up. */
function declaringState(state: TableState): TableState {
  const engine = discardingState(state).game?.engine;
  if (engine === undefined) throw new Error('no engine');
  return withEngine(state, { ...engine, phase: 'declaring' });
}

describe('suggestAction', () => {
  it('returns null without a game, on a finished game, or when it is not the human turn', () => {
    const state = start('hindhand');
    expect(suggestAction({ ...state, game: null }, TUTORIAL_HUMAN_ID, NO_SCRIPT)).toBeNull();
    expect(suggestAction(state, 'nobody', NO_SCRIPT)).toBeNull();
    if (state.game === null) throw new Error('no game');
    const turn = state.game.engine.turn;
    if (turn !== null && roleOf(state.game, TUTORIAL_HUMAN_ID) !== turn) {
      expect(suggestAction(state, TUTORIAL_HUMAN_ID, NO_SCRIPT)).toBeNull();
    }
    const finished = withEngine(state, { ...state.game.engine, phase: 'finished', turn: null });
    expect(suggestAction(finished, TUTORIAL_HUMAN_ID, NO_SCRIPT)).toBeNull();
  });

  it('bids the scripted value while it is within maxBid', () => {
    const script: TutorialScript = { maxBid: 20, skat: null, discard: null, declaration: null };
    const state = start('middlehand');
    expect(suggestAction(state, TUTORIAL_HUMAN_ID, script)).toEqual({ type: 'bid', value: 18 });
  });

  it('holds the bid of the other bot when it is within maxBid, passes when it is above', () => {
    // seed 7: the forehand bot passes, the hindhand bot bids 20 (the human is the listener then)
    const after = act(start('middlehand'), { type: 'bid', value: 18 });
    const within: TutorialScript = { maxBid: 20, skat: null, discard: null, declaration: null };
    const below: TutorialScript = { maxBid: 18, skat: null, discard: null, declaration: null };
    expect(suggestAction(after, TUTORIAL_HUMAN_ID, within)).toEqual({ type: 'hold' });
    expect(suggestAction(after, TUTORIAL_HUMAN_ID, below)).toEqual({ type: 'pass' });
  });

  it('passes when the next bid is above maxBid', () => {
    const script: TutorialScript = { maxBid: 0, skat: null, discard: null, declaration: null };
    expect(suggestAction(start('middlehand'), TUTORIAL_HUMAN_ID, script)).toEqual({ type: 'pass' });
  });

  it('follows the script in the Skat decision', () => {
    const state = start('middlehand');
    const engine = gameFromDeal(deal(7));
    const decision = withEngine(state, { ...engine, phase: 'skat-decision', declarer: null, turn: 'middlehand' });
    const pick: TutorialScript = { maxBid: 18, skat: 'pickup', discard: null, declaration: null };
    const hand: TutorialScript = { maxBid: 18, skat: 'hand', discard: null, declaration: null };
    expect(suggestAction(decision, TUTORIAL_HUMAN_ID, pick)).toEqual({ type: 'pickup-skat' });
    expect(suggestAction(decision, TUTORIAL_HUMAN_ID, hand)).toEqual({ type: 'play-hand' });
  });

  it('discards the scripted cards when both are in the hand', () => {
    const state = discardingState(start('middlehand'));
    const hand = state.game?.engine.hands.middlehand ?? [];
    const pair: [CardId, CardId] = [hand[0] ?? 'CA', hand[1] ?? 'CA'];
    const script: TutorialScript = { maxBid: 18, skat: 'pickup', discard: pair, declaration: null };
    expect(suggestAction(state, TUTORIAL_HUMAN_ID, script)).toEqual({ type: 'discard', cards: pair });
  });

  it('falls back to a legal discard when a scripted card is not in the hand', () => {
    const state = discardingState(start('middlehand'));
    const script: TutorialScript = { maxBid: 18, skat: 'pickup', discard: ['X1' as CardId, 'X2' as CardId], declaration: null };
    const action = suggestAction(state, TUTORIAL_HUMAN_ID, script);
    expect(action?.type).toBe('discard');
    if (action?.type !== 'discard') return;
    const hand = state.game?.engine.hands.middlehand ?? [];
    expect(hand).toEqual(expect.arrayContaining([...action.cards]));
    expect(action.cards[0]).not.toBe(action.cards[1]);
  });

  it('declares the scripted game when it is offered', () => {
    const state = declaringState(start('middlehand'));
    const declaration = { kind: 'suit' as const, trump: 'H' as const, hand: false, announce: 'none' as const, ouvert: false };
    const script: TutorialScript = { maxBid: 18, skat: 'pickup', discard: null, declaration };
    expect(suggestAction(state, TUTORIAL_HUMAN_ID, script)).toEqual({ type: 'declare', declaration });
  });

  it('answers "no-double" in the doubling phase', () => {
    const state = start('middlehand');
    const engine = state.game?.engine;
    if (engine === undefined) throw new Error('no engine');
    const doubling = withEngine(state, { ...engine, phase: 'doubling', turn: 'middlehand' });
    expect(suggestAction(doubling, TUTORIAL_HUMAN_ID, NO_SCRIPT)).toEqual({ type: 'no-double' });
  });

  it('plays a legal card while playing', () => {
    let state = start('forehand', 3);
    for (let i = 0; i < 40; i++) {
      const engine = state.game?.engine;
      if (engine === undefined || engine.phase === 'finished') break;
      if (engine.phase === 'playing') break;
      const action = suggestAction(state, TUTORIAL_HUMAN_ID, NO_SCRIPT);
      if (action === null) break;
      state = act(state, action);
    }
    const engine = state.game?.engine;
    if (engine?.phase !== 'playing' || engine.turn === null) return;
    const role = engine.turn;
    const action = suggestAction(state, TUTORIAL_HUMAN_ID, NO_SCRIPT);
    expect(action?.type).toBe('play');
    if (action?.type !== 'play') return;
    expect(engine.hands[role]).toContain(action.card);
  });

  it('plays a full game for every role and seed by following the hints', () => {
    for (const role of ROLES) {
      for (let seed = 1; seed <= 30; seed++) {
        let state = start(role, seed);
        for (let steps = 0; steps < 400; steps++) {
          if (state.game?.engine.phase === 'finished') break;
          const action = suggestAction(state, TUTORIAL_HUMAN_ID, NO_SCRIPT);
          expect(action, `${role} seed ${String(seed)} phase ${String(state.game?.engine.phase)}`).not.toBeNull();
          if (action === null) break;
          state = act(state, action);
        }
        expect(state.game?.engine.phase, `${role} seed ${String(seed)}`).toBe('finished');
      }
    }
  });
});
