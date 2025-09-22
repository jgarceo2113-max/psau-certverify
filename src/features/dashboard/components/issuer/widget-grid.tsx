"use client";

import {
  BadgeCheckIcon,
  ClockFadingIcon,
  NotepadTextDashedIcon,
  SquareActivityIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getDashboardStats } from "@/actions";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@/contexts";
import type { WidgetCardProps } from "../../types";
import { WidgetCard } from "../shared";

const SkeletonContent = () => (
  <>
    <Skeleton className="mt-2 mb-2 h-(--text-2xl) w-1/4 bg-(--b)" />
    <Skeleton className="h-(--text-xs) w-1/2 bg-(--b)" />
  </>
);

const IssuerWidgets = () => {
  const [initialData, setInitialData] = useState<any | null>(null);
  const { user } = useUser();

  useEffect(() => {
    getDashboardStats()
      .then(setInitialData)
      .catch(() => setInitialData(null));
  }, []);

  const renderData = useCallback(
    (data: Record<string, any>, loading: boolean) => {
      if (loading || !data) return <SkeletonContent />;
      return (
        <>
          <div className="text-card-foreground mb-1 text-2xl font-bold">
            {data.total ?? "N/A"}
          </div>
          <p className="text-card-foreground/60 text-xs">{data.description}</p>
        </>
      );
    },
    [],
  );

  const renderStatus = useCallback(
    (data: Record<string, any>, loading: boolean) => {
      if (loading || !data) return <SkeletonContent />;
      return (
        <>
          <div className="text-card-foreground mb-1 text-2xl font-bold capitalize">
            {data.health}
          </div>
          <p className="text-card-foreground/60 text-xs">
            {data.description}: {new Date(data.timestamp).toLocaleTimeString()}
          </p>
        </>
      );
    },
    [],
  );

  const widgets: WidgetCardProps[] = useMemo(
    () => [
      {
        icon: NotepadTextDashedIcon,
        title: "Active Templates",
        initialData: initialData?.templates,
        fetchData: () =>
          import("@/actions").then((m) => m.getTemplateCount(user, true)),
        renderData: (data, loading) =>
          renderData(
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
          renderData(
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
          renderData({ ...data, description: "Awaiting approval" }, loading),
      },
      {
        title: "System Status",
        icon: SquareActivityIcon,
        initialData: initialData?.health,
        pollInterval: 5 * 60 * 1000, // 5 Minutes
        fetchData: () => import("@/actions").then((m) => m.getHealth()),
        renderData: (data, loading) =>
          renderStatus({ ...data, description: "Last Update" }, loading),
      },
    ],
    [initialData, renderData, renderStatus, user],
  );

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {widgets.map(({ title, ...props }) => (
        <WidgetCard key={title} title={title} {...props} />
      ))}
    </div>
  );
};

export { IssuerWidgets };
