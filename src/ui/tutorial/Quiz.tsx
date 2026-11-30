// One multiple-choice question of a lesson slide (docs/plans/tutorial/07 §3). It never blocks Next.

import { useState } from 'react';
import { cls } from '../classNames';
import { useT } from '../i18n';
import type { QuizQuestion } from './lessonTypes';
import styles from './Quiz.module.css';

export interface QuizProps {
  readonly question: QuizQuestion;
}

export function Quiz({ question }: QuizProps) {
  const t = useT();
  const [chosen, setChosen] = useState<number | null>(null);
  const right = chosen === question.correct;
  return (
    <section className={styles.quiz}>
      <h3 className={styles.title}>{t('tutorial.quiz.title')}</h3>
      <p>{t(question.prompt)}</p>
      <div className={styles.options}>
        {question.options.map((key, i) => (
          <button
            key={key}
            type="button"
            data-testid={`tutorial-quiz-option-${String(i)}`}
            className={cls(chosen === i && (right ? styles.correct : styles.wrong))}
            disabled={right}
            onClick={() => {
              setChosen(i);
            }}
          >
            {t(key)}
          </button>
        ))}
      </div>
      {chosen === null ? null : right ? (
        <p role="status" className={styles.good}>
          {t('tutorial.quiz.correct')} {t(question.explain)}
        </p>
      ) : (
        <p role="status" className={styles.bad}>
          {t('tutorial.quiz.wrong')}{' '}
          <button
            type="button"
            onClick={() => {
              setChosen(null);
            }}
          >
            {t('tutorial.quiz.tryAgain')}
          </button>
        </p>
      )}
    </section>
  );
}
