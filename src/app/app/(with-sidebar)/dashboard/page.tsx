'use client';

import { logOut } from '@/actions';
import { Button } from '@/components/ui/button';
import { useUser } from '@/contexts';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

const DashboardPage = () => {
  const { user, setUser } = useUser();
  const router = useRouter();

  const handleSignout = useCallback(async () => {
    const res = await logOut();
    if (res.ok) {
      setUser(null);
      router.push('/login');
    }
  }, [setUser, router]);

  if (!user)
    return (
      <>
        <p>Not logged in</p>
      </>
    );

  return (
    <div>
      <p>Welcome, {user.name}</p>
      <Button onClick={handleSignout}>LOGOUT</Button>
    </div>
  );
};

export default DashboardPage;
