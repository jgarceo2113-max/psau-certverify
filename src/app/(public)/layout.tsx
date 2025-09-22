import { PublicRouteProvider } from "@/contexts";
import React from "react";

const PublicRouteLayout = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => {
  return <PublicRouteProvider>{children}</PublicRouteProvider>;
};

export default PublicRouteLayout;
