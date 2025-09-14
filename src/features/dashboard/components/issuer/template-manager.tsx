'use client';

import { deleteTemplateById, getAllTemplates } from '@/actions';
import { Button } from '@/components/ui/button';
import { useToastStore } from '@/stores/toast-store';
import { PlusIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  CreateTemplateDialog,
  DeleteDialog,
  TemplateFormType,
} from '../../dialog';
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
  const [showDelete, setShowDelete] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateData | null>(
    null,
  );
  const { start, stop, error } = useToastStore(
    useShallow((s) => ({
      start: s.start,
      stop: s.stopSuccess,
      error: s.stopError,
    })),
  );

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
  const handleDeleteTemplate = useCallback(
    (id: TemplateId) => {
      if (!data.templates) return;
      const selected = data.templates.filter((t) => t.id === id)[0];
      if (selected) {
        setSelectedTemplate(selected);
        setShowDelete(true);
      }
    },
    [data.templates],
  );
  const deleteConfirm = useCallback(async () => {
    if (!selectedTemplate) return;
    try {
      start('Deleting Template');
      await deleteTemplateById(selectedTemplate.id);
      stop('Deleted succesfully');
    } catch (err) {
      console.error(err);
      error('Delete failed!', 'Something went wrong');
    }
  }, [selectedTemplate, start, stop, error]);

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

      <DeleteDialog
        open={showDelete}
        onOpenChange={(o) => !o && setShowDelete(o)}
        name={selectedTemplate?.name}
        onDelete={deleteConfirm}
      />
    </div>
  );
};

export { TemplateManager };
