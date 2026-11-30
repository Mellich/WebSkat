// Starts a guided game: the tutorial table hosted by this browser on the in-memory network. Nothing is
// saved or advertised (docs/plans/tutorial/08 §2). The lesson's game is the only one in the session.

import { createHost, generateKey, normalizeKey, randomBytes, randomUint32, type Host } from '../../net';
import { createFakeNetwork } from '../../net/fake';
import { err, ok, type Result } from '../../engine';
import { setupFor, tutorialTable, TUTORIAL_BOT_SEED, type ScenarioId, type TableErrorCode } from '../../table';
import { useSession } from '../store/session';

export interface TutorialRun {
  readonly key: string;
  readonly host: Host;
  /** From now on the deals use random seeds (free play after the lesson). */
  enableRandomDeals(): void;
}

export function startTutorialTable(
  scenario: ScenarioId,
  humanName: string,
  tableName: string,
): Result<TutorialRun, TableErrorCode> {
  const key = normalizeKey(generateKey(randomBytes));
  const started = tutorialTable(setupFor(scenario, { key, tableName, humanName, now: Date.now() }));
  if (!started.ok) {
    return err(started.error.code, started.error.message);
  }
  let random = false;
  const host = createHost({
    transport: createFakeNetwork().transportFor('tutorial'),
    table: started.value,
    now: () => Date.now(),
    randomSeed: () => (random ? randomUint32() : TUTORIAL_BOT_SEED),
  });
  useSession.getState().attach({ key, connection: host.connection, host, cacheRecords: false });
  return ok({
    key,
    host,
    enableRandomDeals: () => {
      random = true;
    },
  });
}
