// Applies the theme to the page (`data-theme` on <html>, which the CSS in styles/winter.css and the
// modules key on) and renders the snow of the winter theme. Rendered once in App.

import { useEffect } from 'react';
import { useSettings } from '../store/settings';
import { SnowFall } from './SnowFall';
import { useTheme } from './useTheme';
import styles from './WinterLayer.module.css';

export function WinterLayer() {
  const theme = useTheme();
  const snow = useSettings((s) => s.snow);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme]);

  if (theme !== 'winter') return null;
  return (
    <>
      <div className={styles.drift} aria-hidden="true" data-testid="snow-drift" />
      {snow ? <SnowFall /> : null}
    </>
  );
}
