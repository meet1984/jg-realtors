import assert from 'node:assert/strict'
import express from 'express'
import fs from 'node:fs/promises'
import jwt from 'jsonwebtoken'
import { createApp } from '../app.js'
import { errorHandler } from '../middleware/errorHandler.js'
import {
  uploadPropertyImages,
  verifyUploadedImageSignatures,
} from '../middleware/uploadImages.js'
import {
  PROPERTY_UPLOADS_DIR,
  safeUnlinkAbsolute,
} from '../utils/fileCleanup.js'

async function listUploads() {
  const entries = await fs.readdir(PROPERTY_UPLOADS_DIR)
  return entries.filter((name) => name !== '.gitkeep')
}

async function runSecurityAndUploadSuite() {
  // 1. Main app security checks (JWT forgery, path traversal, rate limits)
  const app = createApp()
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
  })
  const { port } = server.address()
  const origin = `http://127.0.0.1:${port}`
  const base = `${origin}/api/v1`

  try {
    // Forged JWT cookie must return 401
    const forgedToken = jwt.sign({ sub: 1, role: 'admin' }, 'wrong-secret-key')
    const forgedRes = await fetch(`${base}/admin/dashboard`, {
      headers: { Cookie: `jassi_token=${forgedToken}` },
    })
    assert.equal(forgedRes.status, 401, 'Forged JWT must be rejected with 401')
    const forgedJson = await forgedRes.json()
    assert.equal(forgedJson.error.code, 'INVALID_SESSION')

    // Path traversal on /uploads must never expose files outside uploads/
    const travRes = await fetch(`${origin}/uploads/../../package.json`)
    assert.ok(
      travRes.status === 404 || travRes.status === 400 || travRes.status === 403,
      `Path traversal should be blocked (got ${travRes.status})`,
    )

    // Login rate limiter: 5 allowed attempts, 6th returns 429
    let got429Login = false
    for (let i = 0; i < 6; i += 1) {
      const res = await fetch(`${base}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'bad', password: '' }),
      })
      if (res.status === 429) {
        const body = await res.json()
        assert.equal(body.error.code, 'LOGIN_RATE_LIMITED')
        got429Login = true
      }
    }
    assert.equal(got429Login, true, 'Login limiter must trigger 429 on 6th hit')

    // Enquiry rate limiter: 10 allowed attempts, 11th returns 429
    let got429Enquiry = false
    for (let i = 0; i < 11; i += 1) {
      const res = await fetch(`${base}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'X', phone: '1' }),
      })
      if (res.status === 429) {
        const body = await res.json()
        assert.equal(body.error.code, 'ENQUIRY_RATE_LIMITED')
        got429Enquiry = true
      }
    }
    assert.equal(
      got429Enquiry,
      true,
      'Enquiry limiter must trigger 429 on 11th hit',
    )
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }

  // 2. Isolated Multer + magic-byte upload tests (no DB required)
  const beforeFiles = new Set(await listUploads())
  const uploadApp = express()
  uploadApp.post(
    '/upload',
    uploadPropertyImages,
    verifyUploadedImageSignatures,
    (req, res) => {
      res.status(201).json({ files: req.files.map((f) => f.path) })
    },
  )
  uploadApp.use(errorHandler)

  const uploadServer = await new Promise((resolve) => {
    const s = uploadApp.listen(0, '127.0.0.1', () => resolve(s))
  })
  const uploadUrl = `http://127.0.0.1:${uploadServer.address().port}/upload`

  try {
    // 2a. Valid PNG header succeeds
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0, 0, 0, 0,
    ])
    const pngForm = new FormData()
    pngForm.append(
      'images',
      new Blob([validPng], { type: 'image/png' }),
      'photo.png',
    )
    const pngRes = await fetch(uploadUrl, { method: 'POST', body: pngForm })
    assert.equal(pngRes.status, 201, 'Valid PNG should upload cleanly')
    const pngBody = await pngRes.json()
    for (const p of pngBody.files) {
      await safeUnlinkAbsolute(p)
    }

    // 2b. Fake text renamed to .jpg rejected & cleaned from disk
    const fakeForm = new FormData()
    fakeForm.append(
      'images',
      new Blob(['hello world, not jpeg'], { type: 'image/jpeg' }),
      'spoof.jpg',
    )
    const fakeRes = await fetch(uploadUrl, { method: 'POST', body: fakeForm })
    assert.equal(fakeRes.status, 400, 'Spoofed JPG must return 400')
    const fakeJson = await fakeRes.json()
    assert.equal(fakeJson.error.code, 'INVALID_IMAGE_CONTENT')

    // 2c. Disallowed .txt extension rejected
    const txtForm = new FormData()
    txtForm.append(
      'images',
      new Blob(['plain text'], { type: 'text/plain' }),
      'notes.txt',
    )
    const txtRes = await fetch(uploadUrl, { method: 'POST', body: txtForm })
    assert.equal(txtRes.status, 400, 'TXT upload must return 400')

    // 2d. Oversized (> 5 MB) PNG rejected
    const bigPng = Buffer.concat([validPng, Buffer.alloc(5 * 1024 * 1024 + 64)])
    const bigForm = new FormData()
    bigForm.append(
      'images',
      new Blob([bigPng], { type: 'image/png' }),
      'huge.png',
    )
    const bigRes = await fetch(uploadUrl, { method: 'POST', body: bigForm })
    assert.equal(bigRes.status, 400, '>5MB upload must return 400')
    const bigJson = await bigRes.json()
    assert.equal(bigJson.error.code, 'LIMIT_FILE_SIZE')

    // Verify no leftover temp files remain on disk
    const afterFiles = await listUploads()
    const leftovers = afterFiles.filter((name) => !beforeFiles.has(name))
    assert.deepEqual(leftovers, [], `Unexpected leftover uploads: ${leftovers}`)

    console.log(
      '[checkPhase6] All security, rate-limit, traversal, and Multer upload tests passed.',
    )
  } finally {
    await new Promise((resolve) => uploadServer.close(resolve))
  }
}

runSecurityAndUploadSuite().catch((err) => {
  console.error('[checkPhase6 failed]', err)
  process.exit(1)
})
