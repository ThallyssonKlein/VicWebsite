import { NextResponse } from 'next/server';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore/lite';
import { db } from '@/lib/firebase-server';

const HTTP_NO_CONTENT = 204;
const HTTP_NOT_FOUND = 404;

export async function POST(
  _request: Request,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  try {
    const ref = doc(db, 'names', params.id);
    const snapshot = await getDoc(ref);

    if (!snapshot.exists()) {
      return NextResponse.json({ error: 'Name not found' }, { status: HTTP_NOT_FOUND });
    }

    await updateDoc(ref, { votes: increment(1) });

    return new NextResponse(null, { status: HTTP_NO_CONTENT });
  } catch (err: unknown) {
    console.error('[VoteRoute] failed to record vote', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
