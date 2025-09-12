import { IssuerWidgets, TemplateManager } from './components/issuer';

const Dashboard = () => {
  return (
    <div className='flex flex-col gap-6'>
      <IssuerWidgets />
      <TemplateManager />
    </div>
  );
};

export { Dashboard };
