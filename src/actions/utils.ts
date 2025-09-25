import { unstable_cache } from "next/cache";
import { EnvVars } from "./types";

export function withCache<T>(
  fn: () => Promise<T>,
  key: string,
  revalidate: number,
) {
  const cached = unstable_cache(fn, [key], { revalidate, tags: [key] });
  return async (refresh = false) => (refresh ? fn() : cached());
}

export function validateEnvVars(): EnvVars {
  const requiredVars: Record<keyof EnvVars, string> = {
    databaseId: "APPWRITE_DATABASE_ID",
    templates: "APPWRITE_TEMPLATE",
    certificates: "APPWRITE_CERTIFICATES",
    certificatesBucket: "APPWRITE_STORAGE_CERTIFICATES",
    templateBucket: "APPWRITE_STORAGE_JSON",
    coverBucket: "APPWRITE_STORAGE_COVER",
    avatarBucket: "APPWRITE_STORAGE_AVATAR",
  };

  const result = {} as EnvVars;

  for (const [key, envVar] of Object.entries(requiredVars)) {
    const value = process.env[envVar];
    if (!value) throw new Error(`${envVar} is not defined`);
    result[key as keyof EnvVars] = value;
  }

  return result;
}
