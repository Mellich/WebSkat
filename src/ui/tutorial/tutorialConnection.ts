// The connection of a lesson's game: `ready` and `abort-game` go to the screen instead of the host,
// so the lesson decides what happens next (docs/plans/tutorial/08 §3). Everything else is forwarded.

import type { GameConnection } from '../../net';
import type { TableCommand } from '../../table';

export interface InterceptHandlers {
  /** Called instead of sending `ready`; null lets `ready` through (free play). */
  readonly onReady: (() => void) | null;
  /** Called instead of sending `abort-game`: the lesson starts again. */
  readonly onAbort: () => void;
}

export function withInterceptor(connection: GameConnection, handlers: InterceptHandlers): GameConnection {
  return {
    playerId: () => connection.playerId(),
    subscribe: (listener) => connection.subscribe(listener),
    leave: () => {
      connection.leave();
    },
    close: () => {
      connection.close();
    },
    send: (command: TableCommand) => {
      if (command.type === 'ready' && handlers.onReady !== null) {
        handlers.onReady();
        return;
      }
      if (command.type === 'abort-game') {
        handlers.onAbort();
        return;
      }
      connection.send(command);
    },
  };
}
