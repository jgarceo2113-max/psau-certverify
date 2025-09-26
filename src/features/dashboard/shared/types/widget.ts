import type { LucideIcon } from "lucide-react";

export type WidgetState = "loading" | "success" | "error";

export interface WidgetCardProps {
  icon?: LucideIcon;
  initialData?: Record<string, any>;
  pollInterval?: number;
  title: string;

  fetchData: () => Promise<Record<string, any>>;
  renderData: (data: Record<string, any>, loading: boolean) => React.ReactNode;
}

export interface StatusData {
  health: string;
  description: string;
  timestamp: Date;
  ping: number;
}
