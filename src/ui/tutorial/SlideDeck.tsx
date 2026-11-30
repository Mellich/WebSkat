// The slides of a lesson, one at a time, in the shared Dialog (docs/plans/tutorial/07 §2).

import { useEffect, useState } from 'react';
import { Dialog } from '../components/Dialog';
import { useT } from '../i18n';
import type { TranslationKey } from '../i18n/en';
import { Quiz } from './Quiz';
import { SlideVisual } from './SlideVisual';
import type { Slide } from './lessonTypes';
import styles from './SlideDeck.module.css';

export interface SlideDeckProps {
  readonly slides: readonly Slide[];
  readonly lastLabel: TranslationKey; // 'tutorial.slides.startGame' or 'tutorial.slides.finish'
  readonly onDone: () => void; // after the last slide, or at once by "Skip"
  readonly onClose: () => void; // × or Esc: leave the slides
}

/** Keys that type into a form field: arrows keep their normal meaning there. */
function isFormField(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

export function SlideDeck({ slides, lastLabel, onDone, onClose }: SlideDeckProps) {
  const t = useT();
  const [index, setIndex] = useState(0);
  const last = slides.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isFormField(e.target)) return;
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, last));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [last]);

  const slide = slides[Math.min(index, last)];
  if (slide === undefined) return null;
  const isLast = index >= last;

  return (
    <Dialog title={t(slide.title)} size="md" testId="tutorial-slides" onClose={onClose}>
      {/* keyed by slide: a new slide starts with a fresh quiz */}
      <div key={slide.id} className={styles.body}>
        <p className={styles.text}>{t(slide.body)}</p>
        {slide.visual === undefined ? null : <SlideVisual visual={slide.visual} />}
        {slide.quiz === undefined ? null : <Quiz question={slide.quiz} />}
      </div>
      <footer className={styles.footer}>
        {index === 0 ? (
          <span />
        ) : (
          <button
            type="button"
            data-testid="tutorial-slide-back"
            onClick={() => {
              setIndex((i) => Math.max(i - 1, 0));
            }}
          >
            {t('tutorial.slides.back')}
          </button>
        )}
        <span className={styles.progress} aria-live="polite">
          {t('tutorial.slides.progress', { n: index + 1, total: slides.length })}
        </span>
        {isLast ? (
          <button type="button" className={styles.primary} data-testid="tutorial-slide-done" onClick={onDone}>
            {t(lastLabel)}
          </button>
        ) : (
          <button
            type="button"
            className={styles.primary}
            data-testid="tutorial-slide-next"
            onClick={() => {
              setIndex((i) => Math.min(i + 1, last));
            }}
          >
            {t('tutorial.slides.next')}
          </button>
        )}
      </footer>
      <button type="button" className={styles.skip} data-testid="tutorial-slide-skip" onClick={onDone}>
        {t('tutorial.slides.skip')}
      </button>
    </Dialog>
  );
}
