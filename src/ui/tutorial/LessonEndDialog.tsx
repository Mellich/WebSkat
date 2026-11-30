// The end of a lesson: the result, and where to go next (docs/plans/tutorial/08 §6).

import { Dialog } from '../components/Dialog';
import { useT } from '../i18n';
import { navigate, tutorialHash } from '../router';
import { LESSON_KEYS, nextLesson, type LessonId } from './lessonIds';
import { LESSONS } from './lessons';
import styles from './LessonEndDialog.module.css';

export interface LessonEndDialogProps {
  readonly lesson: LessonId;
  readonly won: boolean | null; // the player's result in a game lesson; null while unknown or in slide lessons
  readonly onRepeat: () => void;
  readonly onFree: () => void; // game lessons only
  readonly onClose: () => void;
}

export function LessonEndDialog({ lesson, won, onRepeat, onFree, onClose }: LessonEndDialogProps) {
  const t = useT();
  const isGame = LESSONS[lesson].scenario !== null;
  const next = nextLesson(lesson);
  const text = isGame
    ? won === null
      ? null
      : t(won ? 'tutorial.end.won' : 'tutorial.end.lost')
    : lesson === 'basics'
      ? t('tutorial.end.slidesDone')
      : null;
  return (
    <Dialog title={t('tutorial.end.title')} size="sm" testId="lesson-end" onClose={onClose}>
      {text === null ? null : <p className={styles.text}>{text}</p>}
      <div className={styles.actions}>
        {next === null ? null : (
          <button
            type="button"
            className={styles.primary}
            data-testid="lesson-end-next"
            onClick={() => {
              navigate(tutorialHash(next));
            }}
          >
            {t('tutorial.end.next', { title: t(LESSON_KEYS[next].title) })}
          </button>
        )}
        <button type="button" data-testid="lesson-end-repeat" onClick={onRepeat}>
          {t('tutorial.end.repeat')}
        </button>
        {isGame ? (
          <button type="button" data-testid="lesson-end-free" onClick={onFree}>
            {t('tutorial.end.free')}
          </button>
        ) : null}
        {lesson === 'scoring' ? null : (
          <button
            type="button"
            data-testid="lesson-end-scoring"
            onClick={() => {
              navigate(tutorialHash('scoring'));
            }}
          >
            {t('tutorial.end.scoring')}
          </button>
        )}
        <button
          type="button"
          data-testid="lesson-end-lessons"
          onClick={() => {
            navigate(tutorialHash());
          }}
        >
          {t('tutorial.end.lessons')}
        </button>
      </div>
    </Dialog>
  );
}
