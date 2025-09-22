import { Models } from "appwrite";

type User = Models.User<Models.Preferences>;

export interface Settings {
  preferences: {
    theme: string;
    fontFamily: string;
    autoSave: boolean;
    checkerboardBackground: boolean;
    autoClipToArtboard: boolean;
    enableDragToMove: boolean;
  };
  security: {
    sessions: Models.Session[];
  };
}

interface PartialSecurity {
  sessionIds: string[];
}

interface PartialAccount {
  profilePhoto: File;
  password: {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  };
  email: {
    email: string;
    password: string;
  };
  profile: {
    fullName: string;
  };
}

export interface SettingsAction {
  isLoading: boolean;
  updateSettings: (u: User) => Promise<void>;
  updatePreferences: (data: Partial<Settings["preferences"]>) => Promise<void>;
  updateSecurity: (
    data: Partial<PartialSecurity>,
    type: keyof Settings["security"],
  ) => Promise<void>;
  updateAccount: (
    data: Partial<PartialAccount>,
    user: User,
    type: keyof PartialAccount,
  ) => Promise<void>;
}

export interface SettingsState extends Settings, SettingsAction {}
