import { describe, expect, it } from 'vitest';
import { deal, type Deal } from './deck';
import { validateDeal } from './dealCheck';
import type { CardId } from './types';

function at(cards: readonly CardId[], index: number): CardId {
  const card = cards[index];
  if (card === undefined) throw new Error(`no card at ${String(index)}`);
  return card;
}

/** Seed 1 with the forehand replaced by the given cards. */
function withForehand(forehand: readonly CardId[]): Deal {
  const base = deal(1);
  return { hands: { ...base.hands, forehand }, skat: base.skat };
}

describe('validateDeal', () => {
  it('accepts every dealt deck', () => {
    for (let seed = 1; seed <= 50; seed++) {
      expect(validateDeal(deal(seed)).ok).toBe(true);
    }
  });

  it('rejects a hand with 9 cards', () => {
    const result = validateDeal(withForehand(deal(1).hands.forehand.slice(0, 9)));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('UNKNOWN_CARD');
  });

  it('rejects a Skat with 3 cards', () => {
    const base = deal(1);
    const result = validateDeal({ hands: base.hands, skat: [...base.skat, at(base.hands.forehand, 0)] });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('UNKNOWN_CARD');
  });

  it('rejects a card that is in two places', () => {
    const base = deal(2);
    const duplicate = at(base.hands.forehand, 0);
    const hands = { ...base.hands, middlehand: [duplicate, ...base.hands.middlehand.slice(1)] };
    const result = validateDeal({ hands, skat: base.skat });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('UNKNOWN_CARD');
  });

  it('rejects an invalid card id', () => {
    const base = deal(3);
    const hands = { ...base.hands, forehand: ['X9' as CardId, ...base.hands.forehand.slice(1)] };
    const result = validateDeal({ hands, skat: base.skat });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('UNKNOWN_CARD');
  });

  it('rejects 32 entries where one card is twice and one is missing', () => {
    const base = deal(4);
    const hands = { ...base.hands, forehand: [at(base.hands.middlehand, 0), ...base.hands.forehand.slice(1)] };
    const result = validateDeal({ hands, skat: base.skat });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('UNKNOWN_CARD');
  });
});
