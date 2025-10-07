import { RoleProvider } from "@/contexts";
import React from "react";

const IssuerLayout = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => (
  <RoleProvider role="issuer">{children}</RoleProvider>
);

export default IssuerLayout;
