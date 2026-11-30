// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useSettings } from '../store/settings';
import { TutorialPicker } from './TutorialPicker';

afterEach(() => {
  cleanup();
  window.location.hash = '';
});

function basicsSwitch(): HTMLInputElement {
  return screen.getByTestId<HTMLInputElement>('tutorial-basics-first');
}

describe('TutorialPicker', () => {
  it('shows one tile per lesson of the picker', () => {
    useSettings.setState({ tutorialSeen: false });
    render(<TutorialPicker />);
    for (const id of ['basics', 'suit', 'grand', 'null', 'defense']) {
      expect(screen.getByTestId(`lesson-${id}`)).toBeTruthy();
    }
    expect(screen.getByTestId('lesson-scoring')).toBeTruthy();
  });

  it('starts a game lesson with the basics first while the switch is on', () => {
    useSettings.setState({ tutorialSeen: false });
    render(<TutorialPicker />);
    expect(basicsSwitch().checked).toBe(true);
    fireEvent.click(screen.getByTestId('lesson-suit'));
    expect(window.location.hash).toBe('#/tutorial/suit?basics=1');
  });

  it('starts the lesson directly when the switch is off', () => {
    useSettings.setState({ tutorialSeen: false });
    render(<TutorialPicker />);
    fireEvent.click(basicsSwitch());
    fireEvent.click(screen.getByTestId('lesson-suit'));
    expect(window.location.hash).toBe('#/tutorial/suit');
  });

  it('never adds the basics to the basics lesson', () => {
    useSettings.setState({ tutorialSeen: false });
    render(<TutorialPicker />);
    fireEvent.click(screen.getByTestId('lesson-basics'));
    expect(window.location.hash).toBe('#/tutorial/basics');
  });

  it('starts with the switch off once a lesson was finished', () => {
    useSettings.setState({ tutorialSeen: true });
    render(<TutorialPicker />);
    expect(basicsSwitch().checked).toBe(false);
  });
});
