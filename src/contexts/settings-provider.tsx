'use client';

import {
  DefaultSettingsValue,
  useSettingsStore,
} from '@/features/settings/stores/use-settings-store';
import { Settings } from '@/features/settings/types';
import { ThemeProvider } from 'next-themes';
import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';

interface SettingsProps {
  children: React.ReactNode;
  initialSettings?: Settings;
}

const SettingsProvider = (props: SettingsProps) => {
  const defaultTheme = DefaultSettingsValue.preferences.theme;
  const { children, initialSettings } = props;

  const { theme, fontFamily, isInitialized } = useSettingsStore(
    useShallow((s) => ({
      theme: s.preferences.theme,
      fontFamily: s.preferences.fontFamily,
      isInitialized: s.isInitialized,
    })),
  );

  useEffect(() => {
    if (initialSettings && !isInitialized) {
      useSettingsStore.setState({
        ...initialSettings,
        isInitialized: true,
      });
    }
  }, [initialSettings, isInitialized]);

  if (!isInitialized && !initialSettings) return null;

  return (
    <ThemeProvider
      defaultTheme={defaultTheme}
      attribute='class'
      forcedTheme={theme}
      enableSystem
    >
      <div style={{ fontFamily }}>{children}</div>
    </ThemeProvider>
  );
};

export { SettingsProvider };
