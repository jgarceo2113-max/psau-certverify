'use server';

import { createSessionClient } from '@/lib/server/appwrite';
import { revalidateTag, unstable_cache } from 'next/cache';
import { Databases, ID, Models, Permission, Query, Role } from 'node-appwrite';
import { InputFile } from 'node-appwrite/file';
import { getLoggedInUser } from '.';

type User = Models.User<Models.Preferences> | null;

function withCache<T>(fn: () => Promise<T>, key: string, revalidate: number) {
  const cached = unstable_cache(fn, [key], { revalidate, tags: [key] });
  return async (refresh = false) => (refresh ? fn() : cached());
}

const DatabaseId = process.env.APPWRITE_DATABASE_ID;
const Templates = process.env.APPWRITE_TEMPLATE;
const Certificates = process.env.APPWRITE_CERTIFICATES;

const TemplateBucket = process.env.APPWRITE_STORAGE_JSON;
const CoverBucket = process.env.APPWRITE_STORAGE_COVER;

// --- Core implementations (keep your original signatures) ---
async function fetchTemplateCount(userId: string, databases: Databases) {
  const result = await databases.listDocuments({
    databaseId: DatabaseId!,
    collectionId: Templates!,
    queries: [Query.equal('author', userId), Query.equal('isDeleted', false)],
  });

  return result;
}

async function fetchIssuedCertificates(userId: string, databases: Databases) {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const result = await databases.listDocuments({
    databaseId: DatabaseId!,
    collectionId: Certificates!,
    queries: [
      Query.equal('issuer', userId),
      Query.equal('status', 'valid'),
      Query.greaterThanEqual('$createdAt', startOfMonth.toISOString()),
      Query.lessThanEqual('$createdAt', endOfMonth.toISOString()),
    ],
  });

  return result;
}

async function fetchPendingCertificates(userId: string, databases: Databases) {
  const result = await databases.listDocuments({
    databaseId: DatabaseId!,
    collectionId: Certificates!,
    queries: [Query.equal('issuer', userId), Query.equal('status', 'pending')],
  });

  return result;
}

