import { VotingShell } from '@/components/VotingShell';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-10 sm:px-6">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Name Voting</h1>
          <p className="mt-2 text-sm text-gray-500">
            Suggest names and vote for your favourite — one vote per person.
          </p>
        </header>
        <VotingShell />
      </div>
    </main>
  );
}
