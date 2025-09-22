import type { LucideIcon } from "lucide-react";

export type SidebarItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export type PageMetaEntry = {
  title: string;
  description: string;
};

export type PageMetaMap = Record<string, PageMetaEntry>;
