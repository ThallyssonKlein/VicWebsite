import { NextResponse } from 'next/server';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore/lite';
import { db } from '@/lib/firebase-server';
import { MAX_NAME_LENGTH } from '@/lib/constants';
import { resetScheduler } from '@/lib/reset-scheduler';

const HTTP_CREATED = 201;
const HTTP_BAD_REQUEST = 400;

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json() as { name?: unknown };
    const name = typeof body.name === 'string' ? body.name.trim() : '';

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: HTTP_BAD_REQUEST });
    }

    if (name.length > MAX_NAME_LENGTH) {
      return NextResponse.json({ error: 'Name exceeds 50 characters' }, { status: HTTP_BAD_REQUEST });
    }

    const docRef = await addDoc(collection(db, 'names'), {
      name,
      votes: 0,
      createdAt: serverTimestamp(),
    });

    resetScheduler.notifyNameAdded();
    return NextResponse.json({ id: docRef.id, name, votes: 0 }, { status: HTTP_CREATED });
  } catch (err: unknown) {
    console.error('[NamesRoute] failed to create name', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
