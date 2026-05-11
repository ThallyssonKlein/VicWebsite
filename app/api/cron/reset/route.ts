import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin-server';

const HTTP_OK = 200;
const HTTP_UNAUTHORIZED = 401;
const HTTP_INTERNAL_SERVER_ERROR = 500;
const MAX_BATCH_SIZE = 500;

async function deleteAllNames(): Promise<void> {
  const snapshot = await adminDb.collection('names').get();
  const docs = snapshot.docs;

  for (let i = 0; i < docs.length; i += MAX_BATCH_SIZE) {
    const batch = adminDb.batch();
    docs.slice(i, i + MAX_BATCH_SIZE).forEach(doc => batch.delete(doc.ref));
    await batch.commit();
  }
}

export async function GET(request: Request): Promise<NextResponse> {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: HTTP_UNAUTHORIZED });
  }

  try {
    await deleteAllNames();
    return NextResponse.json({ ok: true }, { status: HTTP_OK });
  } catch (err: unknown) {
    console.error('[CronResetRoute] failed to reset names', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: HTTP_INTERNAL_SERVER_ERROR });
  }
}
