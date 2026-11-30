// A lesson's game on this browser: the tutorial table, the normal GameScreen, and the coach, tips and
// hint on top (docs/plans/tutorial/08 §4). Mounted once per attempt; the screen re-keys it to restart.

import { useEffect, useMemo, useState } from 'react';
import { GameScreen } from '../game/GameScreen';
import { useT } from '../i18n';
import { LESSON_KEYS, type LessonId } from './lessonIds';
import { LESSONS } from './lessons';
import { CoachLayer } from './CoachLayer';
import { HintCardsProvider, type HintState } from './hintContext';
import type { TutorialRun } from './tutorialTable';
import { TutorialBar } from './TutorialBar';
import { withInterceptor } from './tutorialConnection';
import { SCENARIOS, type ScenarioId } from '../../table';
import type { CardId } from '../../engine';
import { useSession } from '../store/session';
import styles from './TutorialGame.module.css';

export interface TutorialGameProps {
  /** The started table of this attempt; null until it exists. */
  readonly run: TutorialRun | null;
  readonly lesson: LessonId;
  readonly scenario: ScenarioId;
  /** 'lesson': the coach is on and "Continue" ends the game for the lesson; 'end': the game is over;
   *  'free': random deals, no lesson coach (tips and hint stay). */
  readonly mode: 'lesson' | 'end' | 'free';
  readonly onFinished: () => void;
  readonly onRestart: () => void;
}

const NONE: readonly CardId[] = [];
const noop = (): void => {
  // the game is over: nothing to send on "ready"
};

export function TutorialGame({ run, lesson, scenario, mode, onFinished, onRestart }: TutorialGameProps) {
  const t = useT();
  const view = useSession((s) => s.view);
  const connection = useSession((s) => s.connection);
  const host = useSession((s) => s.host);
  const [coachOn, setCoachOn] = useState(true);
  const [hint, setHint] = useState<HintState | null>(null);

  // free play: random deals from now on; the human's "ready" starts the next game
  useEffect(() => {
    if (mode !== 'free' || run === null) return;
    run.enableRandomDeals();
    useSession.getState().connection?.send({ type: 'ready' });
  }, [mode, run]);

  const onReady = mode === 'lesson' ? onFinished : mode === 'end' ? noop : null;
  const wrapped = useMemo(
    () => (connection === null ? null : withInterceptor(connection, { onReady, onAbort: onRestart })),
    [connection, onReady, onRestart],
  );

  if (view === null || view.game === null || wrapped === null) {
    return <p className={styles.note}>{t('table.loading')}</p>;
  }
  const script = mode === 'free' ? null : SCENARIOS[scenario].script;
  const lessonData = mode === 'free' ? { ...LESSONS[lesson], coach: [] } : LESSONS[lesson];
  const hintCards = hint !== null && hint.seq === view.seq ? hint.cards : NONE;
  return (
    <div className={styles.screen}>
      <TutorialBar
        title={mode === 'free' ? t('tutorial.free.title') : t(LESSON_KEYS[lesson].title)}
        coachToggle={
          mode === 'lesson'
            ? {
                on: coachOn,
                onToggle: () => {
                  setCoachOn((on) => !on);
                },
              }
            : null
        }
      />
      <HintCardsProvider value={hintCards}>
        <CoachLayer
          lesson={lessonData}
          view={view}
          coach={mode === 'lesson' && coachOn}
          host={host}
          script={script}
          hint={hint}
          onHint={setHint}
        />
        <div className={styles.game}>
          <GameScreen key={view.game.number} view={view} game={view.game} connection={wrapped} />
        </div>
      </HintCardsProvider>
    </div>
  );
}
