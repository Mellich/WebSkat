// The `suit` lesson (scenario suit): the human bids 18 as middlehand and plays Hearts (docs/plans/tutorial/06 §5.3).

import { amDeclarer, iWon, mustFollow, myBidEvents, myTurn, phaseIs, playedResult, tricksDone } from '../triggers';
import type { CoachStep, Lesson, Slide } from '../lessonTypes';
import { cardIds } from './common';

const INTRO: readonly Slide[] = [
  { id: 'trump', title: 'tutorial.suit.trump.title', body: 'tutorial.suit.trump.body' },
  {
    id: 'order',
    title: 'tutorial.suit.order.title',
    body: 'tutorial.suit.order.body',
    visual: { kind: 'cards', cards: cardIds('CJ SJ HJ DJ HA H10 HK HQ H9 H8 H7') },
  },
  {
    id: 'jacks',
    title: 'tutorial.suit.jacks.title',
    body: 'tutorial.suit.jacks.body',
    visual: { kind: 'cards', cards: cardIds('DJ C7') },
    quiz: {
      prompt: 'tutorial.suit.jacks.quiz',
      options: ['tutorial.suit.jacks.a1', 'tutorial.suit.jacks.a2'],
      correct: 1,
      explain: 'tutorial.suit.jacks.explain',
    },
  },
  {
    id: 'hand',
    title: 'tutorial.suit.hand.title',
    body: 'tutorial.suit.hand.body',
    visual: { kind: 'cards', cards: cardIds('CJ SJ HA H10 HK H8 H7 SA S10 D7') },
  },
];

const COACH: readonly CoachStep[] = [
  {
    id: 'bidStart',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'bidding') && myTurn(c) && myBidEvents(c) === 0,
    title: 'tutorial.suit.bidStart.title',
    body: 'tutorial.suit.bidStart.body',
  },
  {
    id: 'bidTip',
    mode: 'tip',
    when: (c) => phaseIs(c, 'bidding') && myTurn(c),
    body: 'tutorial.suit.bidTip.body',
  },
  {
    id: 'won',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'skat-decision') && amDeclarer(c),
    title: 'tutorial.suit.won.title',
    body: 'tutorial.suit.won.body',
    params: (c) => ({ bid: String(c.game.bid ?? '') }),
  },
  {
    id: 'discard',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'discarding') && amDeclarer(c),
    title: 'tutorial.suit.discard.title',
    body: 'tutorial.suit.discard.body',
  },
  {
    id: 'declare',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'declaring') && amDeclarer(c),
    title: 'tutorial.suit.declare.title',
    body: 'tutorial.suit.declare.body',
    params: (c) => ({ bid: String(c.game.bid ?? '') }),
  },
  {
    id: 'play',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'playing') && tricksDone(c) === 0,
    title: 'tutorial.suit.play.title',
    body: 'tutorial.suit.play.body',
  },
  {
    id: 'follow',
    mode: 'dialog',
    when: (c) => mustFollow(c),
    title: 'tutorial.suit.follow.title',
    body: 'tutorial.suit.follow.body',
  },
  {
    id: 'count',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'playing') && amDeclarer(c) && tricksDone(c) >= 3,
    title: 'tutorial.suit.count.title',
    body: 'tutorial.suit.count.body',
  },
  {
    id: 'resultWon',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'finished') && iWon(c),
    title: 'tutorial.suit.resultWon.title',
    body: 'tutorial.suit.resultWon.body',
    params: (c) => ({ points: String(playedResult(c)?.declarerPoints ?? '') }),
  },
  {
    id: 'resultLost',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'finished') && playedResult(c) !== null && !iWon(c),
    title: 'tutorial.suit.resultLost.title',
    body: 'tutorial.suit.resultLost.body',
    params: (c) => ({ points: String(playedResult(c)?.declarerPoints ?? '') }),
  },
];

export const SUIT: Lesson = { id: 'suit', scenario: 'suit', intro: INTRO, coach: COACH };
