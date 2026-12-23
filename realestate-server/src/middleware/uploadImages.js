import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import fsSync from 'node:fs'
import path from 'node:path'
import multer from 'multer'
import { AppError } from '../utils/appError.js'
import {
  PROPERTY_UPLOADS_DIR,
  safeUnlinkAbsolute,
} from '../utils/fileCleanup.js'

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_IMAGES_PER_UPLOAD = 12

const ALLOWED_EXTENSIONS = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
])

const VALID_EXT_SET = new Set(['.jpg', '.jpeg', '.png', '.webp'])

fsSync.mkdirSync(PROPERTY_UPLOADS_DIR, { recursive: true })

export function detectImageMimeFromBuffer(buf) {
  if (!buf || buf.length < 12) return null

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg'
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png'
  }

  // WebP: RIFF....WEBP
  const riff = buf.subarray(0, 4).toString('ascii')
  const webp = buf.subarray(8, 12).toString('ascii')
  if (riff === 'RIFF' && webp === 'WEBP') {
    return 'image/webp'
  }

  return null
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, PROPERTY_UPLOADS_DIR)
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_EXTENSIONS.get(file.mimetype) || '.bin'
    cb(null, `${crypto.randomUUID()}${ext}`)
  },
})

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase()
  if (!ALLOWED_EXTENSIONS.has(file.mimetype) || !VALID_EXT_SET.has(ext)) {
    return cb(
      new AppError(
        'Only JPG, PNG, and WebP images are allowed.',
        400,
        'INVALID_IMAGE_TYPE',
      ),
    )
  }
  return cb(null, true)
}

export const uploadPropertyImages = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_IMAGE_BYTES,
    files: MAX_IMAGES_PER_UPLOAD,
  },
}).array('images', MAX_IMAGES_PER_UPLOAD)

export async function verifyUploadedImageSignatures(req, _res, next) {
  const files = req.files || []
  if (files.length === 0) {
    return next()
  }

  try {
    for (const file of files) {
      const handle = await fs.open(file.path, 'r')
      const header = Buffer.alloc(12)
      try {
        await handle.read(header, 0, 12, 0)
      } finally {
        await handle.close()
      }

      const detectedMime = detectImageMimeFromBuffer(header)
      if (!detectedMime || detectedMime !== file.mimetype) {
        await Promise.all(files.map((item) => safeUnlinkAbsolute(item.path)))
        return next(
          new AppError(
            `"${file.originalname}" is not a valid JPG, PNG, or WebP image file.`,
            400,
            'INVALID_IMAGE_CONTENT',
          ),
        )
      }
    }

    return next()
  } catch (err) {
    await Promise.all(files.map((item) => safeUnlinkAbsolute(item.path)))
    return next(err)
  }
}
