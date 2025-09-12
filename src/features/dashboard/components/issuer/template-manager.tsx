'use client';

import { getAllTemplates } from '@/actions';
import { Button } from '@/components/ui/button';
import { PlusIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CreateTemplateDialog, TemplateFormType } from '../../dialog';
import { TemplateData, TemplateId } from '../../types';
import { TemplateGrid } from './template-grid';

export const Header = ({
  onCreateTemplate,
}: {
  onCreateTemplate: () => void;
}) => {
  return (
    <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
      <div>
        <h3 className='text-2xl font-bold'>Your Templates</h3>
        <p className='text-muted-foreground mt-1'>
          Create and manage your certificate templates
        </p>
      </div>
      <Button size='lg' onClick={onCreateTemplate}>
        <PlusIcon /> Create New Template
      </Button>
    </div>
  );
};
Header.displayName = 'TemplateManagerHeader';

const TemplateManager = () => {
  const [showCreate, setShowCreate] = useState(false);

  const [data, setData] = useState<{
    templates: TemplateData[] | null;
    error: string | null;
  }>({
    templates: null,
    error: null,
  });

  const fetchAllTemplates = useCallback(() => {
    setData({ templates: null, error: null });
    getAllTemplates()
      .then((t) => setData({ templates: t, error: null }))
      .catch((err) => {
        setData({ templates: null, error: err.message });
      });
  }, []);

  useEffect(() => fetchAllTemplates, []);

  const handleCreateTemplate = useCallback((template: TemplateFormType) => {
    alert(JSON.stringify(template));
  }, []);

  const handleUseTemplate = useCallback((id: TemplateId) => {
    alert(`USING ${id}`);
  }, []);
  const handleEditTemplate = useCallback((id: TemplateId) => {
    alert(`EDITING ${id}`);
  }, []);
  const handleDeleteTemplate = useCallback((id: TemplateId) => {
    alert(`DELETING ${id}`);
  }, []);

  return (
    <div className='space-y-4'>
      <Header onCreateTemplate={() => setShowCreate(true)} />

      <CreateTemplateDialog
        open={showCreate}
        onOpenChange={(o) => !o && setShowCreate(o)}
        onSubmit={handleCreateTemplate}
      />

      <TemplateGrid
        data={data}
        refetch={fetchAllTemplates}
        onUseTemplate={handleUseTemplate}
        onEditTemplate={handleEditTemplate}
        onDeleteTemplate={handleDeleteTemplate}
      />
    </div>
  );
};

export { TemplateManager };
