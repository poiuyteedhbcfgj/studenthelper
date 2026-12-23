const DEVELOPMENT_ORIGINS = ['http://localhost:5173'];

export function getAllowedOrigins() {
  const configuredOrigins = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',')
    : process.env.NODE_ENV === 'production'
    ? []
    : DEVELOPMENT_ORIGINS;

  return configuredOrigins.map((value) => {
    const origin = value.trim();
    let parsedOrigin;
    try {
      parsedOrigin = new URL(origin);
    } catch {
      throw new Error(`CLIENT_URL contains an invalid origin: ${origin}`);
    }

    if (!['http:', 'https:'].includes(parsedOrigin.protocol)) {
      throw new Error(`CLIENT_URL must use HTTP or HTTPS: ${origin}`);
    }
    if (
      parsedOrigin.username ||
      parsedOrigin.password ||
      !['', '/'].includes(parsedOrigin.pathname) ||
      parsedOrigin.search ||
      parsedOrigin.hash
    ) {
      throw new Error(`CLIENT_URL must contain only an origin: ${origin}`);
    }
    return parsedOrigin.origin;
  });
}

export function validateProductionConfig() {
  if (process.env.NODE_ENV !== 'production') return;

  const required = ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL'];
  const missing = required.filter((key) => !process.env[key]?.trim());
  if (missing.length > 0) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }

  if (process.env.JWT_SECRET.trim().length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }

  const origins = getAllowedOrigins();
  if (origins.some((origin) => !origin.startsWith('https://'))) {
    throw new Error('CLIENT_URL origins must use HTTPS in production.');
  }
}
