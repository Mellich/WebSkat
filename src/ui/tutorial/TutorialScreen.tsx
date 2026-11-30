// #/tutorial/<lesson>: the slides of the lesson, then the guided game, the lesson end and free play
// (docs/plans/tutorial/08 §4).

import { useCallback, useEffect, useRef, useState } from 'react';
import type { TableView } from '../../table';
import { translateNow, useT } from '../i18n';
import { navigate, tutorialHash } from '../router';
import { useSession } from '../store/session';
import { useSettings } from '../store/settings';
import { LESSON_KEYS, type LessonId } from './lessonIds';
import { LESSONS } from './lessons';
import { LessonEndDialog } from './LessonEndDialog';
import { SlideDeck } from './SlideDeck';
import { TutorialGame } from './TutorialGame';
import type { CoachContext } from './lessonTypes';
import { iWon, playedResult } from './triggers';
import { startTutorialTable, type TutorialRun } from './tutorialTable';
import styles from './TutorialScreen.module.css';

export interface TutorialScreenProps {
  readonly lesson: LessonId;
  readonly basics: boolean; // the basics slides come first
}

type Phase = 'slides' | 'game' | 'end' | 'free';

/** Whether the player won the played game of the view; null while the game is not finished. */
function wonIn(view: TableView | null): boolean | null {
  if (view === null || view.game === null) return null;
  const ctx: CoachContext = { view, game: view.game, me: view.you.id };
  return playedResult(ctx) === null ? null : iWon(ctx);
}

export function TutorialScreen({ lesson, basics }: TutorialScreenProps) {
  const t = useT();
  const update = useSettings((s) => s.update);
  const view = useSession((s) => s.view);
  const data = LESSONS[lesson];
  const scenario = data.scenario;
  const slides = basics && lesson !== 'basics' ? [...LESSONS.basics.intro, ...data.intro] : data.intro;
  const [phase, setPhase] = useState<Phase>('slides');
  // a new attempt is a new table: the game is re-keyed, so the coach starts again
  const [attempt, setAttempt] = useState(0);
  const [run, setRun] = useState<TutorialRun | null>(null);
  const liveRun = useRef<TutorialRun | null>(null);

  // leaving the screen stops this lesson's table; a screen that never started one touches nothing
  useEffect(
    () => () => {
      if (liveRun.current !== null) useSession.getState().detach();
    },
    [],
  );

  /** A new attempt of the game: a fresh table, the coach from the start. */
  const startAttempt = useCallback(() => {
    if (scenario === null) return;
    const started = startTutorialTable(scenario, translateNow('tutorial.you'), translateNow('tutorial.tableName'));
    if (!started.ok) {
      useSession.getState().toast(started.error.message, 'error');
      return;
    }
    liveRun.current = started.value;
    setRun(started.value);
    setAttempt((a) => a + 1);
    setPhase('game');
  }, [scenario]);

  const leave = useCallback(() => {
    navigate(tutorialHash());
  }, []);
  const gameOver = useCallback(() => {
    setPhase('end');
    update({ tutorialSeen: true });
  }, [update]);
  const toFree = useCallback(() => {
    setPhase('free');
  }, []);
  const repeat = useCallback(() => {
    if (scenario === null) setPhase('slides');
    else startAttempt();
  }, [scenario, startAttempt]);

  const finishSlides = () => {
    if (scenario !== null) {
      startAttempt();
      return;
    }
    update({ tutorialSeen: true });
    setPhase('end');
  };

  const endDialog =
    phase === 'end' ? (
      <LessonEndDialog lesson={lesson} won={wonIn(view)} onRepeat={repeat} onFree={toFree} onClose={leave} />
    ) : null;

  if (scenario !== null && phase !== 'slides') {
    return (
      <>
        <TutorialGame
          key={attempt}
          run={run}
          lesson={lesson}
          scenario={scenario}
          mode={phase === 'game' ? 'lesson' : phase}
          onFinished={gameOver}
          onRestart={startAttempt}
        />
        {endDialog}
      </>
    );
  }

  return (
    <main className={styles.screen}>
      <h1>{t(LESSON_KEYS[lesson].title)}</h1>
      {phase === 'slides' ? (
        <SlideDeck
          slides={slides}
          lastLabel={scenario === null ? 'tutorial.slides.finish' : 'tutorial.slides.startGame'}
          onDone={finishSlides}
          onClose={leave}
        />
      ) : null}
      {endDialog}
    </main>
  );
}
