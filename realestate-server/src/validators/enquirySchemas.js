import { z } from 'zod'
import { ENQUIRY_SOURCES, ENQUIRY_STATUSES } from '../models/Enquiry.js'

export const createEnquirySchema = z.object({
  propertyId: z.coerce.number().int().positive().nullable().optional(),
  name: z
    .string({ required_error: 'Full name is required.' })
    .trim()
    .min(2, 'Please enter your full name.')
    .max(120),
  phone: z
    .string({ required_error: 'Phone number is required.' })
    .trim()
    .min(6, 'Enter a valid phone number.')
    .max(30),
  email: z
    .union([
      z.string().trim().toLowerCase().email('Enter a valid email address.'),
      z.literal(''),
      z.null(),
    ])
    .optional(),
  preferredDate: z
    .union([
      z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Preferred date must be YYYY-MM-DD.'),
      z.literal(''),
      z.null(),
    ])
    .optional(),
  message: z.string().trim().max(2000).optional(),
  source: z.enum(ENQUIRY_SOURCES).default('contact_page'),
})

export const adminEnquiryListQuerySchema = z.object({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
})

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES, {
    errorMap: () => ({ message: 'Status must be new or contacted.' }),
  }),
})
