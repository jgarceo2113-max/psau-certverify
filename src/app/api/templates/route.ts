import { createSessionClient } from '@/lib/server/appwrite';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const fileId = searchParams.get('fileId');

  if (!fileId)
    return NextResponse.json({ error: 'Missing fileId' }, { status: 400 });

  const BUCKET_ID = process.env.APPWRITE_STORAGE_JSON!;
  const { storage } = await createSessionClient();

  try {
    const fileObject = await storage.getFileDownload({
      bucketId: BUCKET_ID,
      fileId,
    });

    return new NextResponse(JSON.stringify(fileObject), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('API Error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    );
  }
}
