import { z } from "zod";

export const appPreferencesSchema = z.object({
  autoSave: z.boolean({ error: "Auto-save must be a boolean value" }),
  checkerboardBackground: z.boolean({
    error: "Checkerboard background must be true or false",
  }),
  autoClipToArtboard: z.boolean({
    error: "Auto-clip to artboard must be true or false",
  }),
  enableDragToMove: z.boolean({
    error: "Enable drag-to-move must be true or false",
  }),
});

export const displayPreferencesSchema = z.object({
  theme: z.string().nonempty({ error: "Theme is required" }),
  fontFamily: z.string().nonempty({ error: "Font family is required" }),
});

export const profilePhotoSchema = z.object({
  file: z
    .instanceof(File, { error: "Please upload a valid file" })
    .refine(
      (file) => file.size <= 5 * 1024 * 1024,
      "File size must be less than 5MB",
    )
    .refine(
      (file) => ["image/jpeg", "image/png"].includes(file.type),
      "Only JPEG, and PNG images are supported",
    )
    .refine((file) => {
      return new Promise<boolean>((resolve) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          const ok = img.width >= 100 && img.height >= 100;
          URL.revokeObjectURL(url);
          resolve(ok);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve(false);
        };
        img.src = url;
      });
    }, "Image must be at least 100x100 pixels"),
});

export const passwordSchema = z
  .object({
    oldPassword: z.string().nonempty({ error: "Old password is required" }),
    newPassword: z
      .string()
      .nonempty({ error: "New password is required" })
      .min(8, { error: "Password must be at least 8 characters" })
      .max(128, { error: "Password must not exceed 128 characters" })
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?\":{}|<>]).{8,}$/,
        "Password must contain at least one lowercase letter, uppercase letter, number, and special character",
      ),
    confirmPassword: z
      .string()
      .nonempty({ error: "Password confirmation is required" }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const emailSchema = z.object({
  email: z
    .email({ error: "Invalid email address" })
    .nonempty({ error: "Email is required" }),
  password: z.string().nonempty({ error: "Password is required" }),
});

export const profileSchema = z.object({
  fullName: z
    .string({ error: "Full name is required" })
    .nonempty({ error: "Full name is required" })
    .min(5, { error: "Name must be at least 5 characters" })
    .max(128, { error: "Name must not exceed 128 characters" }),
});

export type DisplayPreferences = z.infer<typeof displayPreferencesSchema>;
export type AppPreferences = z.infer<typeof appPreferencesSchema>;
export type ProfilePhoto = z.infer<typeof profilePhotoSchema>;
export type PasswordSettings = z.infer<typeof passwordSchema>;
export type EmailSettings = z.infer<typeof emailSchema>;
export type Profile = z.infer<typeof profileSchema>;
