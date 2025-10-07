import { RouteLink } from "@/types";
import {
  LayoutDashboardIcon,
  SettingsIcon,
  ShieldIcon,
  UsersIcon,
} from "lucide-react";
import type { PageMetaMap } from "../types/types";

export const adminConfig: RouteLink[] = [
  {
    href: "/app/dashboard",
    label: "Dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    href: "/app/users",
    label: "User Management",
    icon: UsersIcon,
  },
  {
    href: "/app/roles",
    label: "Roles & Permissions",
    icon: ShieldIcon,
  },
  {
    href: "/app/settings",
    label: "Settings",
    icon: SettingsIcon,
  },
];

export const adminPageMeta: PageMetaMap = {
  "/app/dashboard": {
    title: "Admin Dashboard",
    description: "System overview and activity monitoring",
  },
  "/app/users": {
    title: "User Management",
    description: "Manage application users and their accounts",
  },
  "/app/roles": {
    title: "Roles & Permissions",
    description: "Control access and assign role-based permissions",
  },
  "/app/settings": {
    title: "Admin Settings",
    description: "Manage system configuration and preferences",
  },
};
