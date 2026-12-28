import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutBucketCorsCommand,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  CompleteMultipartUploadCommand,
  AbortMultipartUploadCommand,
} from '@aws-sdk/client-s3';
import crypto from 'crypto';

export interface R2Config {
  accountId?: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  bucketName?: string;
  publicDomain?: string;
}

function cleanEnvValue(val?: string): string {
  if (!val) return '';
  return val.trim().replace(/^["']+|["']+$/g, '').trim();
}

function cleanAccountId(raw: string): string {
  const cleaned = cleanEnvValue(raw);
  if (!cleaned) return '';
  // If user pasted full endpoint https://<accountId>.r2.cloudflarestorage.com, extract accountId
  const match = cleaned.match(/([a-f0-9]{32})/i);
  if (match && cleaned.includes('cloudflarestorage')) {
    return match[1];
  }
  return cleaned
    .replace(/^https?:\/\//i, '')
    .replace(/\.r2\.cloudflarestorage\.com.*$/i, '')
    .replace(/\/+$/, '');
}

// Fetch R2 configuration strictly from server-side environment variables
export function getServerR2Config(): R2Config {
  const accountId = cleanAccountId(
    process.env.R2_ACCOUNT_ID ||
      process.env.CLOUDFLARE_R2_ACCOUNT_ID ||
      process.env.CLOUDFLARE_ACCOUNT_ID ||
      process.env.NEXT_PUBLIC_R2_ACCOUNT_ID ||
      ''
  );

  const accessKeyId = cleanEnvValue(
    process.env.R2_ACCESS_KEY_ID ||
      process.env.CLOUDFLARE_R2_ACCESS_KEY_ID ||
      process.env.NEXT_PUBLIC_R2_ACCESS_KEY_ID ||
      ''
  );

  const secretAccessKey = cleanEnvValue(
    process.env.R2_SECRET_ACCESS_KEY ||
      process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY ||
      ''
  );

  const bucketName = cleanEnvValue(
    process.env.R2_BUCKET_NAME ||
      process.env.CLOUDFLARE_R2_BUCKET_NAME ||
      process.env.NEXT_PUBLIC_R2_BUCKET_NAME ||
      ''
  );

  const rawPublicDomain = cleanEnvValue(
    process.env.R2_PUBLIC_DOMAIN ||
      process.env.CLOUDFLARE_R2_PUBLIC_URL ||
      process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN ||
      process.env.R2_PUBLIC_URL ||
      process.env.NEXT_PUBLIC_R2_PUBLIC_DOMAIN ||
      process.env.NEXT_PUBLIC_R2_PUBLIC_URL ||
      ''
  );

  let publicDomain = '';
  if (
    rawPublicDomain &&
    !rawPublicDomain.includes('your_') &&
    !rawPublicDomain.includes('.r2.cloudflarestorage.com')
  ) {
    publicDomain = /^https?:\/\//i.test(rawPublicDomain)
      ? rawPublicDomain.replace(/\/+$/, '')
      : `https://${rawPublicDomain.replace(/\/+$/, '')}`;
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicDomain,
  };
}

export function isR2Configured(): boolean {
  const { accountId, accessKeyId, secretAccessKey, bucketName } = getServerR2Config();
  return Boolean(
    accountId &&
      accessKeyId &&
      secretAccessKey &&
      bucketName &&
      !accountId.includes('your_') &&
      !accessKeyId.includes('your_') &&
      !secretAccessKey.includes('your_') &&
      !bucketName.includes('your_')
  );
}

export function getR2Client(): S3Client | null {
  const { accountId, accessKeyId, secretAccessKey } = getServerR2Config();

  if (
    !accountId ||
    !accessKeyId ||
    !secretAccessKey ||
    accountId.includes('your_') ||
    accessKeyId.includes('your_') ||
    secretAccessKey.includes('your_')
  ) {
    return null;
  }

  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    // Critical for Cloudflare R2 compatibility with @aws-sdk/client-s3 v3.729+
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
    forcePathStyle: true,
  });
}

export function getR2PublicUrl(key: string, config = getServerR2Config()): string {
  if (config.publicDomain) {
    const baseUrl = config.publicDomain.replace(/\/+$/, '');
    return `${baseUrl}/${key}`;
  }
  // Built-in HTTP 206 Range-capable R2 streaming route when no public r2.dev domain is configured
  return `/api/r2/stream/${key}`;
}

export function buildR2ObjectKey(filename: string, isVideo = false): string {
  const sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const folder = isVideo ? 'ne-craft/videos' : 'ne-craft/images';
  return `${folder}/${Date.now()}-${sanitized}`;
}

let corsConfiguredForBucket: string | null = null;

/**
 * Ensures the R2 bucket has permissive CORS rules for direct browser PUT/GET video streaming.
 * Safe no-op if the API token only has object-level permissions.
 */
export async function ensureR2BucketCors(): Promise<boolean> {
  const config = getServerR2Config();
  const client = getR2Client();
  if (!client || !config.bucketName) return false;
  if (corsConfiguredForBucket === config.bucketName) return true;

  try {
    const command = new PutBucketCorsCommand({
      Bucket: config.bucketName,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedHeaders: ['*'],
            AllowedMethods: ['GET', 'PUT', 'POST', 'HEAD', 'DELETE'],
            AllowedOrigins: ['*'],
            ExposeHeaders: ['ETag', 'Content-Length', 'Content-Range', 'Accept-Ranges'],
            MaxAgeSeconds: 86400,
          },
        ],
      },
    });
    await client.send(command);
    corsConfiguredForBucket = config.bucketName;
    return true;
  } catch (err: any) {
    console.warn('[R2 CORS] Notice (token may be object-scoped):', err?.message);
    return false;
  }
}

