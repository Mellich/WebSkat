import { describe, expect, it } from 'vitest';
import type { GameAction } from '../../engine';
import { translate, type Translator } from '../i18n';
import { hintText } from './hintText';

const en: Translator = (key, params) => translate('en', key, params);
const de: Translator = (key, params) => translate('de', key, params);

const SUIT_HEARTS = { kind: 'suit' as const, trump: 'H' as const, hand: false, announce: 'none' as const, ouvert: false };

describe('hintText', () => {
  it('names each action in English', () => {
    expect(hintText({ type: 'bid', value: 18 }, en)).toBe('Hint: bid 18.');
    expect(hintText({ type: 'hold' }, en)).toBe('Hint: say yes (Hold).');
    expect(hintText({ type: 'pass' }, en)).toBe('Hint: pass.');
    expect(hintText({ type: 'claim' }, en)).toBe('Hint: play for 18.');
    expect(hintText({ type: 'pickup-skat' }, en)).toBe('Hint: pick up the Skat.');
    expect(hintText({ type: 'play-hand' }, en)).toBe('Hint: play Hand.');
    expect(hintText({ type: 'discard', cards: ['D7', 'D8'] }, en)).toBe('Hint: discard ♦7 and ♦8.');
    expect(hintText({ type: 'declare', declaration: SUIT_HEARTS }, en)).toContain('Hearts');
    expect(hintText({ type: 'kontra' }, en)).toBe('Hint: say Kontra.');
    expect(hintText({ type: 're' }, en)).toBe('Hint: say Re.');
    expect(hintText({ type: 'no-double' }, en)).toBe('Hint: no Kontra.');
    expect(hintText({ type: 'play', card: 'S8' }, en)).toBe('Hint: play ♠8 (highlighted).');
  });

  it('names the actions in German', () => {
    expect(hintText({ type: 'bid', value: 18 }, de)).toBe('Tipp: Reize 18.');
    expect(hintText({ type: 'pass' }, de)).toBe('Tipp: Sag Weg.');
    expect(hintText({ type: 'discard', cards: ['D7', 'D8'] }, de)).toBe('Tipp: Drücke ♦7 und ♦8.');
    expect(hintText({ type: 'play', card: 'S8' }, de)).toBe('Tipp: Spiel ♠8 (hervorgehoben).');
  });

  it('says there is nothing to do without an action', () => {
    expect(hintText(null, en)).toBe('Nothing to do right now.');
    expect(hintText(null, de)).toBe('Gerade ist nichts zu tun.');
  });

  it('covers every action type', () => {
    const all: GameAction[] = [
      { type: 'bid', value: 18 },
      { type: 'hold' },
      { type: 'pass' },
      { type: 'claim' },
      { type: 'pickup-skat' },
      { type: 'play-hand' },
      { type: 'discard', cards: ['D7', 'D8'] },
      { type: 'declare', declaration: SUIT_HEARTS },
      { type: 'kontra' },
      { type: 're' },
      { type: 'no-double' },
      { type: 'play', card: 'S8' },
    ];
    for (const action of all) {
      expect(hintText(action, en).length, action.type).toBeGreaterThan(0);
    }
  });
});
