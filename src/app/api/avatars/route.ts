import { createAdminClient } from '@/lib/server/appwrite';
import { unstable_cache } from 'next/cache';
import { NextResponse } from 'next/server';

const getCachedFilePreview = unstable_cache(
  async (bucketId: string, fileId: string) => {
    console.log('CALLED');
    const { storage } = await createAdminClient();
    const arrayBuffer = await storage.getFilePreview({ bucketId, fileId });
    return Buffer.from(arrayBuffer);
  },
  ['file-preview'],
  {
    revalidate: 3600,
    tags: ['file-preview'],
  },
);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const fileId = searchParams.get('fileId');

  if (!fileId) {
    return new NextResponse('File ID required', { status: 400 });
  }

  const bucketId = process.env.APPWRITE_STORAGE_AVATAR!;

  try {
    const buffer = await getCachedFilePreview(bucketId, fileId);
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Error getting file preview:', error);
    return new NextResponse('Not found', { status: 404 });
  }
}
