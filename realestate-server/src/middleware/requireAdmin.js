import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { Admin } from '../models/index.js'
import { AppError } from '../utils/appError.js'

export async function requireAdmin(req, _res, next) {
  try {
    const token = req.cookies?.[env.cookieName]

    if (!token) {
      return next(
        new AppError('Authentication required.', 401, 'UNAUTHENTICATED'),
      )
    }

    let payload
    try {
      payload = jwt.verify(token, env.jwtSecret)
    } catch {
      return next(
        new AppError(
          'Your session has expired or is invalid. Please sign in again.',
          401,
          'INVALID_SESSION',
        ),
      )
    }

    if (payload?.role !== 'admin' || !payload?.sub) {
      return next(new AppError('Admin access required.', 403, 'FORBIDDEN'))
    }

    const admin = await Admin.findByPk(payload.sub)
    if (!admin || admin.role !== 'admin') {
      return next(
        new AppError('Admin account not found.', 401, 'UNAUTHENTICATED'),
      )
    }

    req.admin = admin
    return next()
  } catch (err) {
    return next(err)
  }
}
