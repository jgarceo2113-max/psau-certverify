import { PAPER_SIZE_LABELS } from "@/features/dashboard/shared/constants/paper";
import z from "zod";

export const templateFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Template name is required" })
    .max(100, { message: "Template name must be 100 characters or less" }),
  paperSize: z.enum(PAPER_SIZE_LABELS, {
    message: "Paper size is required",
  }),
  isPortrait: z.boolean({ message: "Orientation is required" }),
  searchTags: z
    .array(z.string().min(1))
    .max(20, { message: "Maximum 20 tags allowed" })
    .optional(),
});

export type TemplateFormType = z.infer<typeof templateFormSchema>;
