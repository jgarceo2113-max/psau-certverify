"use server";

import { DefaultSettingsValue } from "@/features/settings/lib/stores/use-settings-store";
import type { Settings } from "@/features/settings/lib/types";
import { createSessionClient } from "@/lib/server/appwrite";
import { ID, type Models, Permission, Role } from "node-appwrite";
import { InputFile } from "node-appwrite/file";
import sharp from "sharp";

type User = Models.User<Models.Preferences>;

/** Helpers */
const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function sanitizeFileExtension(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "") // Remove all non-alphanumeric chars
    .slice(0, 4); // Limit length to prevent abuse
}

function generateSecureFilename(file: File): string {
  const systemId = ID.unique();

  // Get extension from MIME type (more reliable than filename)
  const extension = MIME_TO_EXT[file.type] || "jpg";

  // Fallback: sanitize extension from filename if MIME type mapping fails
  const fallbackExt = file.name.includes(".")
    ? sanitizeFileExtension(file.name.split(".").pop() || "")
    : "";

  const finalExt = extension || fallbackExt || "jpg";

  return `${systemId}.${finalExt}`;
}

/** Server actions */
export async function getUserSettings(user: User) {
  try {
    const { account } = await createSessionClient();

    // biome-ignore lint/suspicious/noExplicitAny: user.prefs can contain mixed types from external API
    const userPrefs = user.prefs as Record<string, any>;
    const sessionRes = await account.listSessions();
    const { sessions } = sessionRes;

    const defaultSettings = DefaultSettingsValue;
    const { preferences } = defaultSettings;

    const settings: Settings = {
      preferences: {
        theme: userPrefs.theme ?? preferences.theme,
        fontFamily: userPrefs.fontFamily ?? preferences.fontFamily,
        autoSave: userPrefs.autoSave ?? preferences.autoSave,
        checkerboardBackground:
          userPrefs.checkerboardBackground ??
          preferences.checkerboardBackground,
        autoClipToArtboard:
          userPrefs.autoClipToArtboard ?? preferences.autoClipToArtboard,
        enableDragToMove:
          userPrefs.enableDragToMove ?? preferences.enableDragToMove,
      },
      security: {
        sessions: [
          ...sessions.filter((s) => s.current),
          ...sessions.filter((s) => !s.current),
        ],
      },
    };

    return { ok: true, settings };
  } catch {
    return { ok: false, settings: undefined };
  }
}

// biome-ignore lint/suspicious/noExplicitAny: function accepts mixed types for user preferences
export async function updatePrefs(data: Record<string, any>) {
  try {
    const { account } = await createSessionClient();
    const prefs = await account.getPrefs();

    await account.updatePrefs({ ...prefs, ...data });
    return { ok: true };
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Failed to update preference settings. Please try again";

    return { ok: false, error: message };
  }
}
export async function updateProfilePhoto(file: File, user: User) {
  const { storage } = await createSessionClient();

  const bucketId = process.env.APPWRITE_STORAGE_AVATAR;
  if (!bucketId) {
    throw new Error("Avatar bucket is not configured");
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Resize/compress to maxx width of 500px, keeping aspec ratio
    const resizedBuffer = await sharp(buffer)
      .resize({ width: 500, fit: "inside" }) // only width is limited
      .jpeg({ quality: 80 }) // compress to ~80% quality
      .toBuffer();

    const fileId = ID.unique();
    const securerFileName = generateSecureFilename(file);

    // Upload new file
    const newFile = await storage.createFile({
      bucketId,
      fileId,
      file: InputFile.fromBuffer(resizedBuffer, securerFileName),
      permissions: [
        Permission.read(Role.any()),
        Permission.update(Role.user(user.$id)), // user can update their own
        Permission.delete(Role.user(user.$id)), // user can delete
      ],
    });

    const oldFileId = (user.prefs as { avatarFileId?: string }).avatarFileId;
    if (oldFileId) {
      try {
        await storage.deleteFile({ bucketId, fileId: oldFileId });
      } catch (deleteError) {
        console.warn(
          `Failed to delete previous avatar ${oldFileId}:`,
          deleteError,
        );
      }
    }

    await updatePrefs({ avatarFileId: newFile.$id });

    return { ok: true };
  } catch (err) {
    console.error(err);
    throw err;
  }
}

export async function updateAccounInfo(data: { fullName: string }) {
  const { account } = await createSessionClient();

  try {
    await account.updateName({ name: data.fullName });
    return { ok: true };
  } catch (err) {
    console.error(err);
    throw err;
  }
}

export async function updateAccountPassword(
  oldPassword: string,
  newPassword: string,
) {
  const { account } = await createSessionClient();

  try {
    await account.updatePassword({ password: newPassword, oldPassword });
    return { ok: true };
  } catch (err) {
    console.error(err);
    throw err;
  }
}

export async function updateAccountEmail(newEmail: string, password: string) {
  const { account } = await createSessionClient();
  try {
    await account.updateEmail({ email: newEmail, password });
    return { ok: true };
  } catch (err) {
    console.error(err);
    throw err;
  }
}

export async function logoutSession(ids: string[]): Promise<void> {
  if (ids.length === 0) return;

  const { account } = await createSessionClient();
  await Promise.all(ids.map((id) => account.deleteSession({ sessionId: id })));
}
