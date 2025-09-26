"use client";

import { getDashboardStats } from "@/actions";
import { useUser } from "@/contexts";
import { useEffect, useMemo, useState } from "react";
import { WidgetCard } from "../../shared/components/widget-card";
import { DocumentData, ISSUER_METRICS } from "../constants/metrics";

const IssuerMetrics = () => {
  const [initialData, setInitialData] = useState<DocumentData | null>(null);
  const { user } = useUser();

  useEffect(() => {
    getDashboardStats()
      .then(setInitialData)
      .catch(() => setInitialData(null));
  }, []);

  const Issuer_Card_Config = useMemo(
    () => ISSUER_METRICS(user, initialData),
    [user, initialData],
  );

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Issuer_Card_Config.map(({ title, ...props }) => (
        <WidgetCard key={title} title={title} {...props} />
      ))}
    </div>
  );
};
IssuerMetrics.displayName = "WidgetCards";

export { IssuerMetrics };
