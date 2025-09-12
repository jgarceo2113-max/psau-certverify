import { ThemeProvider } from '@/components/shared/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import Script from 'next/script';
import './globals.css';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDevelopment = process.env.NODE_ENV === 'development';

  return (
    <html lang='en'>
      <body className='antialiased select-none'>
        {isDevelopment && (
          <Script
            id='react-scan-script'
            src='//unpkg.com/react-scan/dist/auto.global.js'
            crossOrigin='anonymous'
          />
        )}
        <ThemeProvider defaultTheme='system' attribute='class' enableSystem>
          <Toaster
            duration={8000}
            expand={false}
            position='top-center'
            richColors
          />
          <>{children}</>
        </ThemeProvider>
      </body>
    </html>
  );
}
