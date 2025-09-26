"use client";

import { Form } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { zodResolver } from "@hookform/resolvers/zod";
import { type FieldPath, useForm } from "react-hook-form";
import { useShallow } from "zustand/react/shallow";
import { useUpdateSettings } from "../../hooks";
import { type AppPreferences, appPreferencesSchema } from "../../schema";
import { useSettingsStore } from "../../stores/use-settings-store";
import type { Settings } from "../../types";
import { CardWrapper } from "../ui/card-wrapper";
import { FormField } from "../ui/form-field";
import { SaveButton } from "../ui/save-button";

const ToggleFields: Record<
  keyof Omit<Settings["preferences"], "theme" | "fontFamily">,
  { label: string; description: string }
> = {
  autoSave: {
    label: "Auto Save",
    description: "Automatically save your work every 5 minutes.",
  },
  checkerboardBackground: {
    label: "Checkerboard Background",
    description: "Show a checkerboard pattern for transparent areas.",
  },
  autoClipToArtboard: {
    label: "Auto Clip to Artboard",
    description: "Automatically crop content to the artboard boundaries.",
  },
  enableDragToMove: {
    label: "Drag to Move Panels",
    description: "Enable dragging to rearrange interface panels and toolbars.",
  },
};

const AppSettings = () => {
  const { isLoading, update, ...defaultValues } = useSettingsStore(
    useShallow((s) => ({
      isLoading: s.isLoading,
      update: s.updatePreferences,

      autoSave: s.preferences.autoSave,
      checkerboardBackground: s.preferences.checkerboardBackground,
      autoClipToArtboard: s.preferences.autoClipToArtboard,
      enableDragToMove: s.preferences.enableDragToMove,
    })),
  );

  const form = useForm<AppPreferences>({
    resolver: zodResolver(appPreferencesSchema),
    defaultValues,
  });

  const handleSubmit = useUpdateSettings<AppPreferences>({
    defaultValues,
    update,
  });

  return (
    <CardWrapper settings="preferences">
      <Form {...form}>
        <form
          className="space-y-6"
          onSubmit={form.handleSubmit(handleSubmit)}
          noValidate
        >
          {Object.entries(ToggleFields).map(([name, props]) => (
            <FormField
              key={name}
              control={form.control}
              className="flex items-center sm:items-start gap-3"
              name={name as FieldPath<AppPreferences>}
              {...props}
            >
              {(field) => (
                <Switch
                  onCheckedChange={field.onChange}
                  checked={field.value}
                />
              )}
            </FormField>
          ))}
          <Separator />
          <SaveButton control={form.control} loading={isLoading} />
        </form>
      </Form>
    </CardWrapper>
  );
};

export { AppSettings as AppPreferences };
