import { getUserSettings, updatePrefs } from '@/actions/settings';
import { useToastStore } from '@/stores/toast-store';
import { create } from 'zustand';
import { Settings, SettingsState } from '../types';

export const DefaultSettingsValue: Settings = {
  preferences: {
    theme: 'light',
    fontFamily: 'System',
    autoSave: true,
    checkerboardBackground: true,
    autoClipToArtboard: false,
    enableDragToMove: true,
  },
};

export const useSettingsStore = create<SettingsState>((set) => ({
  ...DefaultSettingsValue,
  isLoading: false,

  updateSettings: async (user) => {
    set({ isLoading: true });
    try {
      const res = await getUserSettings(user);
      if (res.ok) {
        set({ ...res.settings });
      }

      throw new Error('Failed to fetch settings');
    } catch (err) {
      throw err;
    } finally {
      set({ isLoading: false });
    }
  },

  updatePreferences: async (data) => {
    set({ isLoading: true });
    const { start, stopError, stopSuccess } = useToastStore.getState();
    try {
      start('Updating Preferences');
      const res = await updatePrefs(data);
      if (res.ok) {
        stopSuccess('Settings Updated');
        set((s) => ({
          preferences: {
            ...s.preferences,
            ...data,
          },
        }));
        return;
      }

      throw new Error('Failed to update preference settings. Please try again');
    } catch (err: any) {
      console.error(err);
      stopError(err.message || 'Something went wrong. Please try again.');
    } finally {
      set({ isLoading: false });
    }
  },
}));
