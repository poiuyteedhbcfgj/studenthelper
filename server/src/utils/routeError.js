export function sendRouteError(res, error) {
  console.error(error);
  const message =
    process.env.NODE_ENV === 'production' ? 'Internal server error' : error.message || 'Internal server error';
  return res.status(500).json({ error: message });
}
