// Netlify sets x-nf-client-connection-ip itself.
// Requests without it (local development or tests) share one bucket.
export function getClientIp(req) {
  const value = req.headers?.['x-nf-client-connection-ip'];
  if (typeof value !== 'string') return 'unknown';
  return value.trim() || 'unknown';
}
