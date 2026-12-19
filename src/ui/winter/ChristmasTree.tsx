// A small Christmas tree with twinkling baubles and a star (inline SVG, decorative). Optional presents.

import { cls } from '../classNames';
import styles from './ChristmasTree.module.css';

const BAUBLES = [
  { cx: 30, cy: 30, fill: '#ff5a5f' },
  { cx: 22, cy: 46, fill: '#ffd166' },
  { cx: 38, cy: 52, fill: '#7bd0ff' },
  { cx: 17, cy: 62, fill: '#ff5a5f' },
  { cx: 31, cy: 66, fill: '#ffd166' },
  { cx: 44, cy: 64, fill: '#c9a0ff' },
] as const;

export interface ChristmasTreeProps {
  readonly className?: string | undefined;
  readonly gifts?: boolean;
}

export function ChristmasTree({ className, gifts = false }: ChristmasTreeProps) {
  return (
    <svg className={cls(styles.tree, className)} viewBox="0 0 60 84" aria-hidden="true" focusable="false" data-testid="christmas-tree">
      <rect x="26" y="72" width="8" height="10" rx="1.5" fill="#6b4226" />
      <path d="M30 14 L48 44 H12 Z" fill="#1f7a45" />
      <path d="M30 28 L52 60 H8 Z" fill="#1a6a3c" />
      <path d="M30 42 L56 74 H4 Z" fill="#15592f" />
      <path d="M30 14 L36 24 Q30 21 24 24 Z M30 28 L37 38 Q30 35 23 38 Z M30 42 L39 54 Q30 51 21 54 Z" fill="#fff" opacity="0.92" />
      {BAUBLES.map((b, i) => (
        <circle
          key={`${String(b.cx)}-${String(b.cy)}`}
          className={styles.bauble}
          style={{ animationDelay: `${String((i * 0.45) % 2.4)}s` }}
          cx={b.cx}
          cy={b.cy}
          r="2.6"
          fill={b.fill}
        />
      ))}
      <path className={styles.star} d="M30 3 L32 9 H38 L33 13 L35 19 L30 15.5 L25 19 L27 13 L22 9 H28 Z" fill="#ffd54a" />
      {gifts ? (
        <g>
          <rect x="1" y="72" width="14" height="10" rx="1" fill="#d94f5c" />
          <rect x="7" y="72" width="2" height="10" fill="#ffe9a8" />
          <rect x="45" y="70" width="13" height="12" rx="1" fill="#4a90d9" />
          <rect x="50" y="70" width="2" height="12" fill="#fff" />
        </g>
      ) : null}
    </svg>
  );
}
