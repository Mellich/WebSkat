// The cards the tutorial hint wants highlighted in the hand (docs/plans/tutorial/08 §5). Empty outside
// the tutorial, so GameScreen is unchanged for normal tables.

import { createContext, useContext } from 'react';
import type { CardId } from '../../engine';

/** A hint for the view with this `seq`; it stops applying when the view changes. */
export interface HintState {
  readonly seq: number;
  readonly text: string;
  readonly cards: readonly CardId[];
}

const HintCardsContext = createContext<readonly CardId[]>([]);

export const HintCardsProvider = HintCardsContext.Provider;

export function useHintCards(): readonly CardId[] {
  return useContext(HintCardsContext);
}
