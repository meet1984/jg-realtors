import bcrypt from 'bcryptjs'
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { loginLimiter } from '../middleware/rateLimiters.js'
import { requireAdmin } from '../middleware/requireAdmin.js'
import { validate } from '../middleware/validate.js'
import { Admin } from '../models/index.js'
import { AppError } from '../utils/appError.js'
import { loginSchema } from '../validators/authSchemas.js'

const router = Router()

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  }
}

router.post(
  '/login',
  loginLimiter,
  validate({ body: loginSchema }),
  async (req, res, next) => {
    try {
      const { email, password } = req.body

      const admin = await Admin.scope('withPassword').findOne({
        where: { email },
      })

      if (!admin) {
        return next(
          new AppError(
            'Invalid email or password.',
            401,
            'INVALID_CREDENTIALS',
          ),
        )
      }

      const passwordMatches = await bcrypt.compare(password, admin.passwordHash)
      if (!passwordMatches) {
        return next(
          new AppError(
            'Invalid email or password.',
            401,
            'INVALID_CREDENTIALS',
          ),
        )
      }

      const token = jwt.sign(
        {
          sub: admin.id,
          role: admin.role,
          email: admin.email,
        },
        env.jwtSecret,
        { expiresIn: env.jwtExpiresIn },
      )

      res.cookie(env.cookieName, token, getCookieOptions())

      return res.status(200).json({
        data: {
          admin: {
            id: admin.id,
            name: admin.name,
            email: admin.email,
            role: admin.role,
          },
        },
      })
    } catch (err) {
      return next(err)
    }
  },
)

router.post('/logout', (_req, res) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    path: '/',
  })
  return res.status(200).json({
    data: { message: 'Signed out.' },
  })
})

router.get('/me', requireAdmin, (req, res) => {
  return res.status(200).json({
    data: {
      admin: {
        id: req.admin.id,
        name: req.admin.name,
        email: req.admin.email,
        role: req.admin.role,
      },
    },
  })
})

export default router
