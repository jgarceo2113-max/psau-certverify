"use client";
import { useUser } from "@/contexts";
import { AdminDashboard } from "./admin";
import { IssuerDashboard } from "./issuer";

const DashboardPage = () => {
  const { role } = useUser();

  switch (role) {
    case "admin":
      return <AdminDashboard />;
    case "issuer":
      return <IssuerDashboard />;
    default:
      return null;
  }
};

export { DashboardPage };
