import assert from 'node:assert/strict'
import { createApp } from '../app.js'

async function runDualModeChecks() {
  const app = createApp()
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
  })
  const { port } = server.address()
  const origin = `http://127.0.0.1:${port}`

  try {
    // 1. /api/properties alias is mounted and enforces identical validation as /api/v1/properties
    const aliasBadSort = await fetch(`${origin}/api/properties?sort=bogus`)
    assert.equal(aliasBadSort.status, 400, '/api/properties alias should validate query')

    const v1BadSort = await fetch(`${origin}/api/v1/properties?sort=bogus`)
    assert.equal(v1BadSort.status, 400, '/api/v1/properties should validate query')

    const aliasBadId = await fetch(`${origin}/api/properties/invalid`)
    assert.equal(aliasBadId.status, 400, '/api/properties/:id alias should validate id')

    console.log('[checkDualMode] /api/properties alias verified cleanly.')
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
}

runDualModeChecks().catch((err) => {
  console.error('[checkDualMode failed]', err)
  process.exit(1)
})
