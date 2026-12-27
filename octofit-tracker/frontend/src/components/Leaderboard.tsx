import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Leaderboard() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: Record<string, unknown>[] }>('/api/leaderboard')
      .then((payload) => {
        if (active) setItems(payload.leaderboard);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load data');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      items={items}
      error={error}
      emptyText="No leaderboard rankings or scores yet."
      renderItem={(entry) => (
        <><strong>#{String(entry.rank ?? '')}</strong> {String(entry.teamName ?? 'Unknown team')} - {String(entry.totalPoints ?? 0)} points</>
      )}
    />
  );
}
