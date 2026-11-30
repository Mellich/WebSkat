// The tutorial table: the human as host, two normal bots and game 1 dealt from a fixed deal.
// Pure and never sent over the network (docs/plans/tutorial/02-table-tutorial-setup.md).

import { assertNever, err, gameFromDeal, mulberry32, ok, validateDeal, type Result, type Role } from '../../engine';
import { runBots } from '../bot';
import { touch } from '../seating';
import { applyCommand, createTable, dealNext } from '../table';
import type { Ctx, TableErrorCode, TableState } from '../types';
import type { TutorialSetup } from './types';

export const TUTORIAL_HUMAN_ID = 'tutorial-you';
/** Seed of the bots' random choices; the UI passes it as the host's random seed too. */
export const TUTORIAL_BOT_SEED = 1;

/** The dealer seat that gives the human (seat 0) the role: forehand = dealer + 1 (skat-rules §9). */
function dealerSeatFor(role: Role): number {
  switch (role) {
    case 'forehand':
      return 2;
    case 'middlehand':
      return 1;
    case 'hindhand':
      return 0;
    default:
      return assertNever(role);
  }
}

export function tutorialTable(setup: TutorialSetup): Result<TableState, TableErrorCode> {
  const checked = validateDeal(setup.deal);
  if (!checked.ok) {
    return err(checked.error.code, checked.error.message);
  }
  const ctx: Ctx = { now: setup.now, seed: 0 };
  let state = createTable({
    key: setup.key,
    name: setup.tableName,
    isPublic: false,
    hostId: TUTORIAL_HUMAN_ID,
    hostName: setup.humanName,
    maxSeats: 3,
  });
  const commands = [{ type: 'add-bot' }, { type: 'add-bot' }, { type: 'set-rules', rules: setup.rules }] as const;
  for (const command of commands) {
    const result = applyCommand(state, TUTORIAL_HUMAN_ID, command, ctx);
    if (!result.ok) {
      return err(result.error.code, result.error.message);
    }
    state = result.value.state;
  }
  const dealt = dealNext({ ...state, nextDealerIdx: dealerSeatFor(setup.humanRole) }, ctx);
  if (dealt.game === null) {
    return err('WRONG_STATUS', 'The tutorial game could not be dealt.');
  }
  const fixed = touch({
    ...dealt,
    game: { ...dealt.game, engine: gameFromDeal(setup.deal, dealt.game.engine.options), seed: 0 },
  });
  return ok(runBots(fixed, () => ctx, mulberry32(TUTORIAL_BOT_SEED)));
}
