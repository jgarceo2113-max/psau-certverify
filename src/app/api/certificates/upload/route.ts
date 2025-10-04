"use server";

import { getLoggedInUser } from "@/aactions/auth";
import { getEnv } from "@/aactions/shared/utils";
import { createSessionClient } from "@/lib/server/appwrite";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { ID } from "node-appwrite";
import { InputFile } from "node-appwrite/file";

export async function POST(request: Request) {
  console.log("UPLOAD HIT at", new Date().toISOString());
  try {
    const {
      databaseId,
      certificates: collectionId,
      certificatesBucket: bucketId,
    } = getEnv();

    const { storage, databases } = await createSessionClient();
    const currentUser = await getLoggedInUser();
    if (!currentUser) {
      throw new Error("No session");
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

    console.log("Processing upload for:", certificateId, recipientName);
    // Upload certificate file
    const certificateBuffer = Buffer.from(await file.arrayBuffer());
    const certificateFile = await storage.createFile({
      bucketId,
      fileId: ID.unique(),
      file: InputFile.fromBuffer(certificateBuffer, file.name),
    });

    const fileId = certificateFile.$id;

    await databases.createDocument({
      databaseId,
      collectionId,
      documentId: certificateId,
      data: {
        issuer: currentUser.$id,
        recipientFullName: recipientName,
        recipientEmail: recipientEmail,
        fileId,
      },
    });

    revalidateTag(`certificates-${currentUser.$id}`);

    return NextResponse.json(
      {
        certificateId,
        imageFileId: fileId,
        success: true,
      },
      { status: 200 },
    );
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
