import crypto from 'node:crypto'

export function createPropertySlug(title) {
  const base = String(title || 'residence')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140)

  const suffix = crypto.randomBytes(3).toString('hex')
  return `${base || 'residence'}-${suffix}`
}
