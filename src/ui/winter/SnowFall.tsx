// Falling snow over the whole page: a few dozen small flakes, each on its own slow CSS animation.
// Decorative: aria-hidden, never clickable, hidden for reduced motion. The positions come from a fixed
// formula (no randomness), so every page load snows the same way.

import type { CSSProperties } from 'react';
import styles from './SnowFall.module.css';

export const FLAKE_COUNT = 34;

interface Flake {
  readonly left: number;
  readonly size: number;
  readonly duration: number;
  readonly delay: number;
  readonly drift: number;
  readonly opacity: number;
  readonly glyph: boolean;
}

const GOLDEN = 0.618033988749895;

/** Flake i of the pattern: spread evenly with the golden ratio, sizes and speeds vary with i. */
export function flakeAt(i: number): Flake {
  const fraction = (n: number): number => (n * GOLDEN) % 1;
  return {
    left: Math.round(fraction(i + 1) * 1000) / 10,
    size: 3 + Math.round(fraction(i * 3 + 2) * 50) / 10,
    duration: 14 + Math.round(fraction(i * 5 + 1) * 160) / 10,
    delay: -Math.round(fraction(i * 7 + 3) * 300) / 10,
    drift: Math.round((fraction(i * 11 + 5) - 0.5) * 120),
    opacity: 0.35 + Math.round(fraction(i * 13 + 7) * 45) / 100,
    glyph: i % 7 === 0,
  };
}

const FLAKES: readonly Flake[] = Array.from({ length: FLAKE_COUNT }, (_, i) => flakeAt(i));

type FlakeStyle = CSSProperties & Record<'--x' | '--size' | '--dur' | '--delay' | '--drift' | '--o', string>;

export function SnowFall() {
  return (
    <div className={styles.snow} aria-hidden="true" data-testid="snowfall">
      {FLAKES.map((f, i) => {
        const style: FlakeStyle = {
          '--x': `${String(f.left)}%`,
          '--size': `${String(f.size)}px`,
          '--dur': `${String(f.duration)}s`,
          '--delay': `${String(f.delay)}s`,
          '--drift': `${String(f.drift)}px`,
          '--o': String(f.opacity),
        };
        return f.glyph ? (
          <b key={i} className={styles.glyph} style={style}>❄</b>
        ) : (
          <i key={i} className={styles.flake} style={style} />
        );
      })}
    </div>
  );
}
