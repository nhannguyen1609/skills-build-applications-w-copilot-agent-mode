import { CapabilityCard } from './CapabilityCard.js';
export default function Activities() {
  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
      resultKey="activities"
      emptyText="No activities recorded."
      renderItem={(activity) => (
        <><strong>{String(activity.type ?? 'Activity')}</strong>: {String(activity.minutes ?? 0)} minutes ({String(activity.points ?? 0)} points)</>
      )}
    />
  );
}
