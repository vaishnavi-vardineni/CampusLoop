export function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(value) {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  const units = [['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [label, size] of units) {
    if (seconds >= size) {
      const n = Math.floor(seconds / size);
      return `${n} ${label}${n > 1 ? 's' : ''} ago`;
    }
  }
  return 'just now';
}

// Value for <input type="date">: YYYY-MM-DD
export function toInputDate(value) {
  return new Date(value).toISOString().slice(0, 10);
}

export function todayInput() {
  return toInputDate(new Date());
}
