'use client';

import { ThemeProviderProps } from 'next-themes';
import dynamic from 'next/dynamic';

const NextThemeProvider = dynamic(() =>
  import('next-themes').then((e) => e.ThemeProvider),
);

const ThemeProvider = ({ children, ...props }: ThemeProviderProps) => (
  <NextThemeProvider {...props}>{children}</NextThemeProvider>
);

export { ThemeProvider };
