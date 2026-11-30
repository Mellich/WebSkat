// The text of a hint: the suggested action in words (docs/plans/tutorial/08 §5).

import { assertNever, type CardId, type GameAction } from '../../engine';
import { cardShort, declarationLabel } from '../game/labels';
import type { Translator } from '../i18n';

function cardText(card: CardId, t: Translator): string {
  const short = cardShort(card, t);
  return `${short.suit}${short.rank}`;
}

export function hintText(action: GameAction | null, t: Translator): string {
  if (action === null) return t('tutorial.hint.none');
  switch (action.type) {
    case 'bid':
      return t('tutorial.hint.bid', { value: action.value });
    case 'hold':
      return t('tutorial.hint.hold');
    case 'pass':
      return t('tutorial.hint.pass');
    case 'claim':
      return t('tutorial.hint.claim');
    case 'pickup-skat':
      return t('tutorial.hint.pickup');
    case 'play-hand':
      return t('tutorial.hint.hand');
    case 'discard': {
      const [a, b] = action.cards;
      const cards = `${cardText(a, t)} ${t('tutorial.hint.and')} ${cardText(b, t)}`;
      return t('tutorial.hint.discard', { cards });
    }
    case 'declare':
      return t('tutorial.hint.declare', { game: declarationLabel(action.declaration, t) });
    case 'kontra':
      return t('tutorial.hint.kontra');
    case 're':
      return t('tutorial.hint.re');
    case 'no-double':
      return t('tutorial.hint.noDouble');
    case 'play':
      return t('tutorial.hint.play', { card: cardText(action.card, t) });
    default:
      return assertNever(action);
  }
}
