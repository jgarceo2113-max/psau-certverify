import { getLoggedInUser } from '@/actions';
import { UserProvider } from '@/contexts';
import { SidebarLayout } from '@/features/sidebar';
import { redirect } from 'next/navigation';
import React from 'react';

const AppLayout = async ({
  children,
}: Readonly<{ children: React.ReactNode }>) => {
  const user = await getLoggedInUser();

  if (!user) redirect('/login');

  return (
    <UserProvider initialUser={user}>
      <SidebarLayout>{children}</SidebarLayout>
    </UserProvider>
  );
};

export default AppLayout;
