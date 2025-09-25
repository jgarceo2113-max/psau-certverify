"use server";

import { createSessionClient } from "@/lib/server/appwrite";
import { revalidateTag } from "next/cache";
import { type Databases, ID, Permission, Query, Role } from "node-appwrite";
import { InputFile } from "node-appwrite/file";
import { getLoggedInUser } from ".";
import { Document, User } from "./types";
import { validateEnvVars, withCache } from "./utils";

// --- Core implementations (keep your original signatures) ---
async function fetchTemplateCount(userId: string, databases: Databases) {
  const { databaseId, templates } = validateEnvVars();

  const result = await databases.listDocuments({
    databaseId: databaseId,
    collectionId: templates,
    queries: [Query.equal("author", userId), Query.equal("isDeleted", false)],
  });

  return result;
}

async function fetchUserTemplates(userId: string, databases: Databases) {
  const { databaseId, templates } = validateEnvVars();

  const result = await databases.listDocuments({
    databaseId: databaseId,
    collectionId: templates,
    queries: [Query.equal("author", userId), Query.equal("isDeleted", false)],
  });

  const templatesData = result.documents.map((row) => {
    return {
      id: row.$id,
      name: row.name,
      preview: row.coverFileId,
      json: row.jsonFileId,
      meta: {
        author: row.author,
        date_created: row.$createdAt,
        date_modified: row.$updatedAt,
        isPortrait: row.isPortrait,
        size: {
          w: row.width,
          h: row.height,
          paper: row.paper,
        },
        searchTags: row.searchTags,
      },
    };
  });

  return templatesData;
}

// --- Exported API ---
export async function getTemplateCount(user?: User, refresh = false) {
  // Get user and databases outside of cache
  const currentUser = user || (await getLoggedInUser());
  const { databases } = await createSessionClient();

  if (!currentUser) {
    throw new Error("Not authenticated");
  }

  // Create parameterless wrapper that captures user and databases
  const wrappedFetch = () => fetchTemplateCount(currentUser.$id, databases);

  const cachedFn = withCache(
    wrappedFetch,
    `templateCount-${currentUser.$id}`,
    60,
  );

  return cachedFn(refresh);
}

export async function getAllTemplates(user?: User, refresh = false) {
  const currentUser = user || (await getLoggedInUser());
  const { databases } = await createSessionClient();

  if (!currentUser) {
    throw new Error("Not authenticated");
  }

  const wrappedFetch = () => fetchUserTemplates(currentUser.$id, databases);

  const cachedFn = withCache(
    wrappedFetch,
    `userTemplates-${currentUser.$id}`,
    60,
  );

  return cachedFn(refresh);
}

