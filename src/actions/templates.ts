'use server';

import { createSessionClient } from '@/lib/server/appwrite';
import { unstable_cache } from 'next/cache';
import { Databases, Models, Query } from 'node-appwrite';
import { getLoggedInUser } from '.';

type User = Models.User<Models.Preferences> | null;

function withCache<T>(fn: () => Promise<T>, key: string, revalidate: number) {
  const cached = unstable_cache(fn, [key], { revalidate });
  return async (refresh = false) => (refresh ? fn() : cached());
}

const DatabaseId = process.env.APPWRITE_DATABASE_ID;
const Templates = process.env.APPWRITE_TEMPLATE;
const Certificates = process.env.APPWRITE_CERTIFICATES;

// --- Core implementations (keep your original signatures) ---
async function fetchTemplateCount(userId: string, databases: Databases) {
  const result = await databases.listDocuments({
    databaseId: DatabaseId!,
    collectionId: Templates!,
    queries: [Query.equal('author', userId)],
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
      Query.greaterThanEqual('issuedDate', startOfMonth.toISOString()),
      Query.lessThanEqual('issuedDate', endOfMonth.toISOString()),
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
    queries: [Query.equal('author', userId)],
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
        isShared: row.isShared,
        isPortrait: row.isPortrait,
        size: {
          w: row.width,
          h: row.height,
          paper: row.paper,
        },
        tags: row.tags,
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
    100,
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
    100,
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
    100,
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
    100,
  );

  return cachedFn(refresh);
}

export async function deleteTemplateById(id: string) {
  try {
    const { databases } = await createSessionClient();

    if (!id) {
      throw new Error('Template id is missing');
    }

    await databases.deleteDocument({
      databaseId: DatabaseId!,
      collectionId: Templates!,
      documentId: id,
    });

    return { ok: true };
  } catch (err) {
    throw err;
  }
}
