import { getApps, initializeApp, cert } from 'firebase-admin/app';
import type { ServiceAccount } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

function createApp() {
  const existing = getApps();
  if (existing.length > 0) return existing[0];

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (serviceAccountKey) {
    return initializeApp({
      credential: cert(JSON.parse(serviceAccountKey) as ServiceAccount),
    });
  }

  return initializeApp();
}

const app = createApp();
export const adminDb = getFirestore(app);
