import { unstable_cache } from "next/cache";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/server/appwrite";

const getCoverPreview = unstable_cache(
  async (bucketId: string, fileId: string) => {
    const { storage } = await createAdminClient();
    const arrayBuffer = await storage.getFilePreview({ bucketId, fileId });
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    return base64;
  },
  ["template-cover"],
  {
    revalidate: 3600,
    tags: ["template-cover"],
  },
);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const fileId = searchParams.get("fileId");
  if (!fileId) {
    return new NextResponse("Cover ID required", { status: 400 });
  }

  const bucketId = process.env.APPWRITE_STORAGE_COVER;
  if (!bucketId) {
    throw new Error("APPWRITE_STORAGE_COVER is not defined");
  }

  try {
    const base64 = await getCoverPreview(bucketId, fileId);
    const buffer = Buffer.from(base64, "base64");

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("Error getting file preview:", error);
    return new NextResponse("Not found", { status: 404 });
  }
}
