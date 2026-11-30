// The line under the tutorial bar: the current tip, or the last hint, and the Hint button
// (docs/plans/tutorial/08 §5).

import type { Host } from '../../net';
import { suggestAction, type TutorialScript } from '../../table';
import { useT } from '../i18n';
import type { HintState } from './hintContext';
import { hintText } from './hintText';
import type { CoachContext, CoachStep } from './lessonTypes';
import styles from './TipBar.module.css';

export interface TipBarProps {
  readonly tip: CoachStep | null;
  readonly ctx: CoachContext;
  readonly host: Host | null;
  readonly script: TutorialScript | null; // null in free play
  readonly hint: HintState | null;
  readonly onHint: (hint: HintState) => void;
}

export function TipBar({ tip, ctx, host, script, hint, onHint }: TipBarProps) {
  const t = useT();
  // a hint stays until the view changes
  const shown = hint !== null && hint.seq === ctx.view.seq ? hint : null;
  const text = shown !== null ? shown.text : tip === null ? '' : t(tip.body, tip.params?.(ctx, t));
  const myTurn = ctx.game.turnId === ctx.me;
  return (
    <div className={styles.bar} data-testid="tutorial-tip" aria-live="polite">
      <p className={styles.text} title={text}>
        {text}
      </p>
      <button
        type="button"
        data-testid="tutorial-hint"
        disabled={!myTurn || host === null}
        onClick={() => {
          const action = host === null ? null : suggestAction(host.getState(), ctx.me, script);
          onHint({
            seq: ctx.view.seq,
            text: hintText(action, t),
            cards: action?.type === 'play' ? [action.card] : [],
          });
        }}
      >
        {t('tutorial.coach.hint')}
      </button>
    </div>
  );
}
