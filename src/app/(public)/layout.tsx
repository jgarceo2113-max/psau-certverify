import { PublicRouteProvider } from '@/contexts';
import React from 'react';
import { Toaster } from 'sonner';

const PublicRouteLayout = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => {
  return (
    <PublicRouteProvider>
      <Toaster
        duration={8000}
        expand={false}
        position='top-center'
        style={{ fontFamily: 'inherit' }}
        richColors
      />
      <>{children}</>
    </PublicRouteProvider>
  );
};

export default PublicRouteLayout;
