import { CapabilityCard } from './CapabilityCard.js';
export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      resultKey="leaderboard"
      emptyText="No leaderboard rankings or scores yet."
      renderItem={(entry) => (
        <><strong>#{String(entry.rank ?? '')}</strong> {String(entry.teamName ?? 'Unknown team')} - {String(entry.totalPoints ?? 0)} points</>
      )}
    />
  );
}
