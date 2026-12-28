import { NextRequest, NextResponse } from 'next/server';
import { getObjectFromR2, isR2Configured } from '@/lib/r2';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ key: string[] }> }
) {
  try {
    const resolvedParams = await context.params;
    const keyParts = resolvedParams.key || [];
    const objectKey = keyParts.join('/');

    if (!objectKey) {
      return new NextResponse('Missing object key', { status: 400 });
    }

    if (!isR2Configured()) {
      return new NextResponse('Cloudflare R2 not configured', { status: 404 });
    }

    const rangeHeader = req.headers.get('range');
    const r2Response = await getObjectFromR2(objectKey, rangeHeader);

    if (!r2Response.Body) {
      return new NextResponse('Object body empty', { status: 404 });
    }

    const contentType =
      r2Response.ContentType ||
      (objectKey.endsWith('.mp4')
        ? 'video/mp4'
        : objectKey.endsWith('.webm')
        ? 'video/webm'
        : objectKey.endsWith('.webp')
        ? 'image/webp'
        : 'application/octet-stream');

    const headers = new Headers();
    headers.set('Content-Type', contentType);
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');

    if (r2Response.ContentLength !== undefined) {
      headers.set('Content-Length', String(r2Response.ContentLength));
    }
    if (r2Response.ContentRange) {
      headers.set('Content-Range', r2Response.ContentRange);
    }
    if (r2Response.ETag) {
      headers.set('ETag', r2Response.ETag);
    }

    const webStream = r2Response.Body.transformToWebStream();
    const status = r2Response.ContentRange || rangeHeader ? 206 : 200;

    return new NextResponse(webStream, {
      status,
      headers,
    });
  } catch (error: any) {
    console.warn('[R2 Stream Route Notice]:', error?.message);
    return new NextResponse('Media not found in R2', { status: 404 });
  }
}
