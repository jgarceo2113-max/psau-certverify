import { IssuerWidgets, TemplateManager } from "./components/issuer";

const DashboardPage = () => {
  return (
    <div className="flex flex-col gap-6">
      <IssuerWidgets />
      <TemplateManager />
    </div>
  );
};

export { DashboardPage };
