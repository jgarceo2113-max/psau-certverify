import { EyeIcon, FileUpIcon, LinkIcon, TableIcon } from "lucide-react";

export const GroupMeta = {
  dataInput: {
    icon: FileUpIcon,
    title: "Data Upload",
    description: "Manually input or import CSV/Excel data to get started.",
  },
  dataPreview: {
    icon: TableIcon,
    title: "Data Preview",
    description: "Review your uploaded data in a paginated, 10-row table view.",
  },
  fieldMapping: {
    icon: LinkIcon,
    title: "Field Mapping",
    description:
      "Map imported data columns to template placeholders with custom separators.",
  },
  livePreview: {
    icon: EyeIcon,
    title: "Live Preview",
    description:
      "See a real-time preview of your template with all mapped data.",
  },
};
