import rateLimit from 'express-rate-limit'

function jsonLimitResponse(code, message) {
  return (_req, res) => {
    res.status(429).json({
      error: {
        code,
        message,
      },
    })
  }
}

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: jsonLimitResponse(
    'RATE_LIMITED',
    'Too many requests. Please slow down and try again shortly.',
  ),
})

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: jsonLimitResponse(
    'LOGIN_RATE_LIMITED',
    'Too many login attempts. Please wait 15 minutes and try again.',
  ),
})

export const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: jsonLimitResponse(
    'ENQUIRY_RATE_LIMITED',
    'Too many enquiries submitted recently. Please try again later.',
  ),
})
