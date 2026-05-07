'use client';

import { useVoting } from '@/hooks/useVoting';
import { NameList } from '@/components/NameList';
import { SuggestForm } from '@/components/SuggestForm';

export function VotingShell() {
  const { votedId, castVote } = useVoting();

  return (
    <div className="space-y-6">
      <SuggestForm />
      <section aria-label="Name list">
        {votedId && (
          <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 mb-4">
            You have already voted. Voting controls are disabled.
          </p>
        )}
        <NameList votedId={votedId} castVote={castVote} />
      </section>
    </div>
  );
}
