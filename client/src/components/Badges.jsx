export function StatusBadge({ status }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>;
}

export function TypeBadge({ type }) {
  return <span className={`badge badge-type-${type}`}>{type === 'lost' ? 'Lost' : 'Found'}</span>;
}
