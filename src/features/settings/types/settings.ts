import { Models } from 'appwrite';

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
}

export interface SettingsAction {
  isLoading: boolean;
  updateSettings: (u: User) => Promise<void>;
  updatePreferences: (data: Partial<Settings['preferences']>) => Promise<void>;
}

export interface SettingsState extends Settings, SettingsAction {}
