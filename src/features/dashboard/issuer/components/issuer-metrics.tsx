"use client";

import {
  getIssuedCertificatesCount,
  getPendingCertificatesCount,
} from "@/aactions/certificates";
import { DocumentResponse, HealthResponse } from "@/aactions/shared/types";
import { getHealth } from "@/aactions/system";
import { getTemplatesCount } from "@/aactions/template";
import {
  BadgeCheckIcon,
  ClockFadingIcon,
  NotepadTextDashedIcon,
  SquareActivityIcon,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { WidgetCard } from "../../shared/components/widget-card";
import { useRefreshStore } from "../../shared/stores/refresh-store";
import { WidgetCardProps } from "../../shared/types";
import { renderDataCard, renderHealthCard } from "../../shared/utils/widget";
import { DocumentData } from "../constants/metrics";

const IssuerMetrics = () => {
  const version = useRefreshStore((s) => s.version);
  const [initialData, setInitialData] = useState<DocumentData | null>(null);

  const loadData = useCallback(() => {
    Promise.allSettled([
      getTemplatesCount(),
      getIssuedCertificatesCount(),
      getPendingCertificatesCount(),
      getHealth(),
    ])
      .then((results) => {
        const [templates, issued, pending, health] = results;
        setInitialData({
          templates: templates.status === "fulfilled" ? templates.value : null,
          issuedCertificates:
            issued.status === "fulfilled" ? issued.value : null,
          pendingCertificates:
            pending.status === "fulfilled" ? pending.value : null,
          health: health.status === "fulfilled" ? health.value : null,
        });
      })
      .catch(() => setInitialData(null));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, version]);

  const templatesCard: WidgetCardProps<DocumentResponse> = {
    icon: NotepadTextDashedIcon,
    title: "Active Templates",
    initialData: initialData?.templates,
    fetchData: () =>
      import("@/aactions/template").then((m) => m.getTemplatesCount(true)),
    renderData: (data: DocumentResponse, loading: boolean) =>
      renderDataCard(
        { ...data, description: "Templates ready to use" },
        loading,
      ),
  };

  const issuedCard: WidgetCardProps<DocumentResponse> = {
    title: "Issued Certificates",
    icon: BadgeCheckIcon,
    initialData: initialData?.issuedCertificates,
    fetchData: () =>
      import("@/aactions/certificates").then((m) =>
        m.getIssuedCertificatesCount(true),
      ),
    renderData: (data: DocumentResponse, loading: boolean) =>
      renderDataCard(
        { ...data, description: "Certificates issued this month" },
        loading,
      ),
  };

  const pendingCard: WidgetCardProps<DocumentResponse> = {
    title: "Pending Certificates",
    icon: ClockFadingIcon,
    initialData: initialData?.pendingCertificates,
    fetchData: () =>
      import("@/aactions/certificates").then((m) =>
        m.getPendingCertificatesCount(true),
      ),
    renderData: (data: DocumentResponse, loading: boolean) =>
      renderDataCard({ ...data, description: "Awaiting approval" }, loading),
  };

  const healthCard: WidgetCardProps<HealthResponse> = {
    title: "System Status",
    icon: SquareActivityIcon,
    initialData: initialData?.health,
    pollInterval: 5 * 60 * 1000,
    fetchData: () => import("@/aactions/system").then((m) => m.getHealth()),
    renderData: (data: HealthResponse, loading: boolean) =>
      renderHealthCard({ ...data, description: "Last Update" }, loading),
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <WidgetCard<DocumentResponse> {...templatesCard} />
      <WidgetCard<DocumentResponse> {...issuedCard} />
      <WidgetCard<DocumentResponse> {...pendingCard} />
      <WidgetCard<HealthResponse> {...healthCard} />
    </div>
  );
};
IssuerMetrics.displayName = "WidgetCards";

export { IssuerMetrics };
