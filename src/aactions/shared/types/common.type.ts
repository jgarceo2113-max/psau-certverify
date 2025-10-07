import { Models } from "node-appwrite";

export type User = Models.User<Models.Preferences> | null;
export type Document = Models.Document;
export type DefaultDocument = Models.DocumentList<Models.DefaultDocument>;
export type UsersList = Models.UserList<Models.Preferences>;

export interface EnvVars {
  baseUrl: string;
  cookie: string;
  databaseId: string;
  templates: string;
  certificates: string;
  certificatesBucket: string;
  templateBucket: string;
  coverBucket: string;
  avatarBucket: string;
}

export interface TemplateMeta {
  date_created: string;
  date_modified: string;
  isPortrait: boolean;
  size: {
    w: number;
    h: number;
    paper: string;
  };
}

export interface Template {
  id: string;
  name: string;
  preview: string;
  json: string;
  meta: TemplateMeta;
}

/** Certificate Types */
export type Ordering = "asc" | "desc";
export type Status = "-1" | "0" | "1" | "any";

export interface Certificate extends Document {
  issuer: string;
  recipientFullName: string;
  fileId: string;
  status: Status;
  recipientEmail: string;
  isDeleted: boolean;
}
