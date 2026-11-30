import { describe, expect, it } from 'vitest';
import { deal, ROLES, type Deal, type Role } from '../../engine';
import { viewFor } from '../view';
import { TUTORIAL_HUMAN_ID, tutorialTable } from './setup';
import type { TutorialSetup } from './types';
import { DEFAULT_RULES } from '../rules';

function setupFor(humanRole: Role, dealt: Deal, rules = DEFAULT_RULES): TutorialSetup {
  return {
    key: 'tutorial-test',
    tableName: 'Lesson',
    humanName: 'You',
    deal: dealt,
    humanRole,
    rules,
    now: 0,
  };
}

describe('tutorialTable', () => {
  it('seats the human as host, two normal bots and the game in progress', () => {
    const result = tutorialTable(setupFor('middlehand', deal(7)));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const state = result.value;
    expect(state.hostId).toBe(TUTORIAL_HUMAN_ID);
    expect(state.status).toBe('in-game');
    expect(state.players).toHaveLength(3);
    expect(state.players.filter((p) => p.isBot).map((p) => p.botLevel)).toEqual(['normal', 'normal']);
    expect(state.game?.number).toBe(1);
    expect(state.game?.seed).toBe(0);
  });

  it.each(ROLES)('gives the human the role %s and keeps the dealt cards', (role) => {
    const dealt = deal(7);
    const result = tutorialTable(setupFor(role, dealt));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const game = result.value.game;
    expect(game?.roles[role]).toBe(TUTORIAL_HUMAN_ID);
    expect(game?.engine.initialHands).toEqual(dealt.hands);
    expect(game?.engine.skat).toEqual(dealt.skat);
  });

  it('stops with the bots done: the turn is never a bot seat', () => {
    for (const role of ROLES) {
      const result = tutorialTable(setupFor(role, deal(11)));
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      const game = result.value.game;
      const turn = game?.engine.turn ?? null;
      expect(turn === null || game?.roles[turn] === TUTORIAL_HUMAN_ID).toBe(true);
    }
  });

  it('applies the rules, here kontra', () => {
    const result = tutorialTable(setupFor('middlehand', deal(7), { ramsch: false, bock: false, kontra: true }));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.rules.kontra).toBe(true);
    expect(result.value.game?.engine.options.kontra).toBe(true);
  });

  it('returns UNKNOWN_CARD for an invalid deal', () => {
    const dealt = deal(7);
    const broken: Deal = { hands: dealt.hands, skat: [dealt.skat[0] ?? 'CA'] };
    const result = tutorialTable(setupFor('middlehand', broken));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('UNKNOWN_CARD');
  });

  it('shows the human only the own hand', () => {
    const dealt = deal(7);
    const result = tutorialTable(setupFor('hindhand', dealt));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const view = viewFor(result.value, TUTORIAL_HUMAN_ID);
    expect(view.game?.myHand).toEqual(dealt.hands.hindhand);
    expect(view.game?.initialHands).toBeNull();
    expect(view.game?.openHands).toEqual({});
  });
});
