// storageUtils.ts
import { createSessionClient } from "@/lib/server/appwrite";
import {
  CERTIFICATES_COLLECTION_ID,
  DATABASE_ID,
  MAX_RETRIES,
  STORAGE_BUCKET_ID,
} from "../constants";
import { GenerationResult, StorageResult } from "../type";

export const uploadCertificateToStorage = async (
  generationResult: GenerationResult,
  retryCount = 0,
): Promise<StorageResult> => {
  if (!STORAGE_BUCKET_ID) {
    throw new Error("APPWRITE_STORAGE_CERTIFICATES is not defined");
  }

  if (!DATABASE_ID) {
    throw new Error("APPWRITE_DATABASE_ID is not defined");
  }

  if (!CERTIFICATES_COLLECTION_ID) {
    throw new Error("APPWRITE_CERTIFICATES is not defined");
  }

  try {
    const response = await fetch(generationResult.url);
    const blob = await response.blob();
    const file = new File([blob], `certificate-${generationResult.id}.png`, {
      type: "image/png",
    });

    const { storage, databases } = await createSessionClient();
    const uploadedFile = await storage.createFile(
      STORAGE_BUCKET_ID,
      generationResult.id,
      file,
    );

    await databases.createDocument(
      DATABASE_ID,
      CERTIFICATES_COLLECTION_ID,
      generationResult.id,
      {
        certificateId: generationResult.id,
        recipientName: generationResult.meta.recipientName,
        recipientEmail: generationResult.meta.recipientEmail,
        imageFile: uploadedFile.$id,
      },
    );

    return {
      certificateId: generationResult.id,
      imageFileId: uploadedFile.$id,
      success: true,
    };
  } catch (error) {
    console.error(
      `Upload attempt ${retryCount + 1} failed for ${generationResult.id}:`,
      error,
    );
    if (retryCount < MAX_RETRIES - 1) {
      await new Promise((resolve) =>
        setTimeout(resolve, 1000 * (retryCount + 1)),
      );
      return uploadCertificateToStorage(generationResult, retryCount + 1);
    }
    return {
      certificateId: generationResult.id,
      imageFileId: "",
      success: false,
      error: error instanceof Error ? error.message : "Upload failed",
    };
  }
};
