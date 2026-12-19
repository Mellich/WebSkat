// Settings in two tabs: Display (language, card back, trick and bid timing) and Play (playing a card,
// scoring). Every change is saved at once. Docs: ui.md §6.

import { useState } from 'react';
import type { BackIndex } from '../assets';
import { useT, type Translator } from '../i18n';
import type { TranslationKey } from '../i18n/en';
import type { Settings } from '../persist/settings';
import { useSettings } from '../store/settings';
import { Card } from './Card';
import { Dialog } from './Dialog';
import { Switch } from './Switch';
import { useTheme } from '../winter/useTheme';
import { SegmentedControl } from './SegmentedControl';
import { Tabs } from './Tabs';
import styles from './SettingsDialog.module.css';

const BACKS: readonly BackIndex[] = [0, 1, 2, 3];
const CONFIRM_MODES = ['auto', 'always', 'never'] as const;
const SCORING_MODES = ['seeger', 'standard'] as const;
const THEMES = ['auto', 'classic', 'winter'] as const;
const THEME_LABEL: Record<(typeof THEMES)[number], TranslationKey> = {
  auto: 'settings.themeAuto',
  classic: 'settings.themeClassic',
  winter: 'settings.themeWinter',
};
const DURATION_MIN_MS = 0;
const DURATION_MAX_MS = 5000;
const DURATION_STEP_MS = 200;

/** The slider value as text: "0.6" / "0,6" (one decimal, per language). */
function secondsLabel(ms: number, language: 'en' | 'de'): string {
  return (ms / 1000).toFixed(1).replace('.', language === 'de' ? ',' : '.');
}

interface DurationSliderProps {
  readonly testId: string;
  readonly label: string;
  readonly ms: number;
  readonly language: 'en' | 'de';
  readonly t: Translator;
  readonly onChange: (ms: number) => void;
}

function DurationSlider({ testId, label, ms, language, t, onChange }: DurationSliderProps) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      <span className={styles.sliderRow}>
        <input
          type="range"
          data-testid={testId}
          min={DURATION_MIN_MS}
          max={DURATION_MAX_MS}
          step={DURATION_STEP_MS}
          value={ms}
          aria-valuetext={ms === 0 ? t('settings.durationOff') : t('settings.durationSeconds', { time: secondsLabel(ms, language) })}
          onChange={(e) => { onChange(Number(e.target.value)); }}
        />
        <span className={styles.value}>
          {ms === 0 ? t('settings.durationOff') : t('settings.durationSeconds', { time: secondsLabel(ms, language) })}
        </span>
      </span>
    </label>
  );
}

export interface SettingsDialogProps {
  readonly onClose: () => void;
}

type Tab = 'display' | 'play';

export function SettingsDialog({ onClose }: SettingsDialogProps) {
  const t = useT();
  const settings = useSettings();
  const { update } = settings;
  const [tab, setTab] = useState<Tab>('display');

  const tabs = [
    { id: 'display' as const, label: t('settings.tabDisplay'), testId: 'settings-tab-display' },
    { id: 'play' as const, label: t('settings.tabPlay'), testId: 'settings-tab-play' },
  ];

  return (
    <Dialog
      title={t('settings.title')}
      onClose={onClose}
      testId="settings-dialog"
      toolbar={<Tabs label={t('settings.title')} items={tabs} value={tab} onChange={setTab} />}
    >
      {tab === 'display' ? (
        <DisplaySettings settings={settings} update={update} t={t} />
      ) : (
        <PlaySettings settings={settings} update={update} t={t} />
      )}
    </Dialog>
  );
}

interface SectionProps {
  readonly settings: Settings;
  readonly update: (patch: Partial<Settings>) => void;
  readonly t: Translator;
}

function DisplaySettings({ settings, update, t }: SectionProps) {
  const winter = useTheme() === 'winter';
  return (
    <>
      <fieldset className={styles.field}>
        <legend>{t('settings.language')}</legend>
        <SegmentedControl
          label={t('settings.language')}
          testId="setting-language"
          options={[
            { value: 'en', label: 'English' },
            { value: 'de', label: 'Deutsch' },
          ]}
          value={settings.language}
          onChange={(language) => {
            update({ language });
          }}
        />
      </fieldset>

      <fieldset className={styles.field}>
        <legend>{t('settings.theme')}</legend>
        <SegmentedControl
          label={t('settings.theme')}
          testId="setting-theme"
          options={THEMES.map((theme) => ({
            value: theme,
            label: t(THEME_LABEL[theme]),
          }))}
          value={settings.theme}
          onChange={(theme) => {
            update({ theme });
          }}
        />
        {settings.theme === 'auto' ? <p className={styles.hint}>{t('settings.themeAutoHint')}</p> : null}
        {winter ? (
          <Switch checked={settings.snow} testId="setting-snow" onChange={(snow) => { update({ snow }); }}>
            {t('settings.snow')}
          </Switch>
        ) : null}
      </fieldset>

      <fieldset className={styles.field}>
        <legend>{t('settings.cardBack')}</legend>
        <div className={styles.backs}>
          {BACKS.map((i) => (
            <button
              key={i}
              type="button"
              aria-pressed={settings.cardBack === i}
              className={settings.cardBack === i ? styles.picked : styles.back}
              onClick={() => {
                update({ cardBack: i });
              }}
            >
              <Card id="back" label={`${t('settings.cardBack')} ${String(i + 1)}`} size="opponent" back={i} />
            </button>
          ))}
        </div>
      </fieldset>

      <DurationSlider
        testId="setting-trick-display"
        label={t('settings.trickDisplay')}
        ms={settings.trickDisplayMs}
        language={settings.language}
        t={t}
        onChange={(trickDisplayMs) => { update({ trickDisplayMs }); }}
      />

      <DurationSlider
        testId="setting-bid-bubble"
        label={t('settings.bidBubble')}
        ms={settings.bidBubbleMs}
        language={settings.language}
        t={t}
        onChange={(bidBubbleMs) => { update({ bidBubbleMs }); }}
      />
    </>
  );
}

function PlaySettings({ settings, update, t }: SectionProps) {
  const confirmLabel: Record<(typeof CONFIRM_MODES)[number], TranslationKey> = {
    auto: 'settings.confirmAuto',
    always: 'settings.confirmAlways',
    never: 'settings.confirmNever',
  };
  return (
    <>
      <fieldset className={styles.field}>
        <legend>{t('settings.confirm')}</legend>
        <SegmentedControl
          label={t('settings.confirm')}
          testId="setting-confirm"
          options={CONFIRM_MODES.map((mode) => ({ value: mode, label: t(confirmLabel[mode]) }))}
          value={settings.confirmPlay}
          onChange={(confirmPlay) => {
            update({ confirmPlay });
          }}
        />
      </fieldset>

      <fieldset className={styles.field}>
        <legend>{t('stats.scoring')}</legend>
        <SegmentedControl
          label={t('stats.scoring')}
          testId="setting-scoring"
          options={SCORING_MODES.map((mode) => ({
            value: mode,
            label: mode === 'seeger' ? t('stats.seeger') : t('stats.standard'),
          }))}
          value={settings.scoring}
          onChange={(scoring) => {
            update({ scoring });
          }}
        />
      </fieldset>
    </>
  );
}
