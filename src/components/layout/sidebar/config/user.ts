import { RouteLink } from "@/types";
import {
  FileTextIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react";
import type { PageMetaMap } from "../types/types";

export const userConfig: RouteLink[] = [
  {
    href: "/app/user/dashboard",
    label: "Dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    href: "/app/user/certificates",
    label: "My Certificates",
    icon: FileTextIcon,
  },
  {
    href: "/app/user/profile",
    label: "Profile",
    icon: UserIcon,
  },
  {
    href: "/app/user/settings",
    label: "Settings",
    icon: SettingsIcon,
  },
];

export const userPageMeta: PageMetaMap = {
  "/app/user/dashboard": {
    title: "User Dashboard",
    description: "Overview of your account and activities",
  },
  "/app/user/certificates": {
    title: "My Certificates",
    description: "View and download your issued certificates",
  },
  "/app/user/profile": {
    title: "Profile",
    description: "Manage your personal information and preferences",
  },
  "/app/user/settings": {
    title: "Settings",
    description: "Update account settings and security options",
  },
};
