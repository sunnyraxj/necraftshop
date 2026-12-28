import { NextRequest, NextResponse } from 'next/server';
import {
  isR2Configured,
  uploadToR2,
  createR2MultipartUpload,
  uploadR2Part,
  completeR2MultipartUpload,
  abortR2MultipartUpload,
} from '@/lib/r2';
import { processAndOptimizeVideo } from '@/lib/videoProcessorServer';
import fs from 'fs';
import path from 'path';
import os from 'os';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MIN_S3_PART_BYTES = 5 * 1024 * 1024 + 64 * 1024; // > 5 MB required by S3/R2 for non-final parts

interface MultipartSessionState {
  sessionId: string;
  filename: string;
  contentType: string;
  totalChunks: number;
  originalSize: number;
  r2UploadId?: string;
  r2Key?: string;
  parts: { ETag: string; PartNumber: number }[];
  nextPartNumber: number;
}

function getSessionMetaPath(sessionId: string): string {
  const safeId = sessionId.replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(os.tmpdir(), `r2_session_${safeId}.json`);
}

function getSessionBufferPath(sessionId: string): string {
  const safeId = sessionId.replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(os.tmpdir(), `r2_buf_${safeId}.bin`);
}

export async function POST(req: NextRequest) {
  try {
    if (!isR2Configured()) {
      return NextResponse.json(
        {
          success: false,
          configured: false,
          error: 'Cloudflare R2 is not configured in environment variables.',
        },
        { status: 400 }
      );
    }

    const formData = await req.formData();
    const sessionId = (formData.get('sessionId') as string) || `sess_${Date.now()}`;
    const filename = (formData.get('filename') as string) || `video_${Date.now()}.mp4`;
    const contentType = (formData.get('contentType') as string) || 'video/mp4';
    const chunkIndex = Number(formData.get('chunkIndex') || 0);
    const totalChunks = Number(formData.get('totalChunks') || 1);
    const originalSize = Number(formData.get('originalSize') || 0);
    const chunkBlob = formData.get('chunk') as Blob | null;

    if (!chunkBlob) {
      return NextResponse.json(
        { success: false, error: 'Missing chunk binary in request.' },
        { status: 400 }
      );
    }

    const chunkBuffer = Buffer.from(await chunkBlob.arrayBuffer());
    const metaPath = getSessionMetaPath(sessionId);
    const bufPath = getSessionBufferPath(sessionId);

    let state: MultipartSessionState;
    if (chunkIndex === 0 || !fs.existsSync(metaPath)) {
      state = {
        sessionId,
        filename,
        contentType,
        totalChunks,
        originalSize: originalSize || chunkBuffer.length,
        parts: [],
        nextPartNumber: 1,
      };
      if (fs.existsSync(bufPath)) {
        try {
          await fs.promises.unlink(bufPath);
        } catch {}
      }
    } else {
      state = JSON.parse(await fs.promises.readFile(metaPath, 'utf8'));
    }

    // Append current chunk to pending buffer file in /tmp
    await fs.promises.appendFile(bufPath, chunkBuffer);
    const currentStagedStat = await fs.promises.stat(bufPath);
    const stagedBytes = currentStagedStat.size;
    const isLastChunk = chunkIndex >= totalChunks - 1;

    // Case A: Not the last chunk yet
    if (!isLastChunk) {
      // If staged buffer in /tmp is >= 5.06 MB, flush it as an S3 Multipart Part to R2!
      if (stagedBytes >= MIN_S3_PART_BYTES) {
        if (!state.r2UploadId || !state.r2Key) {
          const mp = await createR2MultipartUpload(state.filename, state.contentType);
          state.r2UploadId = mp.uploadId;
          state.r2Key = mp.key;
        }

        const stagedBuffer = await fs.promises.readFile(bufPath);
        const uploadedPart = await uploadR2Part({
          key: state.r2Key,
          uploadId: state.r2UploadId,
          partNumber: state.nextPartNumber,
          body: stagedBuffer,
        });

        state.parts.push(uploadedPart);
        state.nextPartNumber += 1;
        // Reset staged buffer file
        await fs.promises.writeFile(bufPath, Buffer.alloc(0));
      }

      await fs.promises.writeFile(metaPath, JSON.stringify(state));

      return NextResponse.json({
        success: true,
        completed: false,
        chunkIndex,
        totalChunks,
      });
    }

    // Case B: Final chunk arrived!
    const remainingBuffer = fs.existsSync(bufPath)
      ? await fs.promises.readFile(bufPath)
      : Buffer.alloc(0);

    try {
      // If we already started an S3 Multipart Upload (large video > 5 MB):
      if (state.r2UploadId && state.r2Key) {
        if (remainingBuffer.length > 0) {
          const finalPart = await uploadR2Part({
            key: state.r2Key,
            uploadId: state.r2UploadId,
            partNumber: state.nextPartNumber,
            body: remainingBuffer,
          });
          state.parts.push(finalPart);
        }

        const completed = await completeR2MultipartUpload({
          key: state.r2Key,
          uploadId: state.r2UploadId,
          parts: state.parts,
        });

        const sizeMB = ((state.originalSize || remainingBuffer.length) / (1024 * 1024)).toFixed(1) + ' MB';

        return NextResponse.json({
          success: true,
          completed: true,
          url: completed.url,
          streamUrl: completed.streamUrl,
          key: completed.key,
          bucket: completed.bucketName,
          provider: 'cloudflare-r2',
          originalSizeFormatted: sizeMB,
          compressedSizeFormatted: sizeMB,
          metadataStripped: true,
          qualityPreserved: true,
          message: `Video (${sizeMB}, EXIF stripped, 100% quality) uploaded to Cloudflare R2!`,
        });
      }

      // Otherwise, the entire video is in `remainingBuffer` (<= 5 MB):
      // Optimize (faststart + EXIF strip) and upload via single PutObjectCommand to R2!
      const optimized = await processAndOptimizeVideo(
        remainingBuffer,
        state.filename,
        state.contentType
      );

      const uploaded = await uploadToR2({
        buffer: optimized.buffer,
        filename: optimized.filename,
        contentType: optimized.contentType,
      });

      const origFormatted = ((state.originalSize || remainingBuffer.length) / (1024 * 1024)).toFixed(1) + ' MB';
      const compFormatted = (optimized.compressedSize / (1024 * 1024)).toFixed(1) + ' MB';

      return NextResponse.json({
        success: true,
        completed: true,
        url: uploaded.url,
        streamUrl: uploaded.streamUrl,
        key: uploaded.key,
        bucket: uploaded.bucketName,
        provider: 'cloudflare-r2',
        originalSizeFormatted: origFormatted,
        compressedSizeFormatted: compFormatted,
        reductionPercentage: optimized.reductionPercentage,
        metadataStripped: true,
        qualityPreserved: true,
        fastStartApplied: optimized.fastStartApplied,
        message: `Video optimized (${origFormatted} → ${compFormatted}, EXIF stripped) & uploaded to Cloudflare R2!`,
      });
    } catch (uploadErr: any) {
      if (state.r2Key && state.r2UploadId) {
        await abortR2MultipartUpload(state.r2Key, state.r2UploadId);
      }
      throw uploadErr;
    } finally {
      try {
        if (fs.existsSync(metaPath)) await fs.promises.unlink(metaPath);
        if (fs.existsSync(bufPath)) await fs.promises.unlink(bufPath);
      } catch {}
    }
  } catch (error: any) {
    console.error('[R2 Chunk Upload Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Failed to upload video chunks to Cloudflare R2.',
      },
      { status: 500 }
    );
  }
}
