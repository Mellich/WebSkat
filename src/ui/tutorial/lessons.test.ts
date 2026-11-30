import { describe, expect, it } from 'vitest';
import { isCardId, type CardId } from '../../engine';
import { SCENARIOS, type ScenarioId } from '../../table';
import { en } from '../i18n/en';
import { LESSON_IDS } from './lessonIds';
import type { Lesson, SlideVisual } from './lessonTypes';
import { LESSONS } from './lessons';

const GAME_LESSONS: readonly ScenarioId[] = ['suit', 'grand', 'null', 'defense'];

function visualCards(visual: SlideVisual | undefined): readonly CardId[][] {
  if (visual === undefined) return [];
  switch (visual.kind) {
    case 'cards':
      return visual.dim === undefined ? [[...visual.cards]] : [[...visual.cards], [...visual.dim]];
    case 'trick':
      return [[...visual.cards]];
    case 'points':
    case 'values':
    case 'bids':
    case 'roles':
      return [];
    default:
      return visual satisfies never;
  }
}

/** Every translation key of a lesson, as strings. */
function keysOf(lesson: Lesson): string[] {
  const slides = [...lesson.intro];
  const keys: string[] = [];
  for (const slide of slides) {
    keys.push(slide.title, slide.body);
    if (slide.quiz !== undefined) {
      keys.push(slide.quiz.prompt, slide.quiz.explain, ...slide.quiz.options);
    }
  }
  for (const step of lesson.coach) {
    keys.push(step.body);
    if (step.title !== undefined) keys.push(step.title);
  }
  return keys;
}

describe('lesson data', () => {
  it('has one lesson per id', () => {
    expect(Object.keys(LESSONS).sort()).toEqual([...LESSON_IDS].sort());
    for (const id of LESSON_IDS) {
      expect(LESSONS[id].id).toBe(id);
    }
  });

  it('gives every slide and coach step a unique id within its lesson', () => {
    for (const id of LESSON_IDS) {
      const lesson = LESSONS[id];
      const slideIds = lesson.intro.map((s) => s.id);
      expect(new Set(slideIds).size, `${id} slides`).toBe(slideIds.length);
      const stepIds = lesson.coach.map((s) => s.id);
      expect(new Set(stepIds).size, `${id} steps`).toBe(stepIds.length);
    }
  });

  it('has quiz questions with 2 or 3 options and a valid correct index', () => {
    for (const id of LESSON_IDS) {
      for (const slide of LESSONS[id].intro) {
        if (slide.quiz === undefined) continue;
        expect(slide.quiz.options.length).toBeGreaterThanOrEqual(2);
        expect(slide.quiz.options.length).toBeLessThanOrEqual(3);
        expect(slide.quiz.correct).toBeGreaterThanOrEqual(0);
        expect(slide.quiz.correct).toBeLessThan(slide.quiz.options.length);
      }
    }
  });

  it('uses valid, distinct card ids in every visual', () => {
    for (const id of LESSON_IDS) {
      for (const slide of LESSONS[id].intro) {
        for (const cards of visualCards(slide.visual)) {
          for (const card of cards) {
            expect(isCardId(card), `${id}/${slide.id}: ${card}`).toBe(true);
          }
          expect(new Set(cards).size, `${id}/${slide.id} distinct`).toBe(cards.length);
        }
      }
    }
  });

  it('uses only keys of the English dictionary', () => {
    for (const id of LESSON_IDS) {
      for (const key of keysOf(LESSONS[id])) {
        expect(Object.keys(en), key).toContain(key);
      }
    }
  });

  it.each(GAME_LESSONS)('shows the dealt hand of %s in its hand slide', (id) => {
    const scenario = SCENARIOS[id];
    const hand = LESSONS[id].intro.find((s) => s.id === 'hand');
    expect(hand?.visual?.kind).toBe('cards');
    const shown = visualCards(hand?.visual)[0] ?? [];
    expect([...shown].sort()).toEqual([...scenario.deal.hands[scenario.humanRole]].sort());
  });

  it('has no scenario and no coach steps in the slide lessons', () => {
    for (const id of ['basics', 'scoring'] as const) {
      expect(LESSONS[id].scenario).toBeNull();
      expect(LESSONS[id].coach).toEqual([]);
    }
  });

  it('has a scenario, a won and a lost result step in every game lesson', () => {
    for (const id of GAME_LESSONS) {
      const ids = LESSONS[id].coach.map((s) => s.id);
      expect(LESSONS[id].scenario).toBe(id);
      expect(ids).toContain('resultWon');
      expect(ids).toContain('resultLost');
    }
  });
});
