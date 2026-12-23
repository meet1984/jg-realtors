export function getApiOrigin() {
  return (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    ''
  )
    .trim()
    .replace(/\/$/, '')
}

const API_BASE = `${getApiOrigin()}/api/v1`

export class ApiError extends Error {
  constructor(message, status, code = 'API_ERROR', fields = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export async function apiRequest(path, options = {}) {
  const { body, headers, method = 'GET', ...rest } = options
  const isFormData = body instanceof FormData

  const finalHeaders = {
    ...(isFormData
      ? {}
      : body !== undefined
        ? { 'Content-Type': 'application/json' }
        : {}),
    ...headers,
  }

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers: finalHeaders,
      body: isFormData
        ? body
        : body !== undefined
          ? JSON.stringify(body)
          : undefined,
      ...rest,
    })
  } catch {
    throw new ApiError(
      'Unable to reach the server. Please check that the API is running.',
      0,
      'NETWORK_ERROR',
    )
  }

  let payload = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    payload = await response.json()
  }

  if (!response.ok) {
    const err = payload?.error
    throw new ApiError(
      err?.message || `Request failed (${response.status}).`,
      response.status,
      err?.code || 'REQUEST_FAILED',
      err?.fields || null,
    )
  }

  return payload
}
