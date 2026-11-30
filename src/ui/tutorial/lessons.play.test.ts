import { describe, expect, it } from 'vitest';
import { mulberry32, type GameAction } from '../../engine';
import {
  applyCommand,
  runBots,
  SCENARIOS,
  setupFor,
  suggestAction,
  TUTORIAL_BOT_SEED,
  TUTORIAL_HUMAN_ID,
  tutorialTable,
  viewFor,
} from '../../table';
import type { Ctx, ScenarioId, TableState } from '../../table';
import { translate, type Translator } from '../i18n';
import type { Lesson, CoachContext } from './lessonTypes';
import { nextCoachStep } from './coach';
import { LESSONS } from './lessons';

const CTX: Ctx = { now: 0, seed: 0 };
const STEP_LIMIT = 200;

function ctxOf(state: TableState): CoachContext {
  const view = viewFor(state, TUTORIAL_HUMAN_ID);
  if (view.game === null) throw new Error('no game');
  return { view, game: view.game, me: TUTORIAL_HUMAN_ID };
}

function act(state: TableState, action: GameAction): TableState {
  const sent = applyCommand(state, TUTORIAL_HUMAN_ID, { type: 'game', action }, CTX);
  if (!sent.ok) throw new Error(`${action.type}: ${sent.error.code}`);
  return runBots(sent.value.state, () => CTX, mulberry32(TUTORIAL_BOT_SEED));
}

/**
 * Plays a scenario with the hints and collects the coach dialogs in the order the screen shows
 * them: after every state, all due dialogs are shown (each marked seen) before the next action.
 */
function dialogsOf(id: ScenarioId, lesson: Lesson, translator: Translator): string[] {
  const started = tutorialTable(setupFor(id, { key: `play-${id}`, tableName: id, humanName: 'You', now: 0 }));
  if (!started.ok) throw new Error(started.error.message);
  let state = started.value;
  const seen = new Set<string>();
  const shown: string[] = [];
  for (let step = 0; step < STEP_LIMIT; step++) {
    for (;;) {
      const pick = nextCoachStep(lesson, ctxOf(state), seen);
      if (pick.dialog === null) break;
      seen.add(pick.dialog.id);
      shown.push(pick.dialog.id);
      const params = pick.dialog.params?.(ctxOf(state), translator);
      if (params !== undefined) {
        for (const [name, value] of Object.entries(params)) {
          expect(value, `${id}/${pick.dialog.id} {${name}}`).not.toBe('');
        }
      }
    }
    if (state.game?.engine.phase === 'finished') break;
    const action = suggestAction(state, TUTORIAL_HUMAN_ID, SCENARIOS[id].script);
    if (action === null) break;
    state = act(state, action);
  }
  return shown;
}

/** True when `expected` appears in `shown` in this order (other dialogs may be in between). */
function inOrder(shown: readonly string[], expected: readonly string[]): boolean {
  let at = 0;
  for (const id of shown) {
    if (id === expected[at]) at++;
    if (at === expected.length) return true;
  }
  return at === expected.length;
}

const en: Translator = (key, params) => translate('en', key, params);
const de: Translator = (key, params) => translate('de', key, params);

describe('coach play-through with the hints', () => {
  it('suit: bid, Skat, discard, declare, play, count, result', () => {
    const shown = dialogsOf('suit', LESSONS.suit, en);
    expect(inOrder(shown, ['bidStart', 'won', 'discard', 'declare', 'play', 'count', 'resultWon']), shown.join(',')).toBe(true);
  });

  it('grand: claim, Skat, discard, declare, lead, result', () => {
    const shown = dialogsOf('grand', LESSONS.grand, en);
    expect(inOrder(shown, ['claim', 'skat', 'discard', 'declare', 'lead', 'resultWon']), shown.join(',')).toBe(true);
  });

  it('null: hold, Skat, discard, declare, play, result', () => {
    const shown = dialogsOf('null', LESSONS.null, en);
    expect(inOrder(shown, ['hold', 'skat', 'discard', 'declare', 'play', 'resultWon']), shown.join(',')).toBe(true);
  });

  it('defense: pass, declared, partner, half, result', () => {
    const shown = dialogsOf('defense', LESSONS.defense, en);
    expect(inOrder(shown, ['pass', 'declared', 'partner', 'half', 'resultWon']), shown.join(',')).toBe(true);
  });

  it('fills the parameters of every shown dialog in both languages', () => {
    for (const id of ['suit', 'grand', 'null', 'defense'] as const) {
      expect(() => dialogsOf(id, LESSONS[id], de)).not.toThrow();
    }
  });
});
