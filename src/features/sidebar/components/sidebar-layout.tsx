'use client';

const SidebarLayout = ({
  children,
}: Readonly<{ children: React.ReactNode }>) => {
  return <div>{children}</div>;
};

export { SidebarLayout as Layout };
