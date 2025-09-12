export interface TemplateMeta {
  author: string;
  date_created: string;
  date_modified: string;
  isShared: boolean;
  orientation: number;
  size: {
    w: number;
    h: number;
    label: string;
  };
  tags: string[];
}

export interface TemplateData {
  id: string;
  name: string;
  preview: string;
  json: string;
  meta: TemplateMeta;
}

export type TemplateId = TemplateData['id'];

export interface TemplateActions {
  onUseTemplate: (id: TemplateData['id']) => void;
  onEditTemplate: (id: TemplateData['id']) => void;
  onViewProperties: (id: TemplateData['id']) => void;
  onDeleteTemplate: (id: TemplateData['id']) => void;
}
