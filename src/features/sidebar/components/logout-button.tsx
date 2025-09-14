'use client';

import { logOut } from '@/actions';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useToastStore } from '@/stores/toast-store';
import { LogOutIcon } from 'lucide-react';
import { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';

const LogoutButton = () => {
  const { start, stop, error } = useToastStore(
    useShallow((s) => ({
      start: s.start,
      stop: s.stopSuccess,
      error: s.stopError,
    })),
  );

  const handleLogOut = useCallback(async () => {
    try {
      start('Logging out');
      await logOut();
      stop('Logged out successfully');
    } catch (err) {
      console.error(err);
      error(
        (err as Error).message ||
          'Something went wrong. See console for more info.',
      );
    }
  }, [start, stop, error]);

  return (
    <DropdownMenuItem onClick={handleLogOut}>
      <LogOutIcon />
      Log out
    </DropdownMenuItem>
  );
};

export { LogoutButton };
