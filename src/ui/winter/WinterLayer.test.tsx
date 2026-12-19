// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSettings } from '../store/settings';
import { FLAKE_COUNT, flakeAt } from './SnowFall';
import { WinterLayer } from './WinterLayer';

beforeEach(() => {
  useSettings.getState().update({ theme: 'winter', snow: true });
});

afterEach(cleanup);

describe('WinterLayer', () => {
  it('sets the theme on the page and snows in the winter theme', () => {
    render(<WinterLayer />);
    expect(document.documentElement.dataset.theme).toBe('winter');
    expect(screen.getByTestId('snowfall').childElementCount).toBe(FLAKE_COUNT);
    expect(screen.getByTestId('snow-drift')).toBeTruthy();
  });

  it('shows no snow when it is switched off, but keeps the theme', () => {
    useSettings.getState().update({ snow: false });
    render(<WinterLayer />);
    expect(screen.queryByTestId('snowfall')).toBeNull();
    expect(screen.getByTestId('snow-drift')).toBeTruthy();
  });

  it('renders nothing in the classic theme and marks the page classic', () => {
    useSettings.getState().update({ theme: 'classic' });
    render(<WinterLayer />);
    expect(document.documentElement.dataset.theme).toBe('classic');
    expect(screen.queryByTestId('snowfall')).toBeNull();
    expect(screen.queryByTestId('snow-drift')).toBeNull();
  });

  it('removes the theme attribute when it unmounts', () => {
    const { unmount } = render(<WinterLayer />);
    unmount();
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });
});

describe('flakeAt', () => {
  it('is deterministic and keeps every flake on the screen and slow', () => {
    for (let i = 0; i < FLAKE_COUNT; i++) {
      const f = flakeAt(i);
      expect(flakeAt(i)).toEqual(f);
      expect(f.left).toBeGreaterThanOrEqual(0);
      expect(f.left).toBeLessThanOrEqual(100);
      expect(f.size).toBeLessThanOrEqual(8);
      expect(f.duration).toBeGreaterThanOrEqual(14);
      expect(f.opacity).toBeLessThanOrEqual(0.8);
    }
  });
});

describe('WinterLayer with the automatic theme', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is winter in December', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 20, 12), toFake: ['Date'] });
    useSettings.getState().update({ theme: 'auto' });
    render(<WinterLayer />);
    expect(document.documentElement.dataset.theme).toBe('winter');
    expect(screen.getByTestId('snowfall')).toBeTruthy();
  });

  it('is the tavern look in any other month', () => {
    vi.useFakeTimers({ now: new Date(2026, 6, 20, 12), toFake: ['Date'] });
    useSettings.getState().update({ theme: 'auto' });
    render(<WinterLayer />);
    expect(document.documentElement.dataset.theme).toBe('classic');
    expect(screen.queryByTestId('snowfall')).toBeNull();
  });
});
