import { unstable_cache } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import type { Storage } from "node-appwrite";
import { createSessionClient } from "@/lib/server/appwrite";

const BUCKET_ID = process.env.APPWRITE_STORAGE_JSON;

const getTemplateFile = unstable_cache(
  async (fileId: string, storage: Storage, bucketId: string) => {
    return storage.getFileDownload({ bucketId, fileId });
  },
  ["template-json"],
  { revalidate: 60 },
);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const fileId = searchParams.get("fileId");

  if (!fileId) {
    return NextResponse.json({ error: "Missing fileId" }, { status: 400 });
  }

  if (!BUCKET_ID) {
    return NextResponse.json(
      { error: "APPWRITE_STORAGE_JSON is not defined" },
      { status: 400 },
    );
  }

  try {
    const { storage } = await createSessionClient();
    const fileObject = await getTemplateFile(fileId, storage, BUCKET_ID);

    return new NextResponse(JSON.stringify(fileObject), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("API Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