/**
 * Generates an AWS Signature V4 Presigned PUT URL for direct browser-to-R2 uploads.
 * Signs only the `host` header with `UNSIGNED-PAYLOAD` to prevent browser header mismatch errors.
 */
export function createR2PresignedPutUrl({
  filename,
  contentType,
  expiresIn = 3600,
}: {
  filename: string;
  contentType: string;
  expiresIn?: number;
}) {
  const config = getServerR2Config();
  if (!isR2Configured() || !config.accountId || !config.accessKeyId || !config.secretAccessKey || !config.bucketName) {
    throw new Error('Cloudflare R2 is not configured in environment variables.');
  }

  const isVideo = contentType.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogg)$/i.test(filename);
  const key = buildR2ObjectKey(filename, isVideo);

  const host = `${config.accountId}.r2.cloudflarestorage.com`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const credential = `${config.accessKeyId}/${credentialScope}`;

  const encodedKey = key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const canonicalUri = `/${encodeURIComponent(config.bucketName)}/${encodedKey}`;

  const queryParams: Record<string, string> = {
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': credential,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expiresIn),
    'X-Amz-SignedHeaders': 'host',
  };

  const canonicalQueryString = Object.keys(queryParams)
    .sort()
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(queryParams[k])}`)
    .join('&');

  const canonicalHeaders = `host:${host}\n`;
  const signedHeaders = 'host';
  const payloadHash = 'UNSIGNED-PAYLOAD';

  const canonicalRequest = [
    'PUT',
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const canonicalRequestHash = crypto.createHash('sha256').update(canonicalRequest, 'utf8').digest('hex');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    canonicalRequestHash,
  ].join('\n');

  const hmac = (keyBuf: Buffer | string, data: string) =>
    crypto.createHmac('sha256', keyBuf).update(data, 'utf8').digest();

  const kDate = hmac(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  const uploadUrl = `https://${host}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signature}`;
  const publicUrl = getR2PublicUrl(key, config);
  const streamUrl = `/api/r2/stream/${key}`;

  return {
    uploadUrl,
    publicUrl,
    streamUrl,
    key,
    bucketName: config.bucketName,
    contentType,
  };
}

export async function testR2Connection() {
  const config = getServerR2Config();
  const client = getR2Client();

  if (!config.accountId || !config.accessKeyId || !config.secretAccessKey) {
    return {
      success: false,
      configured: false,
      message:
        'Cloudflare R2 keys (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY) are missing from environment variables.',
    };
  }

  if (!config.bucketName) {
    return {
      success: false,
      configured: false,
      message: 'Cloudflare R2 Bucket Name (R2_BUCKET_NAME) is missing from environment variables.',
    };
  }

  try {
    const command = new ListObjectsV2Command({
      Bucket: config.bucketName,
      MaxKeys: 1,
    });
    await client!.send(command);
    await ensureR2BucketCors();
    return {
      success: true,
      configured: true,
      bucketName: config.bucketName,
      publicDomain: config.publicDomain || `/api/r2/stream`,
      message: `Successfully connected to Cloudflare R2 bucket "${config.bucketName}"!`,
    };
  } catch (error: any) {
    return {
      success: false,
      configured: true,
      bucketName: config.bucketName,
      message: error?.message || 'Failed to authenticate with Cloudflare R2.',
    };
  }
}

