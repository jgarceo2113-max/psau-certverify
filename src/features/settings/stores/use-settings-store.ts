import {
  getUserSettings,
  logoutSession,
  updateAccounInfo,
  updateAccountEmail,
  updateAccountPassword,
  updatePrefs,
  updateProfilePhoto,
} from "@/actions/settings";
import { useUser } from "@/contexts";
import { useToastStore } from "@/stores/toast-store";
import { create } from "zustand";
import { Settings, SettingsState } from "../types";

export const DefaultSettingsValue: Settings = {
  preferences: {
    theme: "light",
    fontFamily: "Roboto",
    autoSave: true,
    checkerboardBackground: true,
    autoClipToArtboard: false,
    enableDragToMove: true,
  },
  security: {
    sessions: [],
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

      throw new Error("Failed to fetch settings");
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
      start("Updating Preferences");
      const res = await updatePrefs(data);
      if (res.ok) {
        stopSuccess("Settings Updated");
        set((s) => ({
          preferences: {
            ...s.preferences,
            ...data,
          },
        }));
        return;
      }

      throw new Error("Failed to update preference settings. Please try again");
    } catch (err: any) {
      console.error(err);
      stopError(err.message || "Something went wrong. Please try again.");
    } finally {
      set({ isLoading: false });
    }
  },

  updateSecurity: async (data, type) => {
    set({ isLoading: true });
    const { start, stopError, stopSuccess } = useToastStore.getState();

    try {
      switch (type) {
        case "sessions": {
          start("Logging out selected session(s).");
          if (!data.sessionIds || data.sessionIds.length === 0) return;

          const sessionIds = data.sessionIds;

          await logoutSession(sessionIds);

          set((state) => ({
            security: {
              ...state.security,
              sessions: state.security.sessions.filter(
                (s) => !sessionIds.includes(s.$id),
              ),
            },
          }));

          stopSuccess("Successfully logged out of selected session(s).");
          return;
        }

        default:
          throw new Error(`Unsupported update type: ${type}`);
      }
    } catch (err: any) {
      console.error(err);
      stopError(err.message || "Something went wrong. Please try again.");
    } finally {
      set({ isLoading: false });
    }
  },

  updateAccount: async (data, user, type) => {
    set({ isLoading: true });
    const { start, stopError, stopSuccess } = useToastStore.getState();
    const {} = useUser;

    try {
      switch (type) {
        case "profile": {
          const profile = data.profile;
          if (!profile) return;

          start("Updating profile info");
          const res = await updateAccounInfo(profile);
          if (res.ok) {
            stopSuccess("Profile info updated");
          } else {
            throw new Error("Failed to update profile info");
          }
          break;
        }
        case "profilePhoto": {
          const file = data.profilePhoto;
          if (!file) return;

          start("Updating profile photo");
          const res = await updateProfilePhoto(file, user);

          if (res.ok) {
            stopSuccess("Profile photo updated");
          } else {
            throw new Error("Failed to update profile");
          }
          break;
        }
        case "password": {
          const pw = data.password;
          if (!pw) return;

          start("Updating password");
          const res = await updateAccountPassword(
            pw.oldPassword,
            pw.newPassword,
          );

          if (res.ok) {
            stopSuccess("Password updated");
          } else {
            throw new Error("Failed to update password");
          }
          break;
        }
        case "email": {
          const email = data.email;
          if (!email) return;

          start("Updating email");
          const res = await updateAccountEmail(email.email, email.password);

          if (res.ok) {
            stopSuccess("Email updated");
          } else {
            throw new Error("Failed to update email");
          }
          break;
        }
        default:
          throw new Error(`Unsupported update type: ${type}`);
      }
    } catch (err: any) {
      console.error(err);
      stopError(err.message || "Something went wrong. Please try again.");
    } finally {
      set({ isLoading: false });
    }
  },
}));
