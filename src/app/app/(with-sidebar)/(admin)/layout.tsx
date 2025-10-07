import { RoleProvider } from "@/contexts";
import React from "react";

const AdminLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <RoleProvider role="admin">{children}</RoleProvider>
);

export default AdminLayout;
