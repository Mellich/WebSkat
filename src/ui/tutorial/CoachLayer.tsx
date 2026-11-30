// The coach on top of the game: the tip line, and the dialog of a moment the first time it comes
// (docs/plans/tutorial/08 §5). The coach only reads the view; it never blocks a move.

import { useState } from 'react';
import { Dialog } from '../components/Dialog';
import { useT } from '../i18n';
import type { Host } from '../../net';
import type { TutorialScript, TableView } from '../../table';
import type { HintState } from './hintContext';
import { nextCoachStep } from './coach';
import type { CoachContext, Lesson } from './lessonTypes';
import { TipBar } from './TipBar';
import styles from './CoachLayer.module.css';

export interface CoachLayerProps {
  readonly lesson: Lesson; // without coach steps in free play
  readonly view: TableView;
  readonly coach: boolean; // false: no dialogs (the tips stay)
  readonly host: Host | null;
  readonly script: TutorialScript | null;
  readonly hint: HintState | null;
  readonly onHint: (hint: HintState) => void;
}

export function CoachLayer({ lesson, view, coach, host, script, hint, onHint }: CoachLayerProps) {
  const t = useT();
  // the dialogs the player has closed; kept while this screen is mounted
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set());
  if (view.game === null) return null;
  const ctx: CoachContext = { view, game: view.game, me: view.you.id };
  const pick = nextCoachStep(lesson, ctx, seen);
  const dialog = coach ? pick.dialog : null;
  const markSeen = (id: string) => {
    setSeen((before) => new Set([...before, id]));
  };
  return (
    <>
      <TipBar tip={pick.tip} ctx={ctx} host={host} script={script} hint={hint} onHint={onHint} />
      {dialog === null ? null : (
        <Dialog
          title={t(dialog.title ?? 'tutorial.coach.title')}
          size="sm"
          testId="coach-dialog"
          onClose={() => {
            markSeen(dialog.id);
          }}
        >
          <p className={styles.text}>{t(dialog.body, dialog.params?.(ctx, t))}</p>
          <button
            type="button"
            data-testid="coach-ok"
            onClick={() => {
              markSeen(dialog.id);
            }}
          >
            {t('tutorial.coach.ok')}
          </button>
        </Dialog>
      )}
    </>
  );
}
