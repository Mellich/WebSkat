// The `grand` lesson (scenario grand): nobody bids, the human as forehand claims and plays a Grand
// (docs/plans/tutorial/06 §5.4).

import {
  amDeclarer,
  cardsInTrick,
  iWon,
  mustFollow,
  myTurn,
  phaseIs,
  playedResult,
  canClaim,
  tricksDone,
} from '../triggers';
import type { CoachStep, Lesson, Slide } from '../lessonTypes';
import { cardIds } from './common';

const INTRO: readonly Slide[] = [
  {
    id: 'trump',
    title: 'tutorial.grand.trump.title',
    body: 'tutorial.grand.trump.body',
    visual: { kind: 'cards', cards: cardIds('CJ SJ HJ DJ') },
  },
  { id: 'count', title: 'tutorial.grand.count.title', body: 'tutorial.grand.count.body' },
  {
    id: 'hand',
    title: 'tutorial.grand.hand.title',
    body: 'tutorial.grand.hand.body',
    visual: { kind: 'cards', cards: cardIds('CJ SJ HJ CA C10 CK SA S10 HA D7') },
  },
];

const COACH: readonly CoachStep[] = [
  {
    id: 'claim',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'bidding') && myTurn(c) && canClaim(c),
    title: 'tutorial.grand.claim.title',
    body: 'tutorial.grand.claim.body',
  },
  {
    id: 'skat',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'skat-decision') && amDeclarer(c),
    title: 'tutorial.grand.skat.title',
    body: 'tutorial.grand.skat.body',
  },
  {
    id: 'discard',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'discarding') && amDeclarer(c),
    title: 'tutorial.grand.discard.title',
    body: 'tutorial.grand.discard.body',
  },
  {
    id: 'declare',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'declaring') && amDeclarer(c),
    title: 'tutorial.grand.declare.title',
    body: 'tutorial.grand.declare.body',
  },
  {
    id: 'lead',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'playing') && myTurn(c) && tricksDone(c) === 0 && cardsInTrick(c) === 0,
    title: 'tutorial.grand.lead.title',
    body: 'tutorial.grand.lead.body',
  },
  {
    id: 'follow',
    mode: 'dialog',
    when: (c) => mustFollow(c),
    title: 'tutorial.suit.follow.title',
    body: 'tutorial.suit.follow.body',
  },
  {
    id: 'resultWon',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'finished') && iWon(c),
    title: 'tutorial.grand.resultWon.title',
    body: 'tutorial.grand.resultWon.body',
    params: (c) => {
      const result = playedResult(c);
      return {
        points: String(result?.declarerPoints ?? ''),
        tricks: String(result?.declarerTricks ?? ''),
        base: String(result?.base ?? ''),
        multiplier: String(result?.multiplier ?? ''),
        value: String(result?.gameValue ?? ''),
      };
    },
  },
  {
    id: 'resultLost',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'finished') && playedResult(c) !== null && !iWon(c),
    title: 'tutorial.grand.resultLost.title',
    body: 'tutorial.grand.resultLost.body',
    params: (c) => ({ points: String(playedResult(c)?.declarerPoints ?? '') }),
  },
];

export const GRAND: Lesson = { id: 'grand', scenario: 'grand', intro: INTRO, coach: COACH };
