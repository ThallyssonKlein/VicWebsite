'use client';

import type { NameDocument } from '@/lib/types';

interface NameItemProps {
  item: NameDocument;
  votedId: string | null;
  castVote: (id: string) => void;
}

export function NameItem({ item, votedId, castVote }: NameItemProps) {
  async function handleVote(): Promise<void> {
    const response = await fetch(`/api/names/${item.id}/vote`, { method: 'POST' });
    if (response.ok) {
      castVote(item.id);
    }
  }

  return (
    <li className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm border border-gray-100">
      <span className="font-medium text-gray-800">{item.name}</span>
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500">{item.votes} {item.votes === 1 ? 'vote' : 'votes'}</span>
        <button
          onClick={handleVote}
          disabled={votedId !== null}
          aria-label={`Vote for ${item.name}`}
          className="px-3 py-1 text-sm font-medium text-white bg-indigo-600 rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Vote
        </button>
      </div>
    </li>
  );
}
