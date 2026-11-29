// @vitest-environment jsdom
// The phase panel lies over the felt and the status row; what the panel needs from the covered row moves into it.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameConnection } from '../../net';
import type { GameView } from '../../table';
import { useSettings } from '../store/settings';
import { GameScreen } from './GameScreen';
import { finishedGameFixture, tableViewFixture } from './viewFixtures';

function connection(): GameConnection {
  return { playerId: () => 'a', send: vi.fn(), subscribe: () => () => undefined, leave: vi.fn(), close: vi.fn() };
}

/** Anna (the viewer and host) won the bidding at 18 and decides about the Skat. */
function skatDecision(overrides: Partial<GameView> = {}): GameView {
  return finishedGameFixture({
    phase: 'skat-decision',
    turnId: 'a',
    pickedUpSkat: false,
    myHand: ['CJ', 'SJ'],
    handCounts: { a: 10, b: 10, c: 10 },
    legal: { canPickUp: true, canPlayHand: true },
    ...overrides,
  });
}

function renderGame(game: GameView) {
  return render(<GameScreen view={tableViewFixture(game)} game={game} connection={connection()} />);
}

beforeEach(() => {
  useSettings.getState().update({ language: 'en' });
});

afterEach(() => {
  cleanup();
});

describe('GameScreen trick hold', () => {
  const LAST = {
    leaderId: 'b', winnerId: 'a',
    plays: [{ playerId: 'b', card: 'C10' }, { playerId: 'c', card: 'C7' }, { playerId: 'a', card: 'CA' }],
  } as const;

  function playingGame(overrides: Partial<GameView> = {}): GameView {
    return finishedGameFixture({
      phase: 'playing',
      declaration: { kind: 'grand', hand: false, announce: 'none', ouvert: false },
      pickedUpSkat: true,
      turnId: 'a',
      myHand: ['HA', 'HK'],
      handCounts: { a: 2, b: 1, c: 1 },
      trick: { leaderId: 'b', plays: [{ playerId: 'b', card: 'S7' }] },
      legal: { playableCards: ['HA', 'HK'] },
      ...overrides,
    });
  }

  function shownCardCount(): number {
    return document.querySelectorAll('[data-testid="trick-area"] [data-player-name]').length;
  }

  it('lets the viewer play while a finished trick is still shown and removes it from the table', () => {
    useSettings.getState().update({ trickDisplayMs: 4000 });
    const send = vi.fn();
    const conn: GameConnection = { playerId: () => 'a', send, subscribe: () => () => undefined, leave: vi.fn(), close: vi.fn() };
    const before = playingGame();
    const held = playingGame({ lastTrick: LAST });
    const { rerender } = render(<GameScreen view={tableViewFixture(before)} game={before} connection={conn} />);
    rerender(<GameScreen view={tableViewFixture(held)} game={held} connection={conn} />);
    expect(screen.getByTestId('trick-dismiss')).toBeTruthy();
    expect(screen.getByTestId('status-line').textContent).toContain('Your turn');
    expect(screen.getByTestId('hand-card-HA').getAttribute('disabled')).toBeNull();
    fireEvent.click(screen.getByTestId('hand-card-HA'));
    expect(send).toHaveBeenCalledWith({ type: 'game', action: { type: 'play', card: 'HA' } });
    expect(screen.queryByTestId('trick-dismiss')).toBeNull();
    expect(shownCardCount()).toBe(1);
  });

  it('keeps the hand paused while a finished trick is shown and it is not the viewer\u2019s turn', () => {
    useSettings.getState().update({ trickDisplayMs: 4000 });
    const before = playingGame({ turnId: 'b', legal: {} });
    const held = playingGame({ turnId: 'b', lastTrick: LAST, legal: {} });
    const { rerender } = renderGame(before);
    rerender(<GameScreen view={tableViewFixture(held)} game={held} connection={connection()} />);
    expect(screen.getByTestId('status-line').textContent).toContain('Anna takes the trick');
    expect(screen.getByTestId('hand-card-HA').getAttribute('disabled')).not.toBeNull();
  });
});

describe('GameScreen phase panel', () => {
  it('covers the status area and shows the declarer line in the panel', () => {
    renderGame(skatDecision());
    expect(screen.getByTestId('panel-summary').textContent).toBe('Anna won the bidding at 18');
    expect(screen.getByTestId('pickup')).toBeTruthy();
    const status = screen.getByTestId('status-line');
    expect(status.getAttribute('aria-live')).toBeNull();
    expect(status.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(screen.queryByTestId('bid-bubble-bottom')).toBeNull();
  });

  it('moves the reconnect wait, the Bock line and the host Abort button into the panel', () => {
    renderGame(skatDecision({ turnId: 'b', waitingFor: 'b', bock: true, legal: {} }));
    expect(screen.getByTestId('panel-status').textContent).toBe('Waiting for Ben to reconnect…');
    expect(screen.getByTestId('panel-bock').textContent).toContain('Bock game');
    const abort = screen.getAllByTestId('abort-game');
    expect(abort).toHaveLength(1);
    expect(screen.getByTestId('panel-info').contains(abort[0] ?? null)).toBe(true);
  });

  it('keeps the status row visible and live while the cards are played', () => {
    renderGame(skatDecision({
      phase: 'playing',
      declaration: { kind: 'grand', hand: false, announce: 'none', ouvert: false },
      pickedUpSkat: true,
      waitingFor: 'b',
      turnId: 'b',
      legal: {},
    }));
    expect(screen.queryByTestId('phase-panel')).toBeNull();
    const status = screen.getByTestId('status-line');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.closest('[aria-hidden="true"]')).toBeNull();
    expect(status.contains(screen.getByTestId('abort-game'))).toBe(true);
  });

  it('draws the stamped logo and the Skat on the felt', () => {
    renderGame(finishedGameFixture({ phase: 'bidding', turnId: 'b', declarerId: null, bid: null, legal: {} }));
    const felt = screen.getByTestId('felt');
    expect(felt.contains(screen.getByTestId('felt-stamp'))).toBe(true);
    expect(felt.contains(screen.getByTestId('skat-pile'))).toBe(true);
    expect(screen.getByTestId('felt-stamp').getAttribute('aria-hidden')).toBe('true');
  });
});
