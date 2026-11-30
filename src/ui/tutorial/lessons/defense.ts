// The `defense` lesson (scenario defense): a bot declares, the human defends with the bot partner and
// the Kontra window is open (docs/plans/tutorial/06 §5.6).

import { declarationLabel } from '../../game/labels';
import {
  amDeclarer,
  iWon,
  myTurn,
  nameOf,
  partnerId,
  cardsInTrick,
  phaseIs,
  playedResult,
  tricksDone,
} from '../triggers';
import type { CoachStep, Lesson, Slide } from '../lessonTypes';
import { cardIds } from './common';

const INTRO: readonly Slide[] = [
  { id: 'team', title: 'tutorial.defense.team.title', body: 'tutorial.defense.team.body' },
  { id: 'kontra', title: 'tutorial.defense.kontra.title', body: 'tutorial.defense.kontra.body' },
  {
    id: 'hand',
    title: 'tutorial.defense.hand.title',
    body: 'tutorial.defense.hand.body',
    visual: { kind: 'cards', cards: cardIds('HA H10 HK DA D10 C10 CK HJ S7 D9') },
  },
];

const COACH: readonly CoachStep[] = [
  {
    id: 'pass',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'bidding') && myTurn(c),
    title: 'tutorial.defense.pass.title',
    body: 'tutorial.defense.pass.body',
  },
  {
    id: 'declared',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'doubling') && myTurn(c),
    title: 'tutorial.defense.declared.title',
    body: 'tutorial.defense.declared.body',
    params: (c, t) => ({
      name: nameOf(c, c.game.declarerId),
      game: c.game.declaration === null ? '' : declarationLabel(c.game.declaration, t),
    }),
  },
  {
    id: 'partner',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'playing') && tricksDone(c) === 0 && partnerId(c) !== null,
    title: 'tutorial.defense.partner.title',
    body: 'tutorial.defense.partner.body',
    params: (c) => ({ name: nameOf(c, partnerId(c)) }),
  },
  {
    id: 'lead',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'playing') && myTurn(c) && cardsInTrick(c) === 0,
    title: 'tutorial.defense.lead.title',
    body: 'tutorial.defense.lead.body',
  },
  {
    id: 'last',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'playing') && myTurn(c) && cardsInTrick(c) === 2,
    title: 'tutorial.defense.last.title',
    body: 'tutorial.defense.last.body',
  },
  {
    id: 'half',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'playing') && tricksDone(c) >= 5,
    title: 'tutorial.defense.half.title',
    body: 'tutorial.defense.half.body',
  },
  {
    id: 'resultWon',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'finished') && iWon(c) && !amDeclarer(c),
    title: 'tutorial.defense.resultWon.title',
    body: 'tutorial.defense.resultWon.body',
    params: (c) => ({ points: String(playedResult(c)?.declarerPoints ?? '') }),
  },
  {
    id: 'resultLost',
    mode: 'dialog',
    when: (c) => phaseIs(c, 'finished') && playedResult(c) !== null && !iWon(c),
    title: 'tutorial.defense.resultLost.title',
    body: 'tutorial.defense.resultLost.body',
    params: (c) => ({ points: String(playedResult(c)?.declarerPoints ?? '') }),
  },
];

export const DEFENSE: Lesson = { id: 'defense', scenario: 'defense', intro: INTRO, coach: COACH };
