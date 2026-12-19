// A small Santa hat (inline SVG, decorative). Used on the opponent seats; the same shape is drawn
// onto the Jacks, the logo and the card backs by scripts/make-winter.mjs.

import { cls } from '../classNames';
import styles from './SantaHat.module.css';

export function SantaHat({ className }: { readonly className?: string | undefined }) {
  return (
    <svg className={cls(styles.hat, className)} viewBox="-56 -70 124 80" aria-hidden="true" focusable="false" data-testid="santa-hat">
      <path d="M-46 -2 C-44 -38 -10 -68 28 -54 C44 -48 52 -36 53 -22 L46 -2 Z" fill="#c8262e" />
      <path d="M-46 -2 C-44 -22 -34 -40 -22 -50 C-26 -34 -24 -16 -20 -2 Z" fill="#8f1a21" opacity="0.55" />
      <circle className={styles.pompom} cx="53" cy="-20" r="11" fill="#fdfdfd" />
      <rect x="-52" y="-12" width="104" height="17" rx="8.5" fill="#fdfdfd" />
      <rect x="-52" y="-1" width="104" height="6" rx="3" fill="#d4dde8" opacity="0.7" />
    </svg>
  );
}
