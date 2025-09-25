"use server";

import { createAdminClient, createSessionClient } from "@/lib/server/appwrite";
import { Databases, Query } from "node-appwrite";
import { getLoggedInUser } from ".";
import { User } from "./types";
import { validateEnvVars, withCache } from "./utils";

export async function verifyCertificateId(id: string) {
  try {
    if (!id) {
      return { ok: false, error: "Certificate ID is required" };
    }

    const databaseId = process.env.APPWRITE_DATABASE_ID;
    const collectionId = process.env.APPWRITE_CERTIFICATES;

    if (!databaseId) {
      throw new Error("APPWRITE_DATABASE_ID is not defined");
    }
    if (!collectionId) {
      throw new Error("APPWRITE_CERTIFICATES is not defined");
    }

    const { databases } = await createAdminClient();
    const response = await databases.listDocuments({
      databaseId,
      collectionId,
      queries: [Query.equal("status", ["-1", "1"]), Query.equal("$id", id)],
    });

    if (!response.documents.length) {
      return {
        ok: true,
        error: "Certificate not found or invalid status",
        data: { validity: false, status: "0", id, data: null },
      };
    }

    const certificate = response.documents[0];
    return {
      ok: true,
      data: {
        validity: true,
        id,
        status: certificate.status,
        data: {
          id,
          holderName: certificate.recipientFullName,
          issuer: certificate.issuer,
          issuanceDate: certificate.$createdAt,
        },
      },
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to verify certificate";
    return { ok: false, error: message };
  }
}

async function fetchIssuedCertificates(userId: string, databases: Databases) {
  const { databaseId, certificates } = validateEnvVars();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const result = await databases.listDocuments({
    databaseId: databaseId,
    collectionId: certificates,
    queries: [
      Query.equal("issuer", userId),
      Query.equal("status", "1"),
      Query.greaterThanEqual("$createdAt", startOfMonth.toISOString()),
      Query.lessThanEqual("$createdAt", endOfMonth.toISOString()),
    ],
  });

  return result;
}

async function fetchPendingCertificates(userId: string, databases: Databases) {
  const { databaseId, certificates } = validateEnvVars();

  const result = await databases.listDocuments({
    databaseId: databaseId,
    collectionId: certificates,
    queries: [Query.equal("issuer", userId), Query.equal("status", "0")],
  });

  return result;
}

export async function getIssuedCertificates(user?: User, refresh = false) {
  const currentUser = user || (await getLoggedInUser());
  const { databases } = await createSessionClient();

  if (!currentUser) {
    throw new Error("Not authenticated");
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
    throw new Error("Not authenticated");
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
