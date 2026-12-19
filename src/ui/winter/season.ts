// Which look the app has: the setting `auto` gives the winter theme in December (local time) and the
// tavern look in every other month; `classic` and `winter` force one of them (docs/ui.md §13).

import type { Theme } from '../assets';

export type ThemeSetting = 'auto' | 'classic' | 'winter';

const DECEMBER = 11; // Date#getMonth is zero-based

export function themeFor(setting: ThemeSetting, now: Date): Theme {
  if (setting !== 'auto') return setting;
  return now.getMonth() === DECEMBER ? 'winter' : 'classic';
}
