import { NextRequest, NextResponse } from 'next/server';
import {
  isR2Configured,
  ensureR2BucketCors,
  createR2PresignedPutUrl,
} from '@/lib/r2';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    if (!isR2Configured()) {
      return NextResponse.json(
        {
          success: false,
          configured: false,
          error: 'Cloudflare R2 credentials are not configured in environment variables.',
        },
        { status: 400 }
      );
    }

    const body = await req.json();
    const filename = body.filename || `video-${Date.now()}.mp4`;
    const contentType = body.contentType || 'video/mp4';

    // Automatically ensure CORS is enabled on the R2 bucket for direct browser PUT
    await ensureR2BucketCors();

    const presigned = createR2PresignedPutUrl({
      filename,
      contentType,
      expiresIn: 3600,
    });

    return NextResponse.json({
      success: true,
      configured: true,
      ...presigned,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Failed to generate R2 presigned URL.',
      },
      { status: 500 }
    );
  }
}
