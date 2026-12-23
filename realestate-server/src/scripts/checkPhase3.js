import assert from 'node:assert/strict'
import { createApp } from '../app.js'
import { detectImageMimeFromBuffer } from '../middleware/uploadImages.js'
import { propertyBodySchema } from '../validators/propertySchemas.js'

async function runChecks() {
  // 1. Magic-byte detection
  const jpegBuf = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])
  const pngBuf = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
  ])
  const webpBuf = Buffer.concat([
    Buffer.from('RIFF'),
    Buffer.from([0, 0, 0, 0]),
    Buffer.from('WEBP'),
  ])
  const fakeBuf = Buffer.from('not an image at all!')

  assert.equal(detectImageMimeFromBuffer(jpegBuf), 'image/jpeg')
  assert.equal(detectImageMimeFromBuffer(pngBuf), 'image/png')
  assert.equal(detectImageMimeFromBuffer(webpBuf), 'image/webp')
  assert.equal(detectImageMimeFromBuffer(fakeBuf), null)

  // 2. Property Zod validation
  const badProp = propertyBodySchema.safeParse({
    title: 'Hi',
    description: 'short',
    priceInr: -5,
    propertyType: 'castle',
    purpose: 'lease',
    city: 'A',
    locality: 'B',
    areaSqft: 0,
  })
  assert.equal(badProp.success, false, 'Invalid property body should fail')

  const goodProp = propertyBodySchema.safeParse({
    title: 'The Limestone Courtyard Villa',
    description: 'Hand-cut Dholpur stone wrapped around a reflection courtyard.',
    priceInr: 185000000,
    propertyType: 'villa',
    purpose: 'sale',
    city: 'New Delhi',
    locality: 'Chattarpur Farms',
    areaSqft: 8400,
    bedrooms: 5,
    bathrooms: 6,
    amenities: ['Private Lap Pool'],
    isFeatured: true,
    isPublished: true,
    status: 'available',
  })
  assert.equal(goodProp.success, true, 'Valid property body should pass')

  // 3. Every admin endpoint rejects unauthenticated requests with 401
  const app = createApp()
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
  })
  const { port } = server.address()
  const base = `http://127.0.0.1:${port}/api/v1/admin`

  try {
    const protectedCalls = [
      ['GET', '/dashboard'],
      ['GET', '/properties'],
      ['GET', '/properties/1'],
      ['POST', '/properties'],
      ['PUT', '/properties/1'],
      ['PATCH', '/properties/1/publish'],
      ['DELETE', '/properties/1'],
      ['POST', '/properties/1/images'],
      ['PATCH', '/properties/1/images/1/cover'],
      ['DELETE', '/properties/1/images/1'],
      ['GET', '/enquiries'],
      ['PATCH', '/enquiries/1/status'],
      ['DELETE', '/enquiries/1'],
    ]

    for (const [method, path] of protectedCalls) {
      const res = await fetch(`${base}${path}`, { method })
      assert.equal(
        res.status,
        401,
        `${method} ${path} must return 401 without auth cookie`,
      )
    }

    console.log(
      `[checkPhase3] All checks passed (${protectedCalls.length} admin routes verified 401).`,
    )
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
}

runChecks().catch((err) => {
  console.error('[checkPhase3 failed]', err)
  process.exit(1)
})
