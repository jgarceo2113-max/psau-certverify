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
        <Toaster
          duration={8000}
          expand={false}
          position='top-center'
          richColors
        />
        <>{children}</>
      </body>
    </html>
  );
}
