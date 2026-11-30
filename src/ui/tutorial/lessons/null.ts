// The `null` lesson (scenario null): the human as forehand holds 18, 20 and 22 against the hindhand
// bot, then plays a Null (docs/plans/tutorial/06 §5.5).

import {
  amDeclarer,
  canHold,
  iWon,
  lastPasserId,
  myTurn,
  nameOf,
  phaseIs,
  playedResult,
} from '../triggers';
import type { CoachStep, Lesson, Slide } from '../lessonTypes';
import { cardIds } from './common';

const INTRO: readonly Slide[] = [
  { id: 'goal', title: 'tutorial.null.goal.title', body: 'tutorial.null.goal.body', visual: { kind: 'cards', cards: cardIds('SA SK SQ SJ S10 S9 S8 S7') } },
  { id: 'values', title: 'tutorial.null.values.title', body: 'tutorial.null.values.body', visual: { kind: 'values' } },
  {
    id: 'hand',
    title: 'tutorial.null.hand.title',
    body: 'tutorial.null.hand.body',
    visual: { kind: 'cards', cards: cardIds('C7 C8 C9 S7 S8 S9 H7 H8 D7 D8') },
  },
];

const COACH: readonly CoachStep[] = [
  {
    id: 'hold',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'bidding') && myTurn(c) && canHold(c),
    title: 'tutorial.null.hold.title',
    body: 'tutorial.null.hold.body',
    params: (c) => ({
      name: nameOf(c, c.game.bidding.callerId),
      value: String(c.game.bidding.currentBid ?? ''),
    }),
  },
  {
    id: 'holdTip',
    mode: 'tip',
    when: (c) => phaseIs(c, 'bidding') && myTurn(c),
    body: 'tutorial.null.holdTip.body',
  },
  {
    id: 'skat',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'skat-decision') && amDeclarer(c),
    title: 'tutorial.null.skat.title',
    body: 'tutorial.null.skat.body',
    params: (c) => ({
      name: nameOf(c, lastPasserId(c)),
      bid: String(c.game.bid ?? ''),
    }),
  },
  {
    id: 'discard',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'discarding') && amDeclarer(c),
    title: 'tutorial.null.discard.title',
    body: 'tutorial.null.discard.body',
  },
  {
    id: 'declare',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'declaring') && amDeclarer(c),
    title: 'tutorial.null.declare.title',
    body: 'tutorial.null.declare.body',
    params: (c) => ({ bid: String(c.game.bid ?? '') }),
  },
  {
    id: 'play',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'playing') && myTurn(c),
    title: 'tutorial.null.play.title',
    body: 'tutorial.null.play.body',
  },
  {
    id: 'resultWon',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'finished') && iWon(c),
    title: 'tutorial.null.resultWon.title',
    body: 'tutorial.null.resultWon.body',
  },
  {
    id: 'resultLost',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'finished') && playedResult(c) !== null && !iWon(c),
    title: 'tutorial.null.resultLost.title',
    body: 'tutorial.null.resultLost.body',
  },
];

export const NULL_LESSON: Lesson = { id: 'null', scenario: 'null', intro: INTRO, coach: COACH };
