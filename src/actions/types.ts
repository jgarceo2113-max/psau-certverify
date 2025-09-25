import { Models } from "node-appwrite";

export type User = Models.User<Models.Preferences> | null;

export type Document = Models.Document;

export interface EnvVars {
  databaseId: string;
  templates: string;
  certificates: string;
  certificatesBucket: string;
  templateBucket: string;
  coverBucket: string;
  avatarBucket: string;
}
