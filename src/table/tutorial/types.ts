// Data of a guided tutorial game (docs/plans/tutorial/02-table-tutorial-setup.md).

import type { CardId, Declaration, Deal, Role } from '../../engine';
import type { TableRules } from '../types';

/** What the lesson wants the human to do; the hint follows it while it is legal. */
export interface TutorialScript {
  readonly maxBid: number; // highest value the human bids or holds; 0 = always pass
  readonly skat: 'pickup' | 'hand' | null; // null: the human is not the declarer
  readonly discard: readonly [CardId, CardId] | null;
  readonly declaration: Declaration | null;
}

export interface TutorialSetup {
  readonly key: string; // table key (any valid key; the UI generates one)
  readonly tableName: string;
  readonly humanName: string;
  readonly deal: Deal; // hands by role + Skat
  readonly humanRole: Role; // the role of the human in game 1
  readonly rules: TableRules; // usually all off; the defense lesson switches kontra on
  readonly now: number; // ctx.now for the table reducer (record timestamps)
}
