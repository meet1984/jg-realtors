import assert from 'node:assert/strict'
import { createApp } from '../app.js'
import { publicPropertyListQuerySchema } from '../validators/publicQuerySchemas.js'

async function runChecks() {
  // 1. Query schema checks
  const goodQuery = publicPropertyListQuerySchema.safeParse({
    q: 'Chattarpur',
    type: 'villa',
    purpose: 'sale',
    minPrice: '10000000',
    maxPrice: '250000000',
    sort: 'price_desc',
    page: '2',
    limit: '9',
  })
  assert.equal(goodQuery.success, true)
  assert.equal(goodQuery.data.page, 2)
  assert.equal(goodQuery.data.minPrice, 10000000)

  const badQuery = publicPropertyListQuerySchema.safeParse({
    sort: 'invalid_sort',
    limit: '999',
  })
  assert.equal(badQuery.success, false)

  // 2. Endpoint validation checks (no DB required)
  const app = createApp()
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
  })
  const { port } = server.address()
  const base = `http://127.0.0.1:${port}/api/v1`

  try {
    const badId = await fetch(`${base}/properties/not-a-number`)
    assert.equal(badId.status, 400, 'Invalid property id should return 400')

    const badSort = await fetch(`${base}/properties?sort=bogus`)
    assert.equal(badSort.status, 400, 'Invalid sort param should return 400')

    const badEnquiry = await fetch(`${base}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', phone: '12' }),
    })
    assert.equal(
      badEnquiry.status,
      400,
      'Invalid enquiry payload should return 400',
    )
    const errJson = await badEnquiry.json()
    assert.equal(errJson.error.code, 'VALIDATION_ERROR')

    console.log('[checkPhase4] All offline public API checks passed.')
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
}

runChecks().catch((err) => {
  console.error('[checkPhase4 failed]', err)
  process.exit(1)
})
