'use client';

import { DefaultSettingsValue } from '@/features/settings/stores';
import { useEffect } from 'react';
import { ThemeProvider } from './theme-provider';

const PublicRouteProvider = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => {
  useEffect(() => {
    document.body.style.removeProperty('font-family');
  }, []);

  return (
    <ThemeProvider
      defaultTheme={DefaultSettingsValue.preferences.theme}
      attribute='class'
    >
      {children}
    </ThemeProvider>
  );
};

export { PublicRouteProvider };
