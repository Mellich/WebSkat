// The `basics` lesson: explanation slides with quiz questions, no game (docs/plans/tutorial/06 §5.1).

import type { Lesson, Slide } from '../lessonTypes';
import { cardIds, cardTrio } from './common';

const SLIDES: readonly Slide[] = [
  { id: 'welcome', title: 'tutorial.basics.welcome.title', body: 'tutorial.basics.welcome.body' },
  {
    id: 'deck',
    title: 'tutorial.basics.deck.title',
    body: 'tutorial.basics.deck.body',
    visual: { kind: 'cards', cards: cardIds('CA S10 HK DQ CJ S9 H8 D7') },
  },
  {
    id: 'points',
    title: 'tutorial.basics.points.title',
    body: 'tutorial.basics.points.body',
    visual: { kind: 'points' },
    quiz: {
      prompt: 'tutorial.basics.points.quiz',
      options: ['tutorial.basics.points.a1', 'tutorial.basics.points.a2', 'tutorial.basics.points.a3'],
      correct: 1,
      explain: 'tutorial.basics.points.explain',
    },
  },
  { id: 'roles', title: 'tutorial.basics.roles.title', body: 'tutorial.basics.roles.body', visual: { kind: 'roles' } },
  {
    id: 'trick',
    title: 'tutorial.basics.trick.title',
    body: 'tutorial.basics.trick.body',
    visual: { kind: 'trick', cards: cardTrio('S10', 'SK', 'SA'), winner: 2 },
  },
  {
    id: 'order',
    title: 'tutorial.basics.order.title',
    body: 'tutorial.basics.order.body',
    visual: { kind: 'cards', cards: cardIds('SA S10 SK SQ S9 S8 S7') },
  },
  {
    id: 'follow',
    title: 'tutorial.basics.follow.title',
    body: 'tutorial.basics.follow.body',
    visual: { kind: 'cards', cards: cardIds('S8 HA D10'), dim: cardIds('HA D10') },
    quiz: {
      prompt: 'tutorial.basics.follow.quiz',
      options: ['tutorial.basics.follow.a1', 'tutorial.basics.follow.a2', 'tutorial.basics.follow.a3'],
      correct: 0,
      explain: 'tutorial.basics.follow.explain',
    },
  },
  { id: 'parties', title: 'tutorial.basics.parties.title', body: 'tutorial.basics.parties.body' },
  { id: 'goal', title: 'tutorial.basics.goal.title', body: 'tutorial.basics.goal.body' },
  { id: 'flow', title: 'tutorial.basics.flow.title', body: 'tutorial.basics.flow.body' },
];

export const BASICS: Lesson = { id: 'basics', scenario: null, intro: SLIDES, coach: [] };