export async function saveTemplate(formData: FormData, user: User) {
  const { databaseId, templates, templateBucket, coverBucket } =
    validateEnvVars();

  if (!user) throw new Error("Unauthenticated user");

  const jsonFile = formData.get("jsonFile") as File | null;
  if (!jsonFile) throw new Error("Missing template data. Please try again");

  const screenshotFile = formData.get("screenshot") as File | null;
  if (!screenshotFile) throw new Error("Missing cover data. Please try again");

  // Metadata
  const name = formData.get("name") as string;
  const searchTags = JSON.parse((formData.get("searchTags") as string) || "[]");
  const size = JSON.parse((formData.get("size") as string) || "{}");
  const isPortrait = JSON.parse((formData.get("isPortrait") as string) || "{}");

  const templateId = formData.get("templateId") as string | null;

  if (!size?.w || !size?.h || !size?.label) {
    throw new Error(
      "Missing required size properties: width, height, or label",
    );
  }

  const baseFileName = ID.unique();
  const { databases, storage } = await createSessionClient();

  let existing: Document | null = null;
  if (templateId) {
    existing = await databases.getDocument({
      databaseId: databaseId,
      collectionId: templates,
      documentId: templateId,
    });
  }

  // Upload new JSON template
  const jsonBuffer = Buffer.from(await jsonFile.arrayBuffer());
  const templateData = await storage.createFile({
    bucketId: templateBucket,
    fileId: ID.unique(),
    file: InputFile.fromBuffer(jsonBuffer, `${baseFileName}.json`),
    permissions: [
      Permission.read(Role.label("issuer")),
      Permission.update(Role.user(user.$id)),
      Permission.delete(Role.user(user.$id)),
    ],
  });

  // Upload template cover
  const coverImageBuffer = Buffer.from(await screenshotFile.arrayBuffer());
  const templateCoverData = await storage.createFile({
    bucketId: coverBucket,
    fileId: ID.unique(),
    file: InputFile.fromBuffer(coverImageBuffer, `${baseFileName}.jpeg`),
    permissions: [
      Permission.read(Role.label("issuer")),
      Permission.update(Role.user(user.$id)),
      Permission.delete(Role.user(user.$id)),
    ],
  });

  if (templateId && existing) {
    // biome-ignore lint/suspicious/noExplicitAny: handling variable document structure from Appwrite
    const existingData = (existing as any).data || existing;

    // Delete old template file
    if (existingData?.jsonFileId) {
      try {
        await storage.deleteFile({
          bucketId: templateBucket,
          fileId: existingData.jsonFileId,
        });
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Unexpected error occured";
        console.error("Cant delete JSON template:", message);
      }
    }

    // Delete old cover
    if (existingData?.coverFileId) {
      try {
        await storage.deleteFile({
          bucketId: coverBucket,
          fileId: existingData.coverFileId,
        });
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Unexpected error occured";
        console.error("Cant delete cover image:", message);
      }
    }

    const updateData: Record<string, string> = {
      jsonFileId: templateData.$id,
      coverFileId: templateCoverData.$id,
    };

    await databases.updateDocument({
      databaseId: databaseId,
      collectionId: templates,
      documentId: templateId,
      data: updateData,
    });

    revalidateTag(`userTemplates-${user.$id}`);
    return { ok: true, id: templateId };
  } else {
    const document = {
      author: user.$id,
      name,
      coverFileId: templateCoverData.$id,
      jsonFileId: templateData.$id,
      width: size.w,
      height: size.h,
      paper: size.label,
      isPortrait,
      searchTags,
    };

    const documentId = ID.unique();
    await databases.createDocument({
      databaseId: databaseId,
      collectionId: templates,
      documentId,
      data: document,
    });

    revalidateTag(`userTemplates-${user.$id}`);
    revalidateTag(`templateCount-${user.$id}`);
    return { ok: true, id: documentId };
  }
}

export async function deleteTemplateById(id: string, user?: User) {
  const { databaseId, templates, templateBucket, coverBucket } =
    validateEnvVars();

  if (!id) throw new Error("Template id is missing");
  const { databases, storage } = await createSessionClient();

  // Step 1: Fetch template
  const existing = await databases.getDocument({
    databaseId: databaseId,
    collectionId: templates,
    documentId: id,
  });

  if (!existing) throw new Error("Template not found");

  const { jsonFileId, coverFileId } = existing;

  // Step 2: Soft delete (hide from UI immediately)
  await databases.updateDocument({
    databaseId: databaseId,
    collectionId: templates,
    documentId: id,
    data: { isDeleted: true },
  });

  // Step 3: Revalidate caches
  if (user) {
    revalidateTag(`userTemplates-${user.$id}`);
    revalidateTag(`templateCount-${user.$id}`);
  }

  // Step 4: Cleanup storage (best effort)
  try {
    if (jsonFileId) {
      await storage.deleteFile({
        bucketId: templateBucket,
        fileId: jsonFileId,
      });
    }
    if (coverFileId) {
      await storage.deleteFile({ bucketId: coverBucket, fileId: coverFileId });
    }

    // Step 5: Optional hard delete if cleanup succeeded
    await databases.deleteDocument({
      databaseId: databaseId,
      collectionId: templates,
      documentId: id,
    });
  } catch (cleanupErr) {
    console.error(
      `Cleanup failed for template ${id}. Template is soft-deleted, retry later.`,
      cleanupErr,
    );
  }

  return { ok: true };
}
