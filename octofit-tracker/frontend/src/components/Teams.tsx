import { CapabilityCard } from './CapabilityCard.js';
export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      resultKey="teams"
      emptyText="No teams found."
      renderItem={(team) => (
        <><strong>{String(team.name ?? 'Team')}</strong>{team.mascot ? ` - ${String(team.mascot)}` : ''}</>
      )}
    />
  );
}
