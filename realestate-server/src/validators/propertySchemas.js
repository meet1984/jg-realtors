import { z } from 'zod'
import {
  PROPERTY_PURPOSES,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
} from '../models/Property.js'

const positiveInt = z.coerce.number().int().positive()

export const idParamSchema = z.object({
  id: positiveInt,
})

export const imageIdParamSchema = z.object({
  id: positiveInt,
  imageId: positiveInt,
})

const amenitiesSchema = z
  .array(z.string().trim().min(1).max(80))
  .max(30, 'Maximum 30 amenities allowed.')
  .default([])

export const propertyBodySchema = z.object({
  title: z
    .string({ required_error: 'Title is required.' })
    .trim()
    .min(3, 'Title must be at least 3 characters.')
    .max(200, 'Title must be 200 characters or fewer.'),
  description: z
    .string({ required_error: 'Description is required.' })
    .trim()
    .min(10, 'Description must be at least 10 characters.')
    .max(5000, 'Description must be 5000 characters or fewer.'),
  priceInr: z.coerce
    .number({ invalid_type_error: 'Price must be a valid number.' })
    .int('Price must be a whole number in INR.')
    .min(1, 'Price must be greater than zero.')
    .max(999999999999, 'Price exceeds supported limit.'),
  propertyType: z.enum(PROPERTY_TYPES, {
    errorMap: () => ({ message: 'Select a valid property type.' }),
  }),
  purpose: z.enum(PROPERTY_PURPOSES, {
    errorMap: () => ({ message: 'Select Sale or Rent.' }),
  }),
  city: z
    .string({ required_error: 'City is required.' })
    .trim()
    .min(2, 'City is required.')
    .max(120),
  locality: z
    .string({ required_error: 'Locality is required.' })
    .trim()
    .min(2, 'Locality is required.')
    .max(120),
  areaSqft: z.coerce
    .number({ invalid_type_error: 'Area must be a valid number.' })
    .int('Area must be a whole number.')
    .min(1, 'Area must be at least 1 sq ft.')
    .max(10000000),
  bedrooms: z.coerce.number().int().min(0).max(50).default(0),
  bathrooms: z.coerce.number().int().min(0).max(50).default(0),
  amenities: amenitiesSchema,
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  status: z.enum(PROPERTY_STATUSES).default('available'),
})

export const publishToggleSchema = z.object({
  isPublished: z.boolean({
    required_error: 'isPublished boolean is required.',
  }),
})

export const adminPropertyListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(PROPERTY_STATUSES).optional(),
  purpose: z.enum(PROPERTY_PURPOSES).optional(),
  type: z.enum(PROPERTY_TYPES).optional(),
  isPublished: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
})
