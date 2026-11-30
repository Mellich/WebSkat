// The four fixed deals of the guided lessons, with the human's role, rules and script
// (docs/plans/tutorial/03-table-scenarios.md). Measured with the Normal bots: scenarios.test.ts.

import type { CardId, Deal, Role } from '../../engine';
import type { TableRules } from '../types';
import type { TutorialScript, TutorialSetup } from './types';

export type ScenarioId = 'suit' | 'grand' | 'null' | 'defense';

export interface TutorialScenario {
  readonly id: ScenarioId;
  readonly humanRole: Role;
  readonly deal: Deal;
  readonly rules: TableRules;
  readonly script: TutorialScript;
}

const NO_RULES: TableRules = { ramsch: false, bock: false, kontra: false };

/** Space-separated card ids, for example `'CJ SJ HA'`. The scenario test validates them. */
function cards(text: string): CardId[] {
  return text.split(' ').map((id) => id as CardId);
}

function pair(text: string): readonly [CardId, CardId] {
  const [a, b] = cards(text);
  if (a === undefined || b === undefined) throw new Error(`two cards expected: ${text}`);
  return [a, b];
}

export const SCENARIOS: Readonly<Record<ScenarioId, TutorialScenario>> = {
  suit: {
    id: 'suit',
    humanRole: 'middlehand',
    deal: {
      hands: {
        middlehand: cards('CJ SJ HA H10 HK H8 H7 SA S10 D7'),
        forehand: cards('HJ DJ CA C10 CK C9 S7 S8 HQ D9'),
        hindhand: cards('CQ C8 C7 DA D10 DK DQ SK SQ S9'),
      },
      skat: cards('H9 D8'),
    },
    rules: NO_RULES,
    script: {
      maxBid: 30,
      skat: 'pickup',
      discard: pair('D7 D8'),
      declaration: { kind: 'suit', trump: 'H', hand: false, announce: 'none', ouvert: false },
    },
  },
  grand: {
    id: 'grand',
    humanRole: 'forehand',
    deal: {
      hands: {
        forehand: cards('CJ SJ HJ CA C10 CK SA S10 HA D7'),
        middlehand: cards('DJ C9 C8 C7 SK SQ S7 HK HQ H7'),
        hindhand: cards('CQ S9 S8 H9 H8 DA D10 DK DQ D9'),
      },
      skat: cards('H10 D8'),
    },
    rules: NO_RULES,
    script: {
      maxBid: 48,
      skat: 'pickup',
      discard: pair('D7 D8'),
      declaration: { kind: 'grand', hand: false, announce: 'none', ouvert: false },
    },
  },
  null: {
    id: 'null',
    humanRole: 'forehand',
    deal: {
      hands: {
        forehand: cards('C7 C8 C9 S7 S8 S9 H7 H8 D7 D8'),
        middlehand: cards('SJ CA C10 CK SA S10 HK HQ D10 D9'),
        hindhand: cards('CJ HJ DJ CQ SK SQ H10 H9 DK DQ'),
      },
      skat: cards('HA DA'),
    },
    rules: NO_RULES,
    script: {
      maxBid: 23,
      skat: 'pickup',
      discard: pair('HA DA'),
      declaration: { kind: 'null', hand: false, ouvert: false },
    },
  },
  defense: {
    id: 'defense',
    humanRole: 'middlehand',
    deal: {
      hands: {
        forehand: cards('CJ SJ S10 SK S9 CQ D7 D8 H7 C7'),
        middlehand: cards('HA H10 HK DA D10 C10 CK HJ S7 D9'),
        hindhand: cards('DJ SQ SA S8 CA C9 C8 HQ H9 DK'),
      },
      skat: cards('H8 DQ'),
    },
    rules: { ...NO_RULES, kontra: true },
    script: { maxBid: 0, skat: null, discard: null, declaration: null },
  },
};

/** The `TutorialSetup` of a scenario; the UI adds the key, the names and the time. */
export function setupFor(
  id: ScenarioId,
  args: { readonly key: string; readonly tableName: string; readonly humanName: string; readonly now: number },
): TutorialSetup {
  const scenario = SCENARIOS[id];
  return {
    key: args.key,
    tableName: args.tableName,
    humanName: args.humanName,
    deal: scenario.deal,
    humanRole: scenario.humanRole,
    rules: scenario.rules,
    now: args.now,
  };
}
