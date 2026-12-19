import { describe, expect, it } from 'vitest';
import { themeFor } from './season';

describe('themeFor', () => {
  it('is winter in December and classic in every other month when automatic', () => {
    for (let month = 0; month < 12; month++) {
      expect(themeFor('auto', new Date(2026, month, 15))).toBe(month === 11 ? 'winter' : 'classic');
    }
  });

  it('covers the first and the last day of December', () => {
    expect(themeFor('auto', new Date(2026, 11, 1, 0, 0, 0))).toBe('winter');
    expect(themeFor('auto', new Date(2026, 11, 31, 23, 59, 59))).toBe('winter');
    expect(themeFor('auto', new Date(2026, 10, 30, 23, 59, 59))).toBe('classic');
    expect(themeFor('auto', new Date(2027, 0, 1, 0, 0, 0))).toBe('classic');
  });

  it('keeps a forced theme in any month', () => {
    expect(themeFor('winter', new Date(2026, 6, 1))).toBe('winter');
    expect(themeFor('classic', new Date(2026, 11, 24))).toBe('classic');
  });
});
