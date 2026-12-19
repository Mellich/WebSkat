// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useSettings } from '../store/settings';
import { SettingsDialog } from './SettingsDialog';

const TIMING_IDS = ['setting-trick-display', 'setting-bid-bubble'] as const;

beforeEach(() => {
  useSettings.getState().update({ language: 'en', trickDisplayMs: 600, bidBubbleMs: 1000 });
});

afterEach(cleanup);

describe('SettingsDialog timing sliders', () => {
  it('renders both timing settings as sliders from 0 to 5 s in 0.2 s steps', () => {
    render(<SettingsDialog onClose={() => undefined} />);
    for (const id of TIMING_IDS) {
      const slider = screen.getByTestId(id);
      expect(slider.getAttribute('type')).toBe('range');
      expect(slider.getAttribute('min')).toBe('0');
      expect(slider.getAttribute('max')).toBe('5000');
      expect(slider.getAttribute('step')).toBe('200');
    }
  });

  it('shows the chosen duration, Off at 0, and saves changes at once', () => {
    useSettings.getState().update({ bidBubbleMs: 0 });
    render(<SettingsDialog onClose={() => undefined} />);
    expect(screen.getByText('0.6 s')).toBeTruthy();
    expect(screen.getByText('Off')).toBeTruthy();
    fireEvent.change(screen.getByTestId('setting-trick-display'), { target: { value: '4600' } });
    expect(useSettings.getState().trickDisplayMs).toBe(4600);
    expect(screen.getByText('4.6 s')).toBeTruthy();
  });

  it('formats the duration for German with a decimal comma and Aus at 0', () => {
    useSettings.getState().update({ language: 'de', bidBubbleMs: 0 });
    render(<SettingsDialog onClose={() => undefined} />);
    expect(screen.getByText('0,6 s')).toBeTruthy();
    expect(screen.getByText('Aus')).toBeTruthy();
    fireEvent.change(screen.getByTestId('setting-bid-bubble'), { target: { value: '2400' } });
    expect(useSettings.getState().bidBubbleMs).toBe(2400);
    expect(screen.getByText('2,4 s')).toBeTruthy();
  });
});

describe('SettingsDialog theme', () => {
  it('switches between the tavern and the winter look and saves at once', () => {
    useSettings.getState().update({ theme: 'winter', snow: true });
    render(<SettingsDialog onClose={() => undefined} />);
    expect(screen.getByTestId('setting-snow')).toBeTruthy();
    fireEvent.click(screen.getByText('Tavern'));
    expect(useSettings.getState().theme).toBe('classic');
    expect(screen.queryByTestId('setting-snow')).toBeNull();
    fireEvent.click(screen.getByText('Winter'));
    expect(useSettings.getState().theme).toBe('winter');
  });

  it('turns the snow off', () => {
    useSettings.getState().update({ theme: 'winter', snow: true });
    render(<SettingsDialog onClose={() => undefined} />);
    fireEvent.click(screen.getByTestId('setting-snow'));
    expect(useSettings.getState().snow).toBe(false);
  });
});

describe('SettingsDialog automatic theme', () => {
  it('offers Automatic, explains it and saves it', () => {
    useSettings.getState().update({ theme: 'classic' });
    render(<SettingsDialog onClose={() => undefined} />);
    fireEvent.click(screen.getByText('Automatic'));
    expect(useSettings.getState().theme).toBe('auto');
    expect(screen.getByText(/winter look in December/)).toBeTruthy();
  });
});
