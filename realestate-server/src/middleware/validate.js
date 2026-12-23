import { AppError } from '../utils/appError.js'

function formatZodIssues(issues) {
  const fields = {}
  for (const issue of issues) {
    const key = issue.path.join('.') || 'root'
    if (!fields[key]) {
      fields[key] = issue.message
    }
  }
  return fields
}

export function validate({ body, query, params } = {}) {
  return (req, _res, next) => {
    if (body) {
      const result = body.safeParse(req.body)
      if (!result.success) {
        return next(
          new AppError(
            'Please check the submitted fields.',
            400,
            'VALIDATION_ERROR',
            formatZodIssues(result.error.issues),
          ),
        )
      }
      req.body = result.data
    }

    if (query) {
      const result = query.safeParse(req.query)
      if (!result.success) {
        return next(
          new AppError(
            'Invalid query parameters.',
            400,
            'VALIDATION_ERROR',
            formatZodIssues(result.error.issues),
          ),
        )
      }
      req.validatedQuery = result.data
    }

    if (params) {
      const result = params.safeParse(req.params)
      if (!result.success) {
        return next(
          new AppError(
            'Invalid route parameter.',
            400,
            'VALIDATION_ERROR',
            formatZodIssues(result.error.issues),
          ),
        )
      }
      req.validatedParams = result.data
    }

    return next()
  }
}
