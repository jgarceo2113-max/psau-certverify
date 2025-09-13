'use client';

import { logOut } from '@/actions';
import { Button } from '@/components/ui/button';
import { useUser } from '@/contexts';
import { useCallback } from 'react';

const DashboardPage = () => {
  const { user } = useUser();

  const handleSignout = useCallback(async () => {
    await logOut();
  }, []);

  if (!user) return null;

  return (
    <div>
      <p>Welcome, {user.name}</p>
      <Button onClick={handleSignout}>LOGOUT</Button>
    </div>
  );
};

export default DashboardPage;
