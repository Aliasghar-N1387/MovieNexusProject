export const formatRuntime = (m) => `${Math.floor(m / 60)}h ${m % 60}m`;
export const formatVotes = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}K` : `${v}`);
