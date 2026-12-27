import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Workouts() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: Record<string, unknown>[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((payload) => {
        if (active) setItems(payload.suggestions);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load data');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      items={items}
      error={error}
      emptyText="No workout suggestions available."
      renderItem={(suggestion) => (
        <><strong>{String(suggestion.title ?? 'Workout')}</strong>{suggestion.reason ? ` - ${String(suggestion.reason)}` : ''}</>
      )}
    />
  );
}
