import { z } from 'zod';

export const appPreferencesSchema = z.object({
  autoSave: z.boolean({ error: 'Auto-save must be a boolean value' }),
  checkerboardBackground: z.boolean({
    error: 'Checkerboard background must be true or false',
  }),
  autoClipToArtboard: z.boolean({
    error: 'Auto-clip to artboard must be true or false',
  }),
  enableDragToMove: z.boolean({
    error: 'Enable drag-to-move must be true or false',
  }),
});

export const displayPreferencesSchema = z.object({
  theme: z.string().nonempty({ error: 'Theme is required' }),
  fontFamily: z.string().nonempty({ error: 'Font family is required' }),
});

export type AppPreferences = z.infer<typeof appPreferencesSchema>;
export type DisplayPreferences = z.infer<typeof displayPreferencesSchema>;
