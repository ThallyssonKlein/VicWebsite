'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { NameDocument } from '@/lib/types';
import { NameItem } from '@/components/NameItem';

interface NameListProps {
  votedId: string | null;
  castVote: (id: string) => void;
  clearVote: () => void;
}

export function NameList({ votedId, castVote, clearVote }: NameListProps) {
  const [names, setNames] = useState<NameDocument[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'names'), orderBy('votes', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as NameDocument[];
        setNames(docs);
      },
      (err) => {
        console.error('[NameList] Firestore subscription error', err);
      },
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (names.length > 0 && votedId !== null && !names.some((n) => n.id === votedId)) {
      clearVote();
    }
  }, [names, votedId, clearVote]);

  return (
    <ul className="space-y-2">
      {names.map((item) => (
        <NameItem key={item.id} item={item} votedId={votedId} castVote={castVote} />
      ))}
    </ul>
  );
}
