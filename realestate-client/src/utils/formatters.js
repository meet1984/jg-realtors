import { getApiOrigin } from '../services/api'

export const PROPERTY_TYPE_LABELS = {
  villa: 'Villa',
  penthouse: 'Penthouse',
  apartment: 'Apartment',
  farmhouse: 'Farmhouse',
  plot: 'Plot',
  commercial: 'Commercial',
}

export const PROPERTY_STATUS_LABELS = {
  available: 'Available',
  sold: 'Sold',
  rented: 'Rented',
}

export function formatInrPrice(amount, purpose = 'sale') {
  const value = Number(amount)
  if (!Number.isFinite(value) || value <= 0) return '—'

  let formatted
  if (value >= 1e7) {
    const cr = value / 1e7
    formatted = `₹${Number(cr.toFixed(2))} Cr`
  } else if (value >= 1e5) {
    const lakh = value / 1e5
    formatted = `₹${Number(lakh.toFixed(2))} L`
  } else {
    formatted = `₹${Math.round(value).toLocaleString('en-IN')}`
  }

  return purpose === 'rent' ? `${formatted}/mo` : formatted
}

export function formatPropertyType(type) {
  return PROPERTY_TYPE_LABELS[type] || type || '—'
}

export function formatPropertyStatus(status) {
  return PROPERTY_STATUS_LABELS[status] || status || '—'
}

export function formatShortDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatArea(sqft) {
  const num = Number(sqft)
  if (!Number.isFinite(num) || num <= 0) return '—'
  return `${Math.round(num).toLocaleString('en-IN')} sq ft`
}

export function resolveImageUrl(filePath) {
  if (!filePath) return ''
  // Keep external URLs and bundled/inline local assets intact
  if (
    filePath.startsWith('http://') ||
    filePath.startsWith('https://') ||
    filePath.startsWith('data:') ||
    filePath.startsWith('blob:')
  ) {
    return filePath
  }
  // Prefix only backend-served uploads with the configured API origin
  if (filePath.startsWith('/uploads/')) {
    return `${getApiOrigin()}${filePath}`
  }
  return filePath
}
