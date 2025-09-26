export interface TemplateMeta {
  date_created: string;
  date_modified: string;
  isPortrait: boolean;
  size: {
    w: number;
    h: number;
    paper: string;
  };
  searchTags: string[];
}

export interface Template {
  id: string;
  name: string;
  preview: string;
  json: string;
  meta: TemplateMeta;
}

export type TemplateId = Template["id"];

export interface TemplateActions {
  onUseTemplate: (id: Template["id"]) => void;
  onEditTemplate: (id: Template["id"]) => void;
  onViewProperties: (id: Template["id"]) => void;
  onDeleteTemplate: (id: Template["id"]) => void;
}
