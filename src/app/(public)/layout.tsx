import React from 'react';
import { Toaster } from 'sonner';

const PublicRouteLayout = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => {
  return (
    <>
      <Toaster
        duration={8000}
        expand={false}
        position='top-center'
        style={{ fontFamily: 'inherit' }}
        richColors
      />
      <>{children}</>
    </>
  );
};

export default PublicRouteLayout;
