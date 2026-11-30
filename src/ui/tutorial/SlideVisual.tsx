// The picture of one lesson slide (docs/plans/tutorial/07 §3). Every number comes from the engine.

import {
  ALL_CARDS,
  assertNever,
  BID_VALUES,
  cardPoints,
  type CardId,
  type Declaration,
  GRAND_BASE,
  nullValue,
  rankOf,
  SUIT_BASE,
  sumPoints,
  type Suit,
} from '../../engine';
import { Card } from '../components/Card';
import { cardName, declarationLabel, RANK_KEYS } from '../game/labels';
import { useT } from '../i18n';
import type { SlideVisual as Visual } from './lessonTypes';
import styles from './SlideVisual.module.css';

export interface SlideVisualProps {
  readonly visual: Visual;
}

/** Card points table: the eight ranks of one suit, with the total of all 32 cards. */
const POINT_ROWS: readonly CardId[] = ['SA', 'S10', 'SK', 'SQ', 'SJ', 'S9', 'S8', 'S7'];
const SUITS: readonly Suit[] = ['C', 'S', 'H', 'D'];
const NULL_VARIANTS: readonly { readonly hand: boolean; readonly ouvert: boolean }[] = [
  { hand: false, ouvert: false },
  { hand: true, ouvert: false },
  { hand: false, ouvert: true },
  { hand: true, ouvert: true },
];

export function SlideVisual({ visual }: SlideVisualProps) {
  const t = useT();
  switch (visual.kind) {
    case 'cards':
      return (
        <div className={styles.cards}>
          {visual.cards.map((card, i) => (
            <Card
              key={`${card}-${String(i)}`}
              id={card}
              size="trick"
              label={cardName(card, t)}
              state={visual.dim?.includes(card) === true ? 'disabled' : 'normal'}
            />
          ))}
        </div>
      );
    case 'trick':
      return (
        <div className={styles.trick}>
          {visual.cards.map((card, i) => (
            <div key={card} className={styles.trickSlot}>
              <Card id={card} size="trick" label={cardName(card, t)} state={i === visual.winner ? 'highlight' : 'normal'} />
              {i === visual.winner ? <span className={styles.caption}>{t('tutorial.visual.wins')}</span> : null}
            </div>
          ))}
        </div>
      );
    case 'points':
      return (
        <table className={styles.table}>
          <thead>
            <tr>
              <th />
              <th>{t('tutorial.visual.points')}</th>
            </tr>
          </thead>
          <tbody>
            {POINT_ROWS.map((card) => (
              <tr key={card}>
                <td>{t(RANK_KEYS[rankOf(card)])}</td>
                <td>{String(cardPoints(card))}</td>
              </tr>
            ))}
            <tr className={styles.total}>
              <td>{t('tutorial.visual.total')}</td>
              <td>{String(sumPoints(ALL_CARDS))}</td>
            </tr>
          </tbody>
        </table>
      );
    case 'values':
      return (
        <table className={styles.table}>
          <thead>
            <tr>
              <th />
              <th>{t('tutorial.visual.value')}</th>
            </tr>
          </thead>
          <tbody>
            {SUITS.map((suit) => (
              <tr key={suit}>
                <td>{declarationLabel(trump(suit), t)}</td>
                <td>{String(SUIT_BASE[suit])}</td>
              </tr>
            ))}
            <tr>
              <td>{declarationLabel(grand(), t)}</td>
              <td>{String(GRAND_BASE)}</td>
            </tr>
            {NULL_VARIANTS.map((variant) => (
              <tr key={`null-${String(variant.hand)}-${String(variant.ouvert)}`}>
                <td>{declarationLabel({ kind: 'null', ...variant }, t)}</td>
                <td>{String(nullValue(variant))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    case 'bids':
      return <p className={styles.bids}>{BID_VALUES.slice(0, 12).join(' · ')}</p>;
    case 'roles':
      return <RolesPicture />;
    default:
      return assertNever(visual);
  }
}

function trump(suit: Suit): Declaration {
  return { kind: 'suit', trump: suit, hand: false, announce: 'none', ouvert: false };
}

function grand(): Declaration {
  return { kind: 'grand', hand: false, announce: 'none', ouvert: false };
}

/** Four labelled seats around a square, with the clockwise order (pure CSS). */
function RolesPicture() {
  const t = useT();
  return (
    <div className={styles.roles}>
      <span className={styles.top}>{t('role.middlehand')}</span>
      <span className={styles.left}>{t('role.forehand')}</span>
      <span className={styles.felt} aria-hidden="true">→</span>
      <span className={styles.right}>{t('role.hindhand')}</span>
      <span className={styles.bottom}>{t('role.dealer')}</span>
    </div>
  );
}
