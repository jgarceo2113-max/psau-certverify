"use server";

import { MAX_RETRIES } from "@/features/mappings";
import { GenerationResult, StorageResult } from "@/features/mappings/lib/types";
import { createSessionClient } from "@/lib/server/appwrite";
import { NextResponse } from "next/server";
import { InputFile } from "node-appwrite/file";

export async function POST(request: Request) {
  try {
    if (!process.env.APPWRITE_STORAGE_CERTIFICATES) {
      throw new Error("APPWRITE_STORAGE_CERTIFICATES is not defined");
    }
    if (!process.env.APPWRITE_DATABASE_ID) {
      throw new Error("APPWRITE_DATABASE_ID is not defined");
    }
    if (!process.env.APPWRITE_CERTIFICATES) {
      throw new Error("APPWRITE_CERTIFICATES is not defined");
    }

    const formData = await request.formData();
    const certificateId = formData.get("id") as string;
    const recipientName = formData.get("recipientName") as string;
    const recipientEmail = formData.get("recipientEmail") as string;
    const file = formData.get("file") as File | null;

    if (!certificateId || !recipientName || !recipientEmail || !file) {
      throw new Error(
        "Missing required form data. Contact admin for assistance.",
      );
    }

    const bucketId: string = process.env.APPWRITE_STORAGE_CERTIFICATES;
    const databaseId: string = process.env.APPWRITE_DATABASE_ID;
    const collectionId: string = process.env.APPWRITE_CERTIFICATES;

    const generationResult: GenerationResult = {
      id: certificateId,
      url: "",
      meta: {
        recipientName,
        recipientEmail,
      },
    };

    const uploadCertificate = async (
      generationResult: GenerationResult,
      file: File,
      retryCount = 0,
    ): Promise<StorageResult> => {
      let fileUploaded = false;
      let imageFileId = "";

      try {
        const { storage, databases, account } = await createSessionClient();
        const currentUser = await account.get();

        // Check if file already exists
        try {
          const existingFile = await storage.getFile(
            bucketId,
            generationResult.id,
          );
          fileUploaded = true;
          imageFileId = existingFile.$id;
        } catch (error: any) {
          if (error.code !== 404) {
            throw error; // Rethrow non-404 errors
          }
          // 404 means file doesn't exist, proceed with upload
        }

        // Upload file if not already uploaded
        if (!fileUploaded) {
          const certificateBuffer = Buffer.from(await file.arrayBuffer());
          const certificateFile = await storage.createFile({
            bucketId,
            fileId: generationResult.id,
            file: InputFile.fromBuffer(certificateBuffer, file.name),
          });
          fileUploaded = true;
          imageFileId = certificateFile.$id;
        }

        // Create or update database document
        try {
          await databases.getDocument(
            databaseId,
            collectionId,
            generationResult.id,
          );
          // Document exists, optionally update or skip
          return {
            certificateId: generationResult.id,
            imageFileId,
            success: false,
            error: `Document with ID ${generationResult.id} already exists`,
          };
        } catch (error: any) {
          if (error.code !== 404) {
            throw error; // Rethrow non-404 errors
          }
          // 404 means document doesn't exist, proceed
        }

        await databases.createDocument({
          databaseId,
          collectionId,
          documentId: generationResult.id,
          data: {
            issuer: currentUser.$id,
            recipientFullName: generationResult.meta.recipientName,
            recipientEmail: generationResult.meta.recipientEmail,
            fileId: imageFileId,
          },
        });

        return {
          certificateId: generationResult.id,
          imageFileId,
          success: true,
        };
      } catch (error: any) {
        console.error(
          `Upload attempt ${retryCount + 1} failed for ${generationResult.id}:`,
          error,
        );
        if (error.type === "storage_file_already_exists") {
          // File already exists, set flag and retry document creation
          fileUploaded = true;
          imageFileId = generationResult.id; // Use ID as placeholder, will be updated on success
        }
        if (retryCount < MAX_RETRIES - 1) {
          await new Promise((resolve) =>
            setTimeout(resolve, 1000 * (retryCount + 1)),
          );
          return uploadCertificate(generationResult, file, retryCount + 1);
        }
        return {
          certificateId: generationResult.id,
          imageFileId: "",
          success: false,
          error: error instanceof Error ? error.message : "Upload failed",
        };
      }
    };

    const result = await uploadCertificate(generationResult, file);
    return NextResponse.json(result, { status: result.success ? 200 : 500 });
  } catch (error) {
    console.error("Server action error:", error);
    return NextResponse.json(
      {
        certificateId: "",
        imageFileId: "",
        success: false,
        error: error instanceof Error ? error.message : "Server action failed",
      },
      { status: 500 },
    );
  }
}
