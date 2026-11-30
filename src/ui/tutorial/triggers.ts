// Small readers of the coach context (docs/plans/tutorial/06 §3). They only read the view; the legal
// moves come from game.legal, never from these functions.

import { ROLES, type GamePhase } from '../../engine';
import type { PlayerId } from '../../table';
import type { CoachContext } from './lessonTypes';

export function phaseIs(ctx: CoachContext, ...phases: readonly GamePhase[]): boolean {
  return phases.includes(ctx.game.phase);
}

export function myTurn(ctx: CoachContext): boolean {
  return ctx.game.turnId === ctx.me;
}

export function amDeclarer(ctx: CoachContext): boolean {
  return ctx.game.declarerId === ctx.me;
}

export function tricksDone(ctx: CoachContext): number {
  return Object.values(ctx.game.tricksWon).reduce((sum, n) => sum + n, 0);
}

export function cardsInTrick(ctx: CoachContext): number {
  return ctx.game.trick.plays.length;
}

/** My turn to follow a led card, and fewer cards are playable than I hold. */
export function mustFollow(ctx: CoachContext): boolean {
  if (!myTurn(ctx) || !phaseIs(ctx, 'playing') || cardsInTrick(ctx) === 0) return false;
  return (ctx.game.legal.playableCards?.length ?? 0) < ctx.game.myHand.length;
}

export function myBidEvents(ctx: CoachContext): number {
  return ctx.game.bidding.history.filter((e) => e.playerId === ctx.me).length;
}

export function canClaim(ctx: CoachContext): boolean {
  return ctx.game.legal.canClaim === true;
}

export function canHold(ctx: CoachContext): boolean {
  return ctx.game.legal.canHold === true;
}

/** The result of a played game (declarer, points, won), or null for other results and while running. */
export function playedResult(ctx: CoachContext) {
  const result = ctx.game.result;
  return result !== null && result.kind === 'played' ? result : null;
}

export function iWon(ctx: CoachContext): boolean {
  const result = playedResult(ctx);
  return result !== null && (result.declarerId === ctx.me) === result.won;
}

/** The other defender when the declarer is someone else; null otherwise. */
export function partnerId(ctx: CoachContext): PlayerId | null {
  const declarer = ctx.game.declarerId;
  if (declarer === null || declarer === ctx.me) return null;
  const seated = ROLES.map((role) => ctx.game.roles[role]);
  return seated.find((id) => id !== declarer && id !== ctx.me) ?? null;
}

export function nameOf(ctx: CoachContext, id: PlayerId | null): string {
  if (id === null) return '';
  return ctx.view.table.players.find((p) => p.id === id)?.name ?? '';
}

export function lastPasserId(ctx: CoachContext): PlayerId | null {
  return [...ctx.game.bidding.history].reverse().find((e) => e.type === 'pass')?.playerId ?? null;
}
