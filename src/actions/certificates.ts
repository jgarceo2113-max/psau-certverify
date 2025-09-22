"use server";

import { Query } from "node-appwrite";
import { createAdminClient } from "@/lib/server/appwrite";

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
