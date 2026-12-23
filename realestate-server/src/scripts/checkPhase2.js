import assert from 'node:assert/strict'
import { createApp } from '../app.js'
import { Admin, Enquiry, Property, PropertyImage } from '../models/index.js'

async function runChecks() {
  assert.ok(Admin && Property && PropertyImage && Enquiry, 'Models registered')

  const app = createApp()
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
  })

  const { port } = server.address()
  const base = `http://127.0.0.1:${port}/api/v1`

  try {
    // 1. /auth/me without cookie must reject with 401
    const meRes = await fetch(`${base}/auth/me`)
    assert.equal(meRes.status, 401, 'GET /auth/me without cookie should be 401')
    const meJson = await meRes.json()
    assert.equal(meJson.error.code, 'UNAUTHENTICATED')

    // 2. Invalid login payload must reject with 400 validation error
    const badLogin = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: '' }),
    })
    assert.equal(badLogin.status, 400, 'Invalid login body should return 400')
    const badLoginJson = await badLogin.json()
    assert.equal(badLoginJson.error.code, 'VALIDATION_ERROR')
    assert.ok(badLoginJson.error.fields.email)
    assert.ok(badLoginJson.error.fields.password)

    // 3. Logout clears cookie cleanly
    const logoutRes = await fetch(`${base}/auth/logout`, { method: 'POST' })
    assert.equal(logoutRes.status, 200, 'POST /auth/logout should return 200')
    const setCookie = logoutRes.headers.get('set-cookie') || ''
    assert.ok(setCookie.includes('HttpOnly'), 'Cookie must be HttpOnly')

    // 4. Unknown route returns 404 JSON
    const nfRes = await fetch(`${base}/does-not-exist`)
    assert.equal(nfRes.status, 404, 'Unknown route should return 404')

    // 5. Security headers set by helmet
    assert.equal(
      meRes.headers.get('x-content-type-options'),
      'nosniff',
      'Helmet nosniff header present',
    )

    console.log('[checkPhase2] All offline checks passed.')
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
}

runChecks().catch((err) => {
  console.error('[checkPhase2 failed]', err)
  process.exit(1)
})
