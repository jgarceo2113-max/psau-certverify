"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MoonIcon, SunIcon, SunMoonIcon, TypeIcon } from "lucide-react";
import { memo } from "react";
import { useForm } from "react-hook-form";
import { useShallow } from "zustand/react/shallow";
import { Form, FormControl, FormItem, FormLabel } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { fontFamilies } from "../../constants";
import { useUpdateSettings } from "../../hooks";
import {
  type DisplayPreferences,
  displayPreferencesSchema,
} from "../../schema";
import { useSettingsStore } from "../../stores/use-settings-store";
import { CardWrapper } from "../ui/card-wrapper";
import { FormField } from "../ui/form-field";
import { SaveButton } from "../ui/save-button";

const DisplaySettings = () => {
  const { isLoading, update, ...defaultValues } = useSettingsStore(
    useShallow((s) => ({
      isLoading: s.isLoading,
      update: s.updatePreferences,
      theme: s.preferences.theme,
      fontFamily: s.preferences.fontFamily,
    })),
  );

  const form = useForm<DisplayPreferences>({
    resolver: zodResolver(displayPreferencesSchema),
    defaultValues,
  });

  const handleSubmit = useUpdateSettings<DisplayPreferences>({
    defaultValues,
    update,
  });

  return (
    <CardWrapper settings="appearance">
      <Form {...form}>
        <form
          className="space-y-6"
          onSubmit={form.handleSubmit(handleSubmit)}
          noValidate
        >
          <FormField
            control={form.control}
            name="theme"
            label="Theme"
            className="flex flex-col gap-y-2 gap-x-3 sm:flex-row"
            description="Choose between light and dark mode"
          >
            {(field) => (
              <ToggleGroup
                variant="outline"
                type="single"
                className="w-full sm:w-fit flex-0"
                value={field.value}
                onValueChange={field.onChange}
              >
                <ToggleGroupItem value="system">
                  <SunMoonIcon />
                </ToggleGroupItem>
                <ToggleGroupItem value="light">
                  <SunIcon />
                </ToggleGroupItem>
                <ToggleGroupItem value="dark">
                  <MoonIcon />
                </ToggleGroupItem>
              </ToggleGroup>
            )}
          </FormField>

          <FormField
            control={form.control}
            name="fontFamily"
            label="Font Family"
            className="space-y-2"
            description="Choose the font used throughout the application"
          >
            {(field) => (
              <ScrollArea className="h-40 px-2 border rounded-md contain-strict">
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="my-2"
                >
                  {["System", ...fontFamilies].map((font) => (
                    <FontOption
                      key={font}
                      font={font}
                      isSelected={field.value === font}
                    />
                  ))}
                </RadioGroup>
              </ScrollArea>
            )}
          </FormField>
          <Separator />

          <SaveButton control={form.control} loading={isLoading} />
        </form>
      </Form>
    </CardWrapper>
  );
};

interface FontOptionProps {
  font: string;
  isSelected: boolean;
}

const FontOption = memo((props: FontOptionProps) => {
  const { font, isSelected } = props;
  return (
    <FormItem>
      <FormControl className="sr-only">
        <RadioGroupItem value={font} />
      </FormControl>
      <FormLabel
        className={cn(
          "border rounded-sm p-3 grid grid-cols-1 gap-1",
          isSelected &&
            "bg-secondary !border-foreground text-secondary-foreground",
        )}
      >
        <div className="flex items-center justify-between">
          <span>{font}</span>
          <TypeIcon className="size-4 text-muted-foreground" />
        </div>
        <div className="truncate" style={{ fontFamily: font }}>
          The quick brown fox jumps over the lazy dog
        </div>
      </FormLabel>
    </FormItem>
  );
});

export { DisplaySettings };
