// Winter decoration of the felt: a candy-cane rim and, on a roomy felt, two small trees with presents in the
// bottom corners. Decorative, never clickable, under the cards. Styles: FeltDecor.module.css.

import { ChristmasTree } from './ChristmasTree';
import styles from './FeltDecor.module.css';

export function FeltDecor() {
  return (
    <>
      <div className={styles.rim} aria-hidden="true" data-testid="felt-rim" />
      <div className={styles.cornerLeft} aria-hidden="true">
        <ChristmasTree gifts className={styles.tree} />
      </div>
      <div className={styles.cornerRight} aria-hidden="true">
        <ChristmasTree className={styles.tree} />
      </div>
    </>
  );
}
