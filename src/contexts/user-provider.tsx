'use client';

import { getLoggedInUser } from '@/actions';
import type { Models } from 'appwrite';
import { createContext, useContext, useState } from 'react';

type User = Models.User<Models.Preferences> | null;

type UserContextType = {
  user: User;
  setUser: (u: User) => void;
  refreshUser: () => void;
};

const UserContext = createContext<UserContextType>({
  user: null,
  setUser: (u: User) => {},
  refreshUser: () => {},
});

interface UserProviderProps {
  initialUser: User;
  children: React.ReactNode;
}

export function UserProvider({ initialUser, children }: UserProviderProps) {
  const [user, setUser] = useState<User>(initialUser);

  const refreshUser = async () => {
    const user = await getLoggedInUser();
    setUser(user);
  };

  return (
    <UserContext.Provider value={{ user, setUser, refreshUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
