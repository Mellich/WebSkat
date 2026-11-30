// The start page card that opens the Skat tutorial (docs/plans/tutorial/04 §3).

import { cls } from '../classNames';
import { useT } from '../i18n';
import { navigate, tutorialHash } from '../router';
import { useSettings } from '../store/settings';
import styles from './TutorialCard.module.css';

export function TutorialCard() {
  const t = useT();
  const seen = useSettings((s) => s.tutorialSeen);
  return (
    <section className={styles.card}>
      <h2>{t('tutorial.homeTitle')}</h2>
      <p>{t('tutorial.homeText')}</p>
      <button
        type="button"
        data-testid="open-tutorial"
        className={cls(!seen && styles.primary)}
        onClick={() => {
          navigate(tutorialHash());
        }}
      >
        {t('tutorial.homeStart')}
      </button>
    </section>
  );
}