export async function uploadToR2({
  buffer,
  filename,
  contentType,
  customKey,
}: {
  buffer: Buffer | Uint8Array;
  filename: string;
  contentType: string;
  customKey?: string;
}) {
  const config = getServerR2Config();
  const client = getR2Client();

  if (!client || !config.bucketName) {
    throw new Error(
      'Cloudflare R2 is not configured in environment variables (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME).'
    );
  }

  const isVideo = contentType.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogg)$/i.test(filename);
  const key = customKey || buildR2ObjectKey(filename, isVideo);
  const bodyBuffer = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);

  const command = new PutObjectCommand({
    Bucket: config.bucketName,
    Key: key,
    Body: bodyBuffer,
    ContentLength: bodyBuffer.byteLength,
    ContentType: contentType,
    CacheControl: 'public, max-age=31536000, immutable',
  });

  await client.send(command);

  const url = getR2PublicUrl(key, config);
  const streamUrl = `/api/r2/stream/${key}`;

  return {
    success: true,
    key,
    url,
    streamUrl,
    bucketName: config.bucketName,
  };
}

/**
 * S3 Multipart Upload Helpers for large video uploads via server chunks
 */
export async function createR2MultipartUpload(filename: string, contentType: string) {
  const config = getServerR2Config();
  const client = getR2Client();
  if (!client || !config.bucketName) {
    throw new Error('Cloudflare R2 is not configured.');
  }

  const key = buildR2ObjectKey(filename, true);
  const cmd = new CreateMultipartUploadCommand({
    Bucket: config.bucketName,
    Key: key,
    ContentType: contentType,
    CacheControl: 'public, max-age=31536000, immutable',
  });
  const res = await client.send(cmd);
  if (!res.UploadId) {
    throw new Error('Failed to initialize R2 multipart upload.');
  }

  return {
    uploadId: res.UploadId,
    key,
    bucketName: config.bucketName,
    publicUrl: getR2PublicUrl(key, config),
    streamUrl: `/api/r2/stream/${key}`,
  };
}

export async function uploadR2Part({
  key,
  uploadId,
  partNumber,
  body,
}: {
  key: string;
  uploadId: string;
  partNumber: number;
  body: Buffer;
}) {
  const config = getServerR2Config();
  const client = getR2Client();
  if (!client || !config.bucketName) {
    throw new Error('Cloudflare R2 is not configured.');
  }

  const cmd = new UploadPartCommand({
    Bucket: config.bucketName,
    Key: key,
    UploadId: uploadId,
    PartNumber: partNumber,
    Body: body,
    ContentLength: body.byteLength,
  });

  const res = await client.send(cmd);
  return {
    ETag: res.ETag || `"part-${partNumber}"`,
    PartNumber: partNumber,
  };
}

export async function completeR2MultipartUpload({
  key,
  uploadId,
  parts,
}: {
  key: string;
  uploadId: string;
  parts: { ETag: string; PartNumber: number }[];
}) {
  const config = getServerR2Config();
  const client = getR2Client();
  if (!client || !config.bucketName) {
    throw new Error('Cloudflare R2 is not configured.');
  }

  const sortedParts = [...parts].sort((a, b) => a.PartNumber - b.PartNumber);
  const cmd = new CompleteMultipartUploadCommand({
    Bucket: config.bucketName,
    Key: key,
    UploadId: uploadId,
    MultipartUpload: {
      Parts: sortedParts,
    },
  });

  await client.send(cmd);

  return {
    success: true,
    key,
    url: getR2PublicUrl(key, config),
    streamUrl: `/api/r2/stream/${key}`,
    bucketName: config.bucketName,
  };
}

export async function abortR2MultipartUpload(key: string, uploadId: string) {
  const config = getServerR2Config();
  const client = getR2Client();
  if (!client || !config.bucketName) return;
  try {
    await client.send(
      new AbortMultipartUploadCommand({
        Bucket: config.bucketName,
        Key: key,
        UploadId: uploadId,
      })
    );
  } catch {
    // ignore
  }
}

export async function getObjectFromR2(key: string, range?: string | null) {
  const config = getServerR2Config();
  const client = getR2Client();
  if (!client || !config.bucketName) {
    throw new Error('Cloudflare R2 is not configured.');
  }

  const command = new GetObjectCommand({
    Bucket: config.bucketName,
    Key: key,
    ...(range ? { Range: range } : {}),
  });

  return client.send(command);
}

export async function headObjectFromR2(key: string) {
  const config = getServerR2Config();
  const client = getR2Client();
  if (!client || !config.bucketName) {
    throw new Error('Cloudflare R2 is not configured.');
  }

  const command = new HeadObjectCommand({
    Bucket: config.bucketName,
    Key: key,
  });

  return client.send(command);
}
