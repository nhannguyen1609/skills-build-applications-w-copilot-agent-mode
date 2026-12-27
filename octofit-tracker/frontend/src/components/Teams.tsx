import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Teams() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ teams: Record<string, unknown>[] }>('/api/teams')
      .then((payload) => {
        if (active) setItems(payload.teams);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load data');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      items={items}
      error={error}
      emptyText="No teams found."
      renderItem={(team) => (
        <><strong>{String(team.name ?? 'Team')}</strong>{team.mascot ? ` - ${String(team.mascot)}` : ''}</>
      )}
    />
  );
}
