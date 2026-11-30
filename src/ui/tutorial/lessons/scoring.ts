// The `scoring` set: explanation slides on the game value and the score, no game (docs/plans/tutorial/06 §5.2).

import type { Lesson, Slide } from '../lessonTypes';
import { cardIds } from './common';

const SLIDES: readonly Slide[] = [
  { id: 'value', title: 'tutorial.scoring.value.title', body: 'tutorial.scoring.value.body', visual: { kind: 'values' } },
  {
    id: 'spitzen',
    title: 'tutorial.scoring.spitzen.title',
    body: 'tutorial.scoring.spitzen.body',
    visual: { kind: 'cards', cards: cardIds('CJ SJ HA H10 HK H8 H7') },
    quiz: {
      prompt: 'tutorial.scoring.quiz',
      options: ['tutorial.scoring.a1', 'tutorial.scoring.a2', 'tutorial.scoring.a3'],
      correct: 1,
      explain: 'tutorial.scoring.explain',
    },
  },
  { id: 'extras', title: 'tutorial.scoring.extras.title', body: 'tutorial.scoring.extras.body' },
  { id: 'bids', title: 'tutorial.scoring.bids.title', body: 'tutorial.scoring.bids.body', visual: { kind: 'bids' } },
  { id: 'overbid', title: 'tutorial.scoring.overbid.title', body: 'tutorial.scoring.overbid.body' },
  { id: 'score', title: 'tutorial.scoring.score.title', body: 'tutorial.scoring.score.body' },
  { id: 'tableRules', title: 'tutorial.scoring.tableRules.title', body: 'tutorial.scoring.tableRules.body' },
];

export const SCORING: Lesson = { id: 'scoring', scenario: null, intro: SLIDES, coach: [] };
