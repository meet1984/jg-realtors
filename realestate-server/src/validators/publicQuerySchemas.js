import { z } from 'zod'
import { PROPERTY_PURPOSES, PROPERTY_TYPES } from '../models/Property.js'

const optionalNonNegativeInt = z.preprocess(
  (value) => (value === '' || value === undefined ? undefined : value),
  z.coerce.number().int().min(0).max(999999999999).optional(),
)

export const publicPropertyListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  type: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.enum(PROPERTY_TYPES).optional(),
  ),
  purpose: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.enum(PROPERTY_PURPOSES).optional(),
  ),
  minPrice: optionalNonNegativeInt,
  maxPrice: optionalNonNegativeInt,
  bedrooms: z.preprocess(
    (value) => (value === '' || value === undefined ? undefined : value),
    z.coerce.number().int().min(0).max(50).optional(),
  ),
  featured: z.enum(['true', 'false']).optional(),
  sort: z
    .enum(['newest', 'price_asc', 'price_desc', 'area_desc'])
    .default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(9),
})
