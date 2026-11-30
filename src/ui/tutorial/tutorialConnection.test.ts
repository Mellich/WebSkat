import { describe, expect, it, vi } from 'vitest';
import type { GameConnection } from '../../net';
import type { TableCommand } from '../../table';
import { withInterceptor } from './tutorialConnection';

function fakeConnection() {
  const send = vi.fn<(command: TableCommand) => void>();
  const leave = vi.fn();
  const close = vi.fn();
  const connection: GameConnection = {
    playerId: () => 'you',
    send,
    subscribe: () => () => undefined,
    leave,
    close,
  };
  return { connection, send, leave, close };
}

const READY: TableCommand = { type: 'ready' };
const ABORT: TableCommand = { type: 'abort-game' };
const PASS: TableCommand = { type: 'game', action: { type: 'pass' } };

describe('withInterceptor', () => {
  it('calls onReady for ready and does not forward it', () => {
    const { connection, send } = fakeConnection();
    const onReady = vi.fn();
    withInterceptor(connection, { onReady, onAbort: () => undefined }).send(READY);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(send).not.toHaveBeenCalled();
  });

  it('forwards ready when onReady is null (free play)', () => {
    const { connection, send } = fakeConnection();
    withInterceptor(connection, { onReady: null, onAbort: () => undefined }).send(READY);
    expect(send).toHaveBeenCalledWith(READY);
  });

  it('calls onAbort for abort-game and does not forward it', () => {
    const { connection, send } = fakeConnection();
    const onAbort = vi.fn();
    withInterceptor(connection, { onReady: null, onAbort }).send(ABORT);
    expect(onAbort).toHaveBeenCalledTimes(1);
    expect(send).not.toHaveBeenCalled();
  });

  it('forwards game commands unchanged', () => {
    const { connection, send } = fakeConnection();
    withInterceptor(connection, { onReady: () => undefined, onAbort: () => undefined }).send(PASS);
    expect(send).toHaveBeenCalledWith(PASS);
  });

  it('delegates the player id, leave and close', () => {
    const { connection, leave, close } = fakeConnection();
    const wrapped = withInterceptor(connection, { onReady: null, onAbort: () => undefined });
    expect(wrapped.playerId()).toBe('you');
    wrapped.leave();
    wrapped.close();
    expect(leave).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledTimes(1);
  });
});
