// The tutorial hint: the lesson's scripted choice while it is legal, else the Normal bot's choice
// for the human's own seat (docs/hidden-information.md). Pure.

import {
  assertNever,
  getLegal,
  mulberry32,
  type CardId,
  type Declaration,
  type GameAction,
  type GameState,
  type Legal,
} from '../../engine';
import { botAction } from '../bot';
import { roleOf } from '../rotation';
import type { PlayerId, TableState } from '../types';
import { TUTORIAL_BOT_SEED } from './setup';
import type { TutorialScript } from './types';

/**
 * What the human should do now, or null when there is no game, the game is over, or it is not
 * the player's turn. Every returned action is legal.
 */
export function suggestAction(
  state: TableState,
  playerId: PlayerId,
  script: TutorialScript | null,
): GameAction | null {
  const game = state.game;
  if (game === null || game.engine.phase === 'finished') {
    return null;
  }
  const role = roleOf(game, playerId);
  if (role === null || game.engine.turn !== role) {
    return null;
  }
  const engine = game.engine;
  const legal = getLegal(engine, role);
  const scripted = scriptedAction(engine, legal, script);
  return scripted ?? botAction(engine, role, 'normal', mulberry32(TUTORIAL_BOT_SEED));
}

function scriptedAction(engine: GameState, legal: Legal, script: TutorialScript | null): GameAction | null {
  switch (engine.phase) {
    case 'bidding':
      return script === null ? null : biddingAction(engine, legal, script.maxBid);
    case 'skat-decision':
      if (script === null) return null;
      if (script.skat === 'hand') return legal.canPlayHand ? { type: 'play-hand' } : null;
      if (script.skat === 'pickup') return legal.canPickUp ? { type: 'pickup-skat' } : null;
      return null;
    case 'discarding':
      return script === null ? null : discardAction(legal, script.discard);
    case 'declaring':
      return script === null ? null : declareAction(legal, script.declaration);
    case 'doubling':
      // the tutorial never suggests Kontra or Re
      return legal.canNoDouble ? { type: 'no-double' } : null;
    case 'playing':
    case 'finished':
      return null;
    default:
      return assertNever(engine.phase);
  }
}

/** Bid the next value while it is within maxBid, else hold (listener), else claim, else pass. */
function biddingAction(engine: GameState, legal: Legal, maxBid: number): GameAction {
  const next = legal.bidValues?.[0];
  if (next !== undefined && next <= maxBid) {
    return { type: 'bid', value: next };
  }
  if (legal.canHold && (engine.bidding.currentBid ?? 0) <= maxBid) {
    return { type: 'hold' };
  }
  if (legal.canClaim && maxBid >= 18) {
    return { type: 'claim' };
  }
  return { type: 'pass' };
}

function discardAction(legal: Legal, cards: readonly [CardId, CardId] | null): GameAction | null {
  if (cards === null) return null;
  const [a, b] = cards;
  const from = legal.discardFrom ?? [];
  return a !== b && from.includes(a) && from.includes(b) ? { type: 'discard', cards: [a, b] } : null;
}

function declareAction(legal: Legal, wanted: Declaration | null): GameAction | null {
  if (wanted === null) return null;
  const found = (legal.declarations ?? []).find((d) => sameDeclaration(d, wanted));
  return found === undefined ? null : { type: 'declare', declaration: found };
}

/** Equal in every field that matters for the game (kind, trump, hand, announce, ouvert). */
export function sameDeclaration(a: Declaration, b: Declaration): boolean {
  if (a.kind !== b.kind || a.hand !== b.hand || a.ouvert !== b.ouvert) return false;
  switch (a.kind) {
    case 'suit':
      return b.kind === 'suit' && a.trump === b.trump && a.announce === b.announce;
    case 'grand':
      return b.kind === 'grand' && a.announce === b.announce;
    case 'null':
      return b.kind === 'null';
    default:
      return assertNever(a);
  }
}
