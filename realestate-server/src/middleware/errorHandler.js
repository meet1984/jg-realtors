import { env } from '../config/env.js'
import { AppError } from '../utils/appError.js'

export function notFoundHandler(req, _res, next) {
  next(
    new AppError(
      `Route not found: ${req.method} ${req.originalUrl}`,
      404,
      'NOT_FOUND',
    ),
  )
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.fields ? { fields: err.fields } : {}),
      },
    })
  }

  if (err?.name === 'MulterError') {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Each image must be 5 MB or smaller.'
        : err.code === 'LIMIT_FILE_COUNT'
          ? 'You can upload up to 12 images at once.'
          : 'Invalid file upload request.'
    return res.status(400).json({
      error: {
        code: err.code || 'UPLOAD_ERROR',
        message,
      },
    })
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Request body must be valid JSON.',
      },
    })
  }

  if (err?.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: {
        code: 'DUPLICATE_ENTRY',
        message: 'A record with this unique value already exists.',
      },
    })
  }

  if (err?.name === 'SequelizeValidationError') {
    const fields = {}
    for (const item of err.errors || []) {
      fields[item.path] = item.message
    }
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Please check the submitted fields.',
        fields,
      },
    })
  }

  console.error('[server error]', err)

  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: env.isProduction
        ? 'An unexpected error occurred.'
        : err?.message || 'An unexpected error occurred.',
    },
  })
}
