import { adminDb } from '@/lib/firebase-admin-server';

const MS_PER_MINUTE = 60_000;
const MAX_BATCH_SIZE = 500;

const raw = process.env.RESET_INTERVAL_MINUTES;
const parsed = parseInt(raw ?? '', 10);
const intervalMs: number | null =
  Number.isFinite(parsed) && parsed > 0 ? parsed * MS_PER_MINUTE : null;

const g = globalThis as typeof globalThis & {
  __resetTimer?: NodeJS.Timeout | null;
};

export interface IResetScheduler {
  notifyNameAdded(): void;
}

async function executeReset(): Promise<void> {
  g.__resetTimer = null;
  try {
    const snapshot = await adminDb.collection('names').get();
    const docs = snapshot.docs;
    for (let i = 0; i < docs.length; i += MAX_BATCH_SIZE) {
      const batch = adminDb.batch();
      docs.slice(i, i + MAX_BATCH_SIZE).forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    }
  } catch (err: unknown) {
    console.error('[ResetScheduler] failed to reset names', err);
  }
}

function notifyNameAdded(): void {
  if (intervalMs === null) return;
  if (g.__resetTimer != null) return;
  g.__resetTimer = setTimeout(executeReset, intervalMs);
}

export const resetScheduler: IResetScheduler = { notifyNameAdded };
