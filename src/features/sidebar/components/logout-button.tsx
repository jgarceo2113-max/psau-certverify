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
      const result = await logOut();

      if (result && !result.ok) {
        error(result.error);
      } else {
        stop('Logged out successfully');
      }
    } catch (err) {
      error('Unexpected error occurred');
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
