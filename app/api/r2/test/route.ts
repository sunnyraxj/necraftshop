import { NextResponse } from 'next/server';
import { testR2Connection, getServerR2Config } from '@/lib/r2';

export const dynamic = 'force-dynamic';

export async function GET() {
  const config = getServerR2Config();
  const isConfigured = Boolean(config.accountId && config.accessKeyId && config.secretAccessKey && config.bucketName);

  return NextResponse.json({
    configured: isConfigured,
    hasAccountId: Boolean(config.accountId),
    hasAccessKeyId: Boolean(config.accessKeyId),
    hasSecretAccessKey: Boolean(config.secretAccessKey),
    bucketName: config.bucketName || null,
    publicDomain: config.publicDomain || null,
  });
}

export async function POST() {
  try {
    const result = await testR2Connection();
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Error communicating with Cloudflare R2.' },
      { status: 500 }
    );
  }
}
