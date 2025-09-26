"use client";

import { useUser } from "@/contexts";
import { IssuerDashboard } from "./issuer";

const DashboardPage = () => {
  const { role } = useUser();

  switch (role) {
    case "admin":
      return null;
    case "issuer":
      return <IssuerDashboard />;
    case "user":
      return null;
    default:
      return null;
  }
};

export { DashboardPage };
