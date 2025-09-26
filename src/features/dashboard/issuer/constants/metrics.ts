import { Document, PromiseError, User } from "@/types";
import {
  BadgeCheckIcon,
  ClockFadingIcon,
  NotepadTextDashedIcon,
  SquareActivityIcon,
} from "lucide-react";
import { StatusData, WidgetCardProps } from "../../shared/types";
import { renderDataCard, renderStatusCard } from "../../shared/utils/widget";

export type DocumentListResult = Document | PromiseError;

export type DocumentData = {
  templates: DocumentListResult;
  issuedCertificates: DocumentListResult;
  pendingCertificates: DocumentListResult;
  health: Partial<StatusData> | PromiseError;
};

export const ISSUER_METRICS = (
  user: User,
  initialData: DocumentData | null,
): WidgetCardProps[] => [
  {
    icon: NotepadTextDashedIcon,
    title: "Active Templates",
    initialData: initialData?.templates,
    fetchData: () =>
      import("@/actions").then((m) => m.getTemplateCount(user, true)),
    renderData: (data, loading) =>
      renderDataCard(
        { ...data, description: "Templates ready to use" },
        loading,
      ),
  },
  {
    title: "Issued Certificates",
    icon: BadgeCheckIcon,
    initialData: initialData?.issuedCertificates,
    fetchData: () =>
      import("@/actions").then((m) => m.getIssuedCertificates(user, true)),
    renderData: (data, loading) =>
      renderDataCard(
        { ...data, description: "Certificates issued this month" },
        loading,
      ),
  },
  {
    title: "Pending Certificates",
    icon: ClockFadingIcon,
    initialData: initialData?.pendingCertificates,
    fetchData: () =>
      import("@/actions").then((m) => m.getPendingCertificates(user, true)),
    renderData: (data, loading) =>
      renderDataCard({ ...data, description: "Awaiting approval" }, loading),
  },
  {
    title: "System Status",
    icon: SquareActivityIcon,
    initialData: initialData?.health,
    pollInterval: 5 * 60 * 1000, // 5 Minutes
    fetchData: () => import("@/actions").then((m) => m.getHealth()),
    renderData: (data, loading) =>
      renderStatusCard({ ...data, description: "Last Update" }, loading),
  },
];
