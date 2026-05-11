'use client';

import { useState, useEffect } from 'react';
import { STORAGE_KEY } from '@/lib/constants';

export interface UseVotingReturn {
  votedId: string | null;
  castVote: (id: string) => void;
  clearVote: () => void;
}

export function useVoting(): UseVotingReturn {
  const [votedId, setVotedId] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setVotedId(stored);
  }, []);

  function castVote(id: string): void {
    localStorage.setItem(STORAGE_KEY, id);
    setVotedId(id);
  }

  function clearVote(): void {
    localStorage.removeItem(STORAGE_KEY);
    setVotedId(null);
  }

  return { votedId, castVote, clearVote };
}
