import type { Models as ClientModels } from "appwrite";
import type { Models as ServerModels } from "node-appwrite";

export type User = ClientModels.User<ClientModels.Preferences> | null;

export type UserRole = "admin" | "issuer" | "user" | null;

export type PromiseError = { error: string };
export type Document = ServerModels.DocumentList<ServerModels.DefaultDocument>;
