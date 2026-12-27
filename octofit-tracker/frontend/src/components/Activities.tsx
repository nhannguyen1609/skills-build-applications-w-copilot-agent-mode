import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Activities() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ activities: Record<string, unknown>[] }>('/api/activities')
      .then((payload) => {
        if (active) setItems(payload.activities);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load data');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      items={items}
      error={error}
      emptyText="No activities recorded."
      renderItem={(activity) => (
        <><strong>{String(activity.type ?? 'Activity')}</strong>: {String(activity.minutes ?? 0)} minutes ({String(activity.points ?? 0)} points)</>
      )}
    />
  );
}
