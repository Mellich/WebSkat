// The look in effect: the theme setting resolved against today's date.

import type { Theme } from '../assets';
import { useSettings } from '../store/settings';
import { themeFor } from './season';

export function useTheme(): Theme {
  const setting = useSettings((s) => s.theme);
  return themeFor(setting, new Date());
}
