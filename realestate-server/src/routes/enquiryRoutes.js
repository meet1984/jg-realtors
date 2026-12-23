import { Router } from 'express'
import { enquiryLimiter } from '../middleware/rateLimiters.js'
import { validate } from '../middleware/validate.js'
import { Enquiry, Property } from '../models/index.js'
import { AppError } from '../utils/appError.js'
import { createEnquirySchema } from '../validators/enquirySchemas.js'

const router = Router()

router.post(
  '/',
  enquiryLimiter,
  validate({ body: createEnquirySchema }),
  async (req, res, next) => {
    try {
      const { propertyId, name, phone, email, preferredDate, message, source } =
        req.body

      let resolvedPropertyId = null
      let propertyTitleSnapshot = null

      if (propertyId) {
        const property = await Property.findOne({
          where: { id: propertyId, isPublished: true },
          attributes: ['id', 'title'],
        })
        if (!property) {
          return next(
            new AppError(
              'Selected property is no longer available.',
              404,
              'PROPERTY_NOT_FOUND',
            ),
          )
        }
        resolvedPropertyId = property.id
        propertyTitleSnapshot = property.title
      }

      const enquiry = await Enquiry.create({
        propertyId: resolvedPropertyId,
        propertyTitleSnapshot,
        name,
        phone,
        email: email || null,
        preferredDate: preferredDate || null,
        message: message || null,
        source,
        status: 'new',
      })

      return res.status(201).json({
        data: {
          id: enquiry.id,
          propertyId: enquiry.propertyId,
          propertyTitle: enquiry.propertyTitleSnapshot,
          name: enquiry.name,
          preferredDate: enquiry.preferredDate,
          status: enquiry.status,
          createdAt: enquiry.createdAt,
        },
      })
    } catch (err) {
      return next(err)
    }
  },
)

export default router
