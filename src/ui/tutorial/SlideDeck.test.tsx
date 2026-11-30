// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LESSONS } from './lessons';
import { SlideDeck } from './SlideDeck';
import type { Slide } from './lessonTypes';

afterEach(() => {
  cleanup();
});

const SLIDES: readonly Slide[] = LESSONS.basics.intro;

function renderDeck(slides: readonly Slide[] = SLIDES) {
  const onDone = vi.fn();
  const onClose = vi.fn();
  render(
    <SlideDeck slides={slides} lastLabel="tutorial.slides.finish" onDone={onDone} onClose={onClose} />,
  );
  return { onDone, onClose };
}

describe('SlideDeck', () => {
  it('shows the first slide with its progress, and no Back button', () => {
    renderDeck();
    expect(screen.getByRole('heading', { name: 'Welcome to Skat' })).toBeTruthy();
    expect(screen.getByText(`1 of ${String(SLIDES.length)}`)).toBeTruthy();
    expect(screen.queryByTestId('tutorial-slide-back')).toBeNull();
  });

  it('moves forward with Next and back with Back', () => {
    renderDeck();
    fireEvent.click(screen.getByTestId('tutorial-slide-next'));
    expect(screen.getByRole('heading', { name: '32 cards' })).toBeTruthy();
    fireEvent.click(screen.getByTestId('tutorial-slide-back'));
    expect(screen.getByRole('heading', { name: 'Welcome to Skat' })).toBeTruthy();
  });

  it('shows the last label on the last slide and calls onDone once', () => {
    const { onDone } = renderDeck(SLIDES.slice(0, 2));
    fireEvent.click(screen.getByTestId('tutorial-slide-next'));
    expect(screen.queryByTestId('tutorial-slide-next')).toBeNull();
    fireEvent.click(screen.getByTestId('tutorial-slide-done'));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('skips the explanation at once and closes with the × button', () => {
    const { onDone, onClose } = renderDeck();
    fireEvent.click(screen.getByTestId('tutorial-slide-skip'));
    expect(onDone).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId('dialog-close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('moves forward with the right arrow key', () => {
    renderDeck();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText(`2 of ${String(SLIDES.length)}`)).toBeTruthy();
  });

  it('draws one picture per card of a cards visual, labelled with the card name', () => {
    renderDeck(LESSONS.basics.intro.filter((s) => s.id === 'deck'));
    expect(screen.getAllByRole('img', { name: /of/ })).toHaveLength(8);
    expect(screen.getByRole('img', { name: 'Ace of clubs' })).toBeTruthy();
  });
});
