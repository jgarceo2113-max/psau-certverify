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
    href: "/app/admin/dashboard",
    label: "Dashboard",
    icon: LayoutDashboardIcon,
  },
  {
    href: "/app/admin/users",
    label: "User Management",
    icon: UsersIcon,
  },
  {
    href: "/app/admin/roles",
    label: "Roles & Permissions",
    icon: ShieldIcon,
  },
  {
    href: "/app/admin/settings",
    label: "Settings",
    icon: SettingsIcon,
  },
];

export const adminPageMeta: PageMetaMap = {
  "/app/admin/dashboard": {
    title: "Admin Dashboard",
    description: "System overview and activity monitoring",
  },
  "/app/admin/users": {
    title: "User Management",
    description: "Manage application users and their accounts",
  },
  "/app/admin/roles": {
    title: "Roles & Permissions",
    description: "Control access and assign role-based permissions",
  },
  "/app/admin/settings": {
    title: "Admin Settings",
    description: "Manage system configuration and preferences",
  },
};
