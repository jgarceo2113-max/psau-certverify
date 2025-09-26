import { Document } from "@/types";
import { WidgetLoading } from "../components/widget-card";
import { StatusData } from "../types";

export const renderStatusCard = (
  data: Partial<StatusData>,
  loading: boolean,
) => {
  if (loading || !data) return <WidgetLoading />;
  return (
    <>
      <div className="text-card-foreground mb-1 text-2xl font-bold capitalize">
        {data.health}
      </div>
      <p className="text-card-foreground/60 text-xs">
        {data.description}:{" "}
        {data.timestamp && new Date(data.timestamp).toLocaleTimeString()}
      </p>
    </>
  );
};

export const renderDataCard = (
  data: (Partial<Document> & { description: string }) | null,
  loading: boolean,
) => {
  if (loading || !data) return <WidgetLoading />;

  return (
    <>
      <div className="text-card-foreground mb-1 text-2xl font-bold">
        {data.total ?? "N/A"}
      </div>
      <p className="text-card-foreground/60 text-xs">{data.description}</p>
    </>
  );
};
