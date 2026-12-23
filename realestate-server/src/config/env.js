import 'dotenv/config'

const isProduction = process.env.NODE_ENV === 'production'

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT || 5000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    name: process.env.DB_NAME || '',
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD || '',
  },

  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'jassi_token',

  admin: {
    name: process.env.ADMIN_NAME || 'JG Realtors Admin',
    email: process.env.ADMIN_EMAIL || '',
    password: process.env.ADMIN_PASSWORD || '',
  },
}

export function assertRequiredEnv(keys = ['db', 'jwt']) {
  const missing = []

  if (keys.includes('db')) {
    if (!env.db.name) missing.push('DB_NAME')
    if (!env.db.user) missing.push('DB_USER')
  }

  if (keys.includes('jwt')) {
    if (!env.jwtSecret || env.jwtSecret.length < 32) {
      missing.push('JWT_SECRET (must be at least 32 characters)')
    }
  }

  if (keys.includes('admin')) {
    if (!env.admin.email) missing.push('ADMIN_EMAIL')
    if (!env.admin.password || env.admin.password.length < 8) {
      missing.push('ADMIN_PASSWORD (must be at least 8 characters)')
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing or invalid environment variables: ${missing.join(', ')}. Copy realestate-server/.env.example to .env and fill in the values.`,
    )
  }
}
