"use server";

import { createAdminClient } from "@/lib/server/appwrite";
import { Query } from "node-appwrite";

export async function verifyCertificateId(id: string) {
  try {
    if (!id) {
      return null;
    }

    const { databases } = await createAdminClient();

    const response = await databases.listDocuments({
      databaseId: process.env.APPWRITE_DATABASE_ID!,
      collectionId: process.env.APPWRITE_CERTIFICATES!,
      queries: [Query.equal("status", ["-1", "1"]), Query.equal("$id", id)],
    });

    if (!response.documents.length) {
      return { validity: false, status: "0", id, data: null };
    }

    const certificate = response.documents[0];

    return {
      validity: true,
      id,
      status: certificate.status,
      data: {
        id,
        holderName: certificate.recipientFullName,
        issuer: certificate.issuer,
        issuanceDate: certificate.$createdAt,
      },
    };
  } catch (err) {
    return { validity: false, status: "0", id, data: null };
  }
}
