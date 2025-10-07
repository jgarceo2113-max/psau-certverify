import {
  DocumentResponse,
  HealthResponse,
  UsersResponse,
} from "@/aactions/shared/types";
import { WidgetLoading } from "../components/widget-card";

export const renderHealthCard = (
  data: HealthResponse & { description: string },
  loading: boolean,
) => {
  if (loading || !data) return <WidgetLoading />;
  if (!data.ok) return null;

  const res = data.data;

  return (
    <>
      <div className="text-card-foreground mb-1 text-2xl font-bold capitalize">
        {res.health}
      </div>
      <p className="text-card-foreground/60 text-xs">
        {data.description}:{" "}
        {res.timestamp && new Date(res.timestamp).toLocaleTimeString()}
      </p>
    </>
  );
};

export const renderDataCard = (
  data: ((DocumentResponse | UsersResponse) & { description: string }) | null,
  loading: boolean,
) => {
  if (loading || !data) return <WidgetLoading />;
  if (!data.ok) return null;

  const res = data.data;

  return (
    <>
      <div className="text-card-foreground mb-1 text-2xl font-bold">
        {res?.total ?? "N/A"}
      </div>
      <p className="text-card-foreground/60 text-xs">{data.description}</p>
    </>
  );
};
