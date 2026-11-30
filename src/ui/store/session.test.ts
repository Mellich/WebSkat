// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createFakeNetwork } from '../../net/fake';
import { createHost } from '../../net/host';
import { createClient } from '../../net/client';
import { LEAVE_CLOSE_DELAY_MS } from '../../net/constants';
import { createTable } from '../../table';
import type { ConnectionEvent, GameConnection } from '../../net';
import { useSession } from './session';

const KEY = 'ABCD-EFGH';

function hostOnNetwork() {
  const net = createFakeNetwork();
  const table = createTable({ key: KEY, name: 'Friday', isPublic: false, hostId: 'host', hostName: 'Host', maxSeats: 3 });
  const host = createHost({ transport: net.transportFor('H'), table, now: () => 0, randomSeed: () => 1 });
  return { net, host };
}

describe('session store', () => {
  it('shows the host view as soon as a connection is attached', () => {
    const { host } = hostOnNetwork();
    useSession.getState().attach({ key: KEY, connection: host.connection, host });
    const state = useSession.getState();
    expect(state.key).toBe(KEY);
    expect(state.status).toBe('connected');
    expect(state.view?.table.name).toBe('Friday');
    state.detach();
  });

  it('turns a host error into a toast', () => {
    const { host } = hostOnNetwork();
    useSession.getState().attach({ key: KEY, connection: host.connection, host });
    expect(useSession.getState().toasts).toEqual([]);
    host.connection.send({ type: 'kick', playerId: 'nobody' });
    const kinds = useSession.getState().toasts.map((t) => t.kind);
    expect(kinds).toEqual(['error']);
    useSession.getState().detach();
  });

  it('closes the connection and forgets the table on detach', () => {
    const { net, host } = hostOnNetwork();
    const client = createClient({ transport: net.transportFor('C'), key: KEY, name: 'Anna', onToken: () => undefined });
    useSession.getState().attach({ key: KEY, connection: client });
    net.flush();
    expect(useSession.getState().status).toBe('connected');
    expect(useSession.getState().view?.table.name).toBe('Friday');
    useSession.getState().detach();
    const state = useSession.getState();
    expect(state.key).toBeNull();
    expect(state.connection).toBeNull();
    expect(state.view).toBeNull();
    host.stop();
  });

  it('tells the host when leaving, so the seat is removed', () => {
    vi.useFakeTimers();
    const { net, host } = hostOnNetwork();
    const client = createClient({ transport: net.transportFor('C'), key: KEY, name: 'Anna', onToken: () => undefined });
    useSession.getState().attach({ key: KEY, connection: client });
    net.flush();
    expect(host.getState().players).toHaveLength(2);
    useSession.getState().detach('leave');
    net.flush();
    expect(host.getState().players.map((p) => p.name)).toEqual(['Host']);
    vi.advanceTimersByTime(LEAVE_CLOSE_DELAY_MS);
    vi.useRealTimers();
    host.stop();
  });

  describe('cacheRecords', () => {
    /** A connection that lets the test push events to the store. */
    function recordingConnection(): { connection: GameConnection; push: (e: ConnectionEvent) => void } {
      let listener: ((e: ConnectionEvent) => void) | null = null;
      const connection: GameConnection = {
        playerId: () => 'you',
        send: () => undefined,
        subscribe: (l) => {
          listener = l;
          return () => undefined;
        },
        leave: () => undefined,
        close: () => undefined,
      };
      return {
        connection,
        push: (e) => {
          listener?.(e);
        },
      };
    }

    it('writes received records to localStorage by default', () => {
      window.localStorage.clear();
      const { connection, push } = recordingConnection();
      useSession.getState().attach({ key: KEY, connection });
      push({ t: 'records', records: [] });
      expect(window.localStorage.getItem(`webskat.records.${KEY}`)).not.toBeNull();
      useSession.getState().detach();
    });

    it('keeps records out of localStorage when cacheRecords is off', () => {
      window.localStorage.clear();
      const { connection, push } = recordingConnection();
      useSession.getState().attach({ key: KEY, connection, cacheRecords: false });
      push({ t: 'records', records: [] });
      expect(window.localStorage.getItem(`webskat.records.${KEY}`)).toBeNull();
      useSession.getState().detach();
    });
  });
});
