import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads')
export const PROPERTY_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'properties')

export async function safeUnlinkAbsolute(filePath) {
  if (!filePath) return
  try {
    const resolved = path.resolve(filePath)
    if (!resolved.startsWith(PROPERTY_UPLOADS_DIR + path.sep)) return
    await fs.unlink(resolved)
  } catch (err) {
    if (err?.code !== 'ENOENT') {
      console.warn('[fileCleanup] Failed to unlink file:', err.message)
    }
  }
}

export async function safeUnlinkPublicPath(publicPath) {
  if (!publicPath || typeof publicPath !== 'string') return
  const prefix = '/uploads/properties/'
  if (!publicPath.startsWith(prefix)) return
  const filename = path.basename(publicPath)
  await safeUnlinkAbsolute(path.join(PROPERTY_UPLOADS_DIR, filename))
}
