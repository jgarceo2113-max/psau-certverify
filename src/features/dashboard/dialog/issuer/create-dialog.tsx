"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { XIcon } from "lucide-react";
import { memo, useCallback, useRef } from "react";
import { type UseFormReturn, useForm } from "react-hook-form";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PaperSizeLabels, PaperSizeMap } from "../../constans";

// Form schema
const templateFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Template name is required" })
    .max(100, { message: "Template name must be 100 characters or less" }),
  paperSize: z.enum(PaperSizeLabels, {
    message: "Paper size is required",
  }),
  isPortrait: z.boolean({ message: "Orientation is required" }),
  searchTags: z
    .array(z.string().min(1))
    .max(20, { message: "Maximum 20 tags allowed" })
    .optional(),
});

type TemplateFormType = z.infer<typeof templateFormSchema>;

interface CreateTemplateDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSubmit?: (data: TemplateFormType) => void;
}

// Memoized TagsInput component to prevent unnecessary rerenders
const TagsInput = memo(
  ({
    tags,
    onTagsChange,
    maxTags = 20,
    maxTagLength = 15,
  }: {
    tags: string[];
    onTagsChange: (tags: string[]) => void;
    maxTags?: number;
    maxTagLength?: number;
  }) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const addTag = useCallback(
      (value: string) => {
        const trimmed = value.trim();

        // Validate tag
        if (!trimmed) return false;
        if (trimmed.length > maxTagLength) return false;
        if (tags.includes(trimmed)) return false;
        if (tags.length >= maxTags) return false;

        onTagsChange([...tags, trimmed]);
        return true;
      },
      [tags, onTagsChange, maxTags, maxTagLength],
    );

    const removeTag = useCallback(
      (tagToRemove: string) => {
        onTagsChange(tags.filter((tag) => tag !== tagToRemove));
      },
      [tags, onTagsChange],
    );

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        const value = e.currentTarget.value;

        switch (e.key) {
          case "Enter":
            e.preventDefault();
            if (addTag(value)) {
              e.currentTarget.value = "";
            }
            break;

          case "Backspace":
            if (!value && tags.length > 0) {
              e.preventDefault();
              removeTag(tags[tags.length - 1]);
            }
            break;

          case "Escape":
            e.currentTarget.blur();
            break;
        }
      },
      [addTag, removeTag, tags],
    );

    const handleBlur = useCallback(
      (e: React.FocusEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (addTag(value)) {
          e.target.value = "";
        }
      },
      [addTag],
    );

    return (
      <div className="space-y-2">
        <Input
          ref={inputRef}
          maxLength={maxTagLength}
          type="text"
          placeholder={
            tags.length >= maxTags
              ? `Maximum ${maxTags} tags reached`
              : "Enter a tag and press Enter"
          }
          disabled={tags.length >= maxTags}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
        />

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="flex items-center gap-1 animate-in slide-in-from-left-1 duration-200"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-1 hover:text-destructive transition-colors"
                  aria-label={`Remove ${tag} tag`}
                >
                  <XIcon className="size-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        {tags.length > 0 && (
          <p className="text-xs text-muted-foreground">
            {tags.length}/{maxTags} tags
          </p>
        )}
      </div>
    );
  },
);

TagsInput.displayName = "TagsInput";

// Memoized form fields to prevent unnecessary rerenders
const TemplateNameField = memo(
  ({ form }: { form: UseFormReturn<TemplateFormType> }) => (
    <FormField
      control={form.control}
      name="name"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Template Name</FormLabel>
          <FormControl>
            <Input
              type="text"
              placeholder="Enter template name"
              {...field}
              onChange={(e) => field.onChange(e.target.value.trimStart())}
            />
          </FormControl>
          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  ),
);

const PaperSizeField = memo(
  ({ form }: { form: UseFormReturn<TemplateFormType> }) => (
    <FormField
      control={form.control}
      name="paperSize"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Paper Size</FormLabel>
          <FormControl>
            <Select
              onValueChange={field.onChange}
              value={field.value}
              defaultValue={field.value}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select paper size" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PaperSizeMap).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label.label} {label.labelSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormControl>
          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  ),
);

const OrientationField = memo(
  ({ form }: { form: UseFormReturn<TemplateFormType> }) => (
    <FormField
      control={form.control}
      name="isPortrait"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Orientation</FormLabel>
          <FormControl>
            <ToggleGroup
              variant="outline"
              type="single"
              className="w-full"
              value={String(field.value)}
              onValueChange={(v) =>
                field.onChange(
                  v === "true" ? true : v === "false" ? false : null,
                )
              }
            >
              <ToggleGroupItem value="true" className="flex-1">
                Portrait
              </ToggleGroupItem>
              <ToggleGroupItem value="false" className="flex-1">
                Landscape
              </ToggleGroupItem>
            </ToggleGroup>
          </FormControl>
          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  ),
);

const SearchTagsField = memo(
  ({ form }: { form: UseFormReturn<TemplateFormType> }) => (
    <FormField
      control={form.control}
      name="searchTags"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Search Tags</FormLabel>
          <FormControl>
            <TagsInput tags={field.value || []} onTagsChange={field.onChange} />
          </FormControl>
          <FormMessage className="text-xs" />
        </FormItem>
      )}
    />
  ),
);

TemplateNameField.displayName = "TemplateNameField";
PaperSizeField.displayName = "PaperSizeField";
OrientationField.displayName = "OrientationField";
SearchTagsField.displayName = "SearchTagsField";

const CreateTemplateDialog = ({
  open,
  onOpenChange,
  onSubmit,
}: CreateTemplateDialogProps) => {
  const form = useForm<TemplateFormType>({
    resolver: zodResolver(templateFormSchema),
    defaultValues: {
      name: "",
      paperSize: "a4",
      isPortrait: false,
      searchTags: [],
    },
    mode: "onChange",
  });

  const handleClose = useCallback(() => {
    form.reset();
    onOpenChange?.(false);
  }, [form, onOpenChange]);

  const handleSubmit = useCallback(
    (data: TemplateFormType) => {
      // Clean and validate data before submission
      const cleanedData = {
        ...data,
        templateName: data.name.trim(),
        searchTags: (data.searchTags || []).filter(
          (tag) => tag.trim().length > 0,
        ),
      };

      onSubmit?.(cleanedData);
      handleClose();
    },
    [onSubmit, handleClose],
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Template</DialogTitle>
          <DialogDescription>
            Configure a new template and save to reuse for future issuance.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} noValidate>
            <ScrollArea className="h-[350px] pr-4 mb-4">
              <div className="space-y-4">
                <TemplateNameField form={form} />
                <PaperSizeField form={form} />
                <OrientationField form={form} />
                <SearchTagsField form={form} />
              </div>
            </ScrollArea>

            <DialogFooter className="gap-2">
              <DialogClose asChild>
                <Button type="button" variant="ghost" onClick={handleClose}>
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={
                  !form.formState.isValid || form.formState.isSubmitting
                }
              >
                {form.formState.isSubmitting ? "Creating..." : "Continue"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export { CreateTemplateDialog };
export type { CreateTemplateDialogProps, TemplateFormType };
