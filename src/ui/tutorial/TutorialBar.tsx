// The bar above the tutorial game: the lesson title, the coach switch and "End lesson"
// (docs/plans/tutorial/08 §5). It replaces the table bar, which is not shown in a lesson.

import { useT } from '../i18n';
import { navigate, tutorialHash } from '../router';
import styles from './TutorialBar.module.css';

export interface TutorialBarProps {
  readonly title: string;
  readonly coachToggle: { readonly on: boolean; readonly onToggle: () => void } | null;
}

export function TutorialBar({ title, coachToggle }: TutorialBarProps) {
  const t = useT();
  return (
    <header className={styles.bar} data-testid="tutorial-bar">
      <h2 className={styles.title}>{title}</h2>
      <div className={styles.actions}>
        {coachToggle === null ? null : (
          <button
            type="button"
            data-testid="tutorial-coach-toggle"
            onClick={coachToggle.onToggle}
          >
            {coachToggle.on ? t('tutorial.coach.hide') : t('tutorial.coach.show')}
          </button>
        )}
        <button
          type="button"
          data-testid="tutorial-exit"
          onClick={() => {
            navigate(tutorialHash());
          }}
        >
          {t('tutorial.coach.exit')}
        </button>
      </div>
    </header>
  );
}
