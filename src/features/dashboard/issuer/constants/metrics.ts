import { DocumentResponse, HealthResponse } from "@/aactions/shared/types";
import {
  BadgeCheckIcon,
  ClockFadingIcon,
  NotepadTextDashedIcon,
  SquareActivityIcon,
} from "lucide-react";
import { AnyWidgetCard, WidgetCardProps } from "../../shared/types";
import { renderDataCard, renderHealthCard } from "../../shared/utils/widget";

export type DocumentData = {
  templates: DocumentResponse | null;
  issuedCertificates: DocumentResponse | null;
  pendingCertificates: DocumentResponse | null;
  health: HealthResponse | null;
};

export const ISSUER_METRICS = (
  initialData: DocumentData | null,
): AnyWidgetCard[] => {
  const templatesCard: WidgetCardProps<DocumentResponse> = {
    icon: NotepadTextDashedIcon,
    title: "Active Templates",
    initialData: initialData?.templates,
    // cast the dynamic import result to the concrete promise type
    fetchData: () =>
      import("@/aactions/template").then(
        (m) => m.getTemplatesCount(true) as Promise<DocumentResponse>,
      ),
    renderData: (data: DocumentResponse, loading: boolean) =>
      renderDataCard(
        {
          ...data,
          description: "Templates ready to use",
        },
        loading,
      ),
  };

  const issuedCard: WidgetCardProps<DocumentResponse> = {
    title: "Issued Certificates",
    icon: BadgeCheckIcon,
    initialData: initialData?.issuedCertificates,
    fetchData: () =>
      import("@/aactions/certificates").then(
        (m) => m.getIssuedCertificatesCount(true) as Promise<DocumentResponse>,
      ),
    renderData: (data: DocumentResponse, loading: boolean) =>
      renderDataCard(
        {
          ...data,
          description: "Certificates issued this month",
        },
        loading,
      ),
  };

  const pendingCard: WidgetCardProps<DocumentResponse> = {
    title: "Pending Certificates",
    icon: ClockFadingIcon,
    initialData: initialData?.pendingCertificates,
    fetchData: () =>
      import("@/aactions/certificates").then(
        (m) => m.getPendingCertificatesCount(true) as Promise<DocumentResponse>,
      ),
    renderData: (data: DocumentResponse, loading: boolean) =>
      renderDataCard(
        {
          ...data,
          description: "Awaiting approval",
        },
        loading,
      ),
  };

  const healthCard: WidgetCardProps<HealthResponse> = {
    title: "System Status",
    icon: SquareActivityIcon,
    initialData: initialData?.health,
    pollInterval: 5 * 60 * 1000,
    fetchData: () =>
      import("@/aactions/system").then(
        (m) => m.getHealth() as Promise<HealthResponse>,
      ),
    renderData: (data: HealthResponse, loading: boolean) =>
      renderHealthCard({ ...data, description: "Last Update" }, loading),
  };

  return [templatesCard, issuedCard, pendingCard, healthCard];
};
