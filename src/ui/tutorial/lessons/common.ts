// The tips that every game lesson may show when no lesson tip matches (docs/plans/tutorial/06 §5.7).

import type { CardId } from '../../../engine';
import { canClaim, cardsInTrick, myTurn, nameOf, phaseIs } from '../triggers';
import type { CoachStep } from '../lessonTypes';

/** Space-separated card ids for lesson data; lessons.test.ts checks every id with isCardId. */
export function cardIds(text: string): CardId[] {
  return text.split(' ').map((id) => id as CardId);
}

export const COMMON_TIPS: readonly CoachStep[] = [
  { id: 'claim', mode: 'tip', when: (c) => phaseIs(c, 'bidding') && myTurn(c) && canClaim(c), body: 'tutorial.tip.claim' },
  { id: 'bid', mode: 'tip', when: (c) => phaseIs(c, 'bidding') && myTurn(c), body: 'tutorial.tip.bid' },
  { id: 'skat', mode: 'tip', when: (c) => phaseIs(c, 'skat-decision') && myTurn(c), body: 'tutorial.tip.skat' },
  { id: 'discard', mode: 'tip', when: (c) => phaseIs(c, 'discarding') && myTurn(c), body: 'tutorial.tip.discard' },
  { id: 'declare', mode: 'tip', when: (c) => phaseIs(c, 'declaring') && myTurn(c), body: 'tutorial.tip.declare' },
  { id: 'doubling', mode: 'tip', when: (c) => phaseIs(c, 'doubling') && myTurn(c), body: 'tutorial.tip.doubling' },
  {
    id: 'lead',
    mode: 'tip',
    when: (c) => phaseIs(c, 'playing') && myTurn(c) && cardsInTrick(c) === 0,
    body: 'tutorial.tip.lead',
  },
  { id: 'follow', mode: 'tip', when: (c) => phaseIs(c, 'playing') && myTurn(c), body: 'tutorial.tip.follow' },
  { id: 'finished', mode: 'tip', when: (c) => phaseIs(c, 'finished'), body: 'tutorial.tip.finished' },
  {
    id: 'wait',
    mode: 'tip',
    when: (c) => c.game.turnId !== null && !myTurn(c),
    body: 'tutorial.tip.wait',
    params: (c) => ({ name: nameOf(c, c.game.turnId) }),
  },
];

/** A three-card trick for a visual (the cards are checked by lessons.test.ts). */
export function cardTrio(a: string, b: string, c: string): readonly [CardId, CardId, CardId] {
  return [a as CardId, b as CardId, c as CardId];
}
