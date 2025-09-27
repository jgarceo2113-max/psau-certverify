"use client";

import { deleteTemplateById, getAllTemplates } from "@/actions";
import { Button } from "@/components/ui/button";
import { PAPER_SIZE_MAP } from "@/features/dashboard/shared/constants/paper";
import { useTemplateStore } from "@/features/editor/lib/stores";
import { useToastStore } from "@/stores/toast-store";
import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { CreateTemplateDialog, DeleteDialog } from "../../dialogs";
import { TemplateFormType } from "../../dialogs/create-dialog/create.schema";
import { Template, TemplateId } from "../../types/templates";
import { TemplateGrid } from "./template-grid";

export const Header = ({
  onCreateTemplate,
}: {
  onCreateTemplate: () => void;
}) => {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h3 className="text-2xl font-bold">Your Templates</h3>
        <p className="text-muted-foreground mt-1">
          Create and manage your certificate templates
        </p>
      </div>
      <Button size="lg" onClick={onCreateTemplate}>
        <PlusIcon /> Create New Template
      </Button>
    </div>
  );
};
Header.displayName = "TemplateManagerHeader";

const TemplateManager = () => {
  const [showCreate, setShowCreate] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    null,
  );
  const router = useRouter();

  const { start, stop, error } = useToastStore(
    useShallow((s) => ({
      start: s.start,
      stop: s.stopSuccess,
      error: s.stopError,
    })),
  );

  const [data, setData] = useState<{
    templates: Template[] | null;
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

  useEffect(() => {
    fetchAllTemplates();
  }, [fetchAllTemplates]);

  const handleCreateTemplate = useCallback(
    (template: TemplateFormType) => {
      const { setName, setSize, setMeta, setId, setJsonId } =
        useTemplateStore.getState();
      const size = PAPER_SIZE_MAP[template.paperSize];

      const isPortrait = template.isPortrait;
      const w = isPortrait ? size.width : size.height;
      const h = isPortrait ? size.height : size.width;

      setName(template.name);
      setSize(w, h, size.label);
      setMeta({
        searchTags: template.searchTags,
        isPortrait: template.isPortrait,
      });
      setId(null);
      setJsonId(null);

      router.push("/app/editor");
      start("Creating new template...");
    },
    [router, start],
  );

  const handleUseTemplate = useCallback(
    (id: TemplateId) => {
      if (!id || !data.templates) return;
      const selected = data.templates.filter((t) => t.id === id)[0];
      if (selected) {
        router.push(`/app/mapping/${selected.json}`);
        start("Loading Template");
      }
    },
    [data.templates, router, start],
  );
  const handleEditTemplate = useCallback(
    (id: TemplateId) => {
      if (!id || !data.templates) return;
      const selected = data.templates.filter((t) => t.id === id)[0];

      if (selected) {
        const { setName, setSize, setMeta, setId, setJsonId } =
          useTemplateStore.getState();

        setId(selected.id);
        setJsonId(selected.json);
        setName(selected.name);

        const size = selected.meta.size;
        setSize(size.w, size.h, size.paper);
        setMeta(selected.meta);

        router.push("/app/editor");
        start("Loading Template");
      }
    },
    [data.templates, router, start],
  );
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
      start("Deleting Template");
      await deleteTemplateById(selectedTemplate.id);

      // Optimistically remove from local state
      setData((prev) => ({
        ...prev,
        templates: prev.templates
          ? prev.templates.filter((t) => t.id !== selectedTemplate.id)
          : [],
      }));

      stop("Deleted successfully");
    } catch (err) {
      console.error(err);
      error("Delete failed!", "Something went wrong");
    }
  }, [selectedTemplate, start, stop, error]);

  return (
    <div className="space-y-4">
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
