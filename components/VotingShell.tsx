'use client';

import { useVoting } from '@/hooks/useVoting';
import { NameList } from '@/components/NameList';
import { SuggestForm } from '@/components/SuggestForm';

export function VotingShell() {
  const { votedId, castVote, clearVote } = useVoting();

  return (
    <div className="space-y-6">
      <SuggestForm />
      <section aria-label="Name list">
<NameList votedId={votedId} castVote={castVote} clearVote={clearVote} />
      </section>
    </div>
  );
}
