// #/tutorial: the lesson picker. One tile per lesson and the "basics first" switch
// (docs/plans/tutorial/04 §3).

import { useState } from 'react';
import { Switch } from '../components/Switch';
import { useT } from '../i18n';
import { navigate, tutorialHash } from '../router';
import { useSettings } from '../store/settings';
import { LESSON_KEYS, PICKER_LESSONS } from './lessonIds';
import styles from './TutorialPicker.module.css';

export function TutorialPicker() {
  const t = useT();
  const seen = useSettings((s) => s.tutorialSeen);
  // on for a first visit; the choice is local to this screen
  const [basicsFirst, setBasicsFirst] = useState(!seen);
  return (
    <main className={styles.picker} data-testid="tutorial-picker">
      <header className={styles.header}>
        <h1>{t('tutorial.pickerTitle')}</h1>
        <p>{t('tutorial.pickerIntro')}</p>
      </header>

      <div className={styles.switch}>
        <Switch checked={basicsFirst} onChange={setBasicsFirst} testId="tutorial-basics-first">
          {t('tutorial.basicsFirst')}
        </Switch>
      </div>

      <div className={styles.grid}>
        {PICKER_LESSONS.map((id) => (
          <button
            key={id}
            type="button"
            className={styles.tile}
            data-testid={`lesson-${id}`}
            onClick={() => {
              navigate(tutorialHash(id, basicsFirst));
            }}
          >
            <span className={styles.title}>{t(LESSON_KEYS[id].title)}</span>
            <span className={styles.short}>{t(LESSON_KEYS[id].short)}</span>
            <span className={styles.kind}>{t(id === 'basics' ? 'tutorial.kind.slides' : 'tutorial.kind.game')}</span>
          </button>
        ))}
      </div>

      <footer className={styles.footer}>
        <button
          type="button"
          data-testid="lesson-scoring"
          onClick={() => {
            navigate(tutorialHash('scoring'));
          }}
        >
          {t(LESSON_KEYS.scoring.title)}
        </button>
        <button
          type="button"
          data-testid="tutorial-home"
          onClick={() => {
            navigate('#/');
          }}
        >
          {t('tutorial.backHome')}
        </button>
      </footer>
    </main>
  );
}
