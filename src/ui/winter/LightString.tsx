// A string of fairy lights that twinkle one after the other (decorative, above the logo on the start page).

import styles from './LightString.module.css';

const BULBS = 15;

export function LightString() {
  return (
    <div className={styles.string} aria-hidden="true" data-testid="light-string">
      {Array.from({ length: BULBS }, (_, i) => (
        <i key={i} className={styles.bulb} style={{ animationDelay: `${String((i % 5) * 0.3)}s` }} />
      ))}
    </div>
  );
}
