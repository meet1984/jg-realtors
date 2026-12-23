import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { apiLimiter } from './middleware/rateLimiters.js'
import adminRoutes from './routes/adminRoutes.js'
import authRoutes from './routes/authRoutes.js'
import enquiryRoutes from './routes/enquiryRoutes.js'
import healthRoutes from './routes/healthRoutes.js'
import propertyRoutes from './routes/propertyRoutes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadsDir = path.resolve(__dirname, '../uploads')

export function createApp() {
  const app = express()

  app.set('trust proxy', 1)

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  )

  app.use(
    cors({
      origin: env.clientOrigin,
      credentials: true,
    }),
  )

  app.use(cookieParser())
  app.use(express.json({ limit: '100kb' }))
  app.use('/api/v1', apiLimiter)
  app.use('/api/properties', apiLimiter, propertyRoutes)

  // Public uploaded images (served cleanly with nosniff from helmet)
  app.use('/uploads', express.static(uploadsDir))

  app.use('/api/v1/health', healthRoutes)
  app.use('/api/v1/auth', authRoutes)
  app.use('/api/v1/properties', propertyRoutes)
  app.use('/api/v1/enquiries', enquiryRoutes)
  app.use('/api/v1/admin', adminRoutes)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
