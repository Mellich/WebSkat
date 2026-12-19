import { describe, expect, it } from 'vitest';
import { defaultSettings, loadSettings, saveSettings } from './settings';
import { clearSession, loadSession, saveSession } from './session';

/** In-memory stand-in for localStorage. */
function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
    raw: (key: string) => data.get(key),
  };
}

describe('settings persistence', () => {
  it('uses German for German browsers and English otherwise', () => {
    expect(defaultSettings('de-AT').language).toBe('de');
    expect(defaultSettings('en-US').language).toBe('en');
    expect(defaultSettings('fr-FR').language).toBe('en');
  });

  it('returns the defaults when nothing is stored', () => {
    expect(loadSettings(memoryStorage(), 'en-GB')).toEqual(defaultSettings('en-GB'));
  });

  it('migrates the old bot delay setting to trick display time', () => {
    const old = { ...defaultSettings('en'), trickDisplayMs: undefined, botDelayMs: 1000 };
    expect(loadSettings(memoryStorage({ 'webskat.settings': JSON.stringify(old) }), 'en').trickDisplayMs).toBe(1000);
    const withoutValue = { ...defaultSettings('en'), trickDisplayMs: undefined };
    expect(loadSettings(memoryStorage({ 'webskat.settings': JSON.stringify(withoutValue) }), 'en').trickDisplayMs).toBe(600);
  });

  it('defaults the bid bubble time to 1 s and keeps a stored choice', () => {
    expect(defaultSettings('en').bidBubbleMs).toBe(1000);
    const old = { ...defaultSettings('en'), bidBubbleMs: undefined };
    expect(loadSettings(memoryStorage({ 'webskat.settings': JSON.stringify(old) }), 'en').bidBubbleMs).toBe(1000);
    const storage = memoryStorage();
    saveSettings(storage, { ...defaultSettings('en'), bidBubbleMs: 2000 });
    expect(loadSettings(storage, 'en').bidBubbleMs).toBe(2000);
  });

  it('defaults tutorialSeen to false and keeps a stored true', () => {
    expect(loadSettings(memoryStorage({}), 'en').tutorialSeen).toBe(false);
    const old = { name: 'Anna', language: 'en', cardBack: 2, confirmPlay: 'auto', scoring: 'standard' };
    expect(loadSettings(memoryStorage({ 'webskat.settings': JSON.stringify(old) }), 'en').tutorialSeen).toBe(false);
    const seen = { ...old, tutorialSeen: true };
    expect(loadSettings(memoryStorage({ 'webskat.settings': JSON.stringify(seen) }), 'en').tutorialSeen).toBe(true);
  });

  it('keeps any duration between 0 and 5 s and falls back outside the range', () => {
    const storage = memoryStorage();
    saveSettings(storage, { ...defaultSettings('en'), trickDisplayMs: 4600, bidBubbleMs: 5000 });
    const loaded = loadSettings(storage, 'en');
    expect(loaded.trickDisplayMs).toBe(4600);
    expect(loaded.bidBubbleMs).toBe(5000);
    const outside = memoryStorage({ 'webskat.settings': JSON.stringify({ ...defaultSettings('en'), trickDisplayMs: 6000 }) });
    expect(loadSettings(outside, 'en').trickDisplayMs).toBe(600);
  });

  it('uses standard scoring by default', () => {
    expect(defaultSettings('en').scoring).toBe('standard');
  });

  it('round-trips valid settings', () => {
    const storage = memoryStorage();
    const settings = { ...defaultSettings('en'), name: 'Anna', cardBack: 3 as const, scoring: 'seeger' as const };
    saveSettings(storage, settings);
    expect(loadSettings(storage, 'en')).toEqual(settings);
  });

  it.each([
    ['not JSON', '{nope'],
    ['an unknown language', JSON.stringify({ ...defaultSettings('en'), language: 'fr' })],
    ['a card back out of range', JSON.stringify({ ...defaultSettings('en'), cardBack: 7 })],
    ['a name that is too long', JSON.stringify({ ...defaultSettings('en'), name: 'x'.repeat(21) })],
  ])('falls back to the defaults for %s', (_name, raw) => {
    expect(loadSettings(memoryStorage({ 'webskat.settings': raw }), 'de')).toEqual(defaultSettings('de'));
  });

  it('ignores the removed reducedMotion field of old settings', () => {
    const old = { ...defaultSettings('en'), name: 'Anna', reducedMotion: 'on' };
    const loaded = loadSettings(memoryStorage({ 'webskat.settings': JSON.stringify(old) }), 'en');
    expect(loaded).toEqual({ ...defaultSettings('en'), name: 'Anna' });
    expect('reducedMotion' in loaded).toBe(false);
  });
});

describe('session persistence', () => {
  const session = { key: 'ABCD-EFGH', name: 'Anna', token: 'a'.repeat(32) };

  it('stores and loads the seat session', () => {
    const storage = memoryStorage();
    saveSession(storage, session);
    expect(loadSession(storage)).toEqual(session);
  });

  it('clears the session', () => {
    const storage = memoryStorage();
    saveSession(storage, session);
    clearSession(storage);
    expect(loadSession(storage)).toBeNull();
  });

  it.each([
    ['a malformed token', { ...session, token: 'not-a-token' }],
    ['a missing name', { key: session.key, token: session.token }],
  ])('ignores a stored session with %s', (_name, value) => {
    expect(loadSession(memoryStorage({ 'webskat.session': JSON.stringify(value) }))).toBeNull();
  });
});

describe('theme settings', () => {
  it('defaults to the automatic theme with snow, also for settings stored before the theme existed', () => {
    expect(defaultSettings('en')).toMatchObject({ theme: 'auto', snow: true });
    const old = { ...defaultSettings('en'), theme: undefined, snow: undefined };
    const storage = memoryStorage();
    storage.setItem('webskat.settings', JSON.stringify(old));
    expect(loadSettings(storage, 'en')).toMatchObject({ theme: 'auto', snow: true });
  });

  it('keeps a stored classic theme and rejects an unknown one', () => {
    const storage = memoryStorage();
    saveSettings(storage, { ...defaultSettings('en'), theme: 'classic', snow: false });
    expect(loadSettings(storage, 'en')).toMatchObject({ theme: 'classic', snow: false });
    storage.setItem('webskat.settings', JSON.stringify({ ...defaultSettings('en'), theme: 'summer' }));
    expect(loadSettings(storage, 'en')).toEqual(defaultSettings('en'));
  });
});
