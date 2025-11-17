export const timeAgo = (value) => {
  if (!value) return '—';

  const t = new Date(value);
  const ts = t.getTime();
  if (isNaN(ts)) return String(value);

  const secs = Math.floor((Date.now() - ts) / 1000);
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return t.toLocaleDateString();
};

export default timeAgo;