async function fetchUserTemplates(userId: string, databases: Databases) {
  const result = await databases.listDocuments({
    databaseId: DatabaseId!,
    collectionId: Templates!,
    queries: [Query.equal('author', userId), Query.equal('isDeleted', false)],
  });

  const templates = result.documents.map((row) => {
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

  return templates;
}

// --- Exported API ---
export async function getTemplateCount(user?: User, refresh = false) {
  // Get user and databases outside of cache
  const currentUser = user || (await getLoggedInUser());
  const { databases } = await createSessionClient();

  if (!currentUser) {
    throw new Error('Not authenticated');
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

export async function getIssuedCertificates(user?: User, refresh = false) {
  const currentUser = user || (await getLoggedInUser());
  const { databases } = await createSessionClient();

  if (!currentUser) {
    throw new Error('Not authenticated');
  }

  const wrappedFetch = () =>
    fetchIssuedCertificates(currentUser.$id, databases);

  const cachedFn = withCache(
    wrappedFetch,
    `issuedCertificates-${currentUser.$id}`,
    60,
  );

  return cachedFn(refresh);
}

export async function getPendingCertificates(user?: User, refresh = false) {
  const currentUser = user || (await getLoggedInUser());
  const { databases } = await createSessionClient();

  if (!currentUser) {
    throw new Error('Not authenticated');
  }

  const wrappedFetch = () =>
    fetchPendingCertificates(currentUser.$id, databases);

  const cachedFn = withCache(
    wrappedFetch,
    `pendingCertificates-${currentUser.$id}`,
    60,
  );

  return cachedFn(refresh);
}

export async function getAllTemplates(user?: User, refresh = false) {
  const currentUser = user || (await getLoggedInUser());
  const { databases } = await createSessionClient();

  if (!currentUser) {
    throw new Error('Not authenticated');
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
  if (!user) throw new Error('Unauthenticated user');

  const jsonFile = formData.get('jsonFile') as File | null;
  if (!jsonFile) throw new Error('Missing template data. Please try again');

  const screenshotFile = formData.get('screenshot') as File | null;
  if (!screenshotFile) throw new Error('Missing cover data. Please try again');

  // Metadata
  const name = formData.get('name') as string;
  const searchTags = JSON.parse((formData.get('searchTags') as string) || '[]');
  const size = JSON.parse((formData.get('size') as string) || '{}');
  const isPortrait = JSON.parse((formData.get('isPortrait') as string) || '{}');

  const templateId = formData.get('templateId') as string | null;

  if (!size?.w || !size?.h || !size?.label) {
    throw new Error(
      'Missing required size properties: width, height, or label',
    );
  }

  const baseFileName = ID.unique();
  const { databases, storage } = await createSessionClient();

  let existing: any = null;
  if (templateId) {
    existing = await databases.getDocument({
      databaseId: DatabaseId!,
      collectionId: Templates!,
      documentId: templateId,
    });
  }

  // Upload new JSON template
  const jsonBuffer = Buffer.from(await jsonFile.arrayBuffer());
  const templateData = await storage.createFile({
    bucketId: TemplateBucket!,
    fileId: ID.unique(),
    file: InputFile.fromBuffer(jsonBuffer, `${baseFileName}.json`),
    permissions: [
      Permission.read(Role.label('issuer')),
      Permission.update(Role.user(user.$id)),
      Permission.delete(Role.user(user.$id)),
    ],
  });

  // Upload template cover
  const coverImageBuffer = Buffer.from(await screenshotFile.arrayBuffer());
  const templateCoverData = await storage.createFile({
    bucketId: CoverBucket!,
    fileId: ID.unique(),
    file: InputFile.fromBuffer(coverImageBuffer, `${baseFileName}.jpeg`),
    permissions: [
      Permission.read(Role.label('issuer')),
      Permission.update(Role.user(user.$id)),
      Permission.delete(Role.user(user.$id)),
    ],
  });

  if (templateId && existing) {
    const existingData = existing.data || existing;

    // Delete old template file
    if (existingData?.jsonFileId) {
      try {
        await storage.deleteFile({
          bucketId: TemplateBucket!,
          fileId: existingData.jsonFileId,
        });
      } catch (err) {
        console.error('Cant delete JSON template:', err);
      }
    }

    // Delete old cover
    if (existingData?.coverFileId) {
      try {
        await storage.deleteFile({
          bucketId: CoverBucket!,
          fileId: existingData.coverFileId,
        });
      } catch (err) {
        console.error('Cant delete cover image:', err);
      }
    }

    const updateData: Record<string, any> = {
      jsonFileId: templateData.$id,
      coverFileId: templateCoverData.$id,
    };

    await databases.updateDocument({
      databaseId: DatabaseId!,
      collectionId: Templates!,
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
      databaseId: DatabaseId!,
      collectionId: Templates!,
      documentId,
      data: document,
    });

    revalidateTag(`userTemplates-${user.$id}`);
    revalidateTag(`templateCount-${user.$id}`);
    return { ok: true, id: documentId };
  }
}

export async function deleteTemplateById(id: string, user?: User) {
  if (!id) throw new Error('Template id is missing');
  const { databases, storage } = await createSessionClient();

  // Step 1: Fetch template
  const existing = await databases.getDocument({
    databaseId: DatabaseId!,
    collectionId: Templates!,
    documentId: id,
  });

  if (!existing) throw new Error('Template not found');

  const { jsonFileId, coverFileId } = existing;

  // Step 2: Soft delete (hide from UI immediately)
  await databases.updateDocument({
    databaseId: DatabaseId!,
    collectionId: Templates!,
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
        bucketId: TemplateBucket!,
        fileId: jsonFileId,
      });
    }
    if (coverFileId) {
      await storage.deleteFile({ bucketId: CoverBucket!, fileId: coverFileId });
    }

    // Step 5: Optional hard delete if cleanup succeeded
    await databases.deleteDocument({
      databaseId: DatabaseId!,
      collectionId: Templates!,
      documentId: id,
    });
  } catch (cleanupErr) {
    console.error(
      `Cleanup failed for template ${id}. Template is soft-deleted, retry later.`,
      cleanupErr,
    );
    // Keep the record with isDeleted = true for retry tracking
  }

  return { ok: true };
}
