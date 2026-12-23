import { Router } from 'express'
import { sequelize } from '../models/index.js'

const router = Router()

router.get('/', async (_req, res) => {
  try {
    await sequelize.authenticate()
    return res.status(200).json({
      data: {
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    })
  } catch {
    return res.status(503).json({
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database connection could not be established.',
      },
    })
  }
})

export default router
