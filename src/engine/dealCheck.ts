// Checks that a deal uses every card of the deck exactly once (used by tutorial deals and playingState).

import { isCardId } from './cards';
import type { Deal } from './deck';
import { err, ok, ROLES, type CardId, type GameErrorCode, type Result, type Role } from './types';

/** 10 different valid cards per role and 2 in the Skat, 32 different cards in total. */
export function cardsComplete(
  hands: Readonly<Record<Role, readonly CardId[]>>,
  skat: readonly CardId[],
): boolean {
  const all = [...ROLES.flatMap((role) => hands[role]), ...skat];
  const sizes = ROLES.every((role) => hands[role].length === 10) && skat.length === 2;
  return sizes && all.every((c) => isCardId(c)) && new Set(all).size === all.length;
}

export function validateDeal(deal: Deal): Result<Deal, GameErrorCode> {
  return cardsComplete(deal.hands, deal.skat)
    ? ok(deal)
    : err('UNKNOWN_CARD', 'Each player needs 10 different cards and the Skat 2 cards of the deck.');
}
