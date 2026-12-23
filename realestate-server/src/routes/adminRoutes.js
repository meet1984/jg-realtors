import { Router } from 'express'
import { Op } from 'sequelize'
import { requireAdmin } from '../middleware/requireAdmin.js'
import {
  uploadPropertyImages,
  verifyUploadedImageSignatures,
} from '../middleware/uploadImages.js'
import { validate } from '../middleware/validate.js'
import {
  Enquiry,
  Property,
  PropertyImage,
  sequelize,
} from '../models/index.js'
import { AppError } from '../utils/appError.js'
import {
  safeUnlinkAbsolute,
  safeUnlinkPublicPath,
} from '../utils/fileCleanup.js'
import { createPropertySlug } from '../utils/slug.js'
import {
  adminEnquiryListQuerySchema,
  updateEnquiryStatusSchema,
} from '../validators/enquirySchemas.js'
import {
  adminPropertyListQuerySchema,
  idParamSchema,
  imageIdParamSchema,
  propertyBodySchema,
  publishToggleSchema,
} from '../validators/propertySchemas.js'

const router = Router()

// Server-side guard on EVERY admin route
router.use(requireAdmin)

const IMAGE_ORDER = [
  ['isCover', 'DESC'],
  ['sortOrder', 'ASC'],
  ['id', 'ASC'],
]

function serializeProperty(propertyInstance) {
  const plain = propertyInstance.toJSON ? propertyInstance.toJSON() : propertyInstance
  const images = Array.isArray(plain.images) ? plain.images : []
  const coverImage = images.find((img) => img.isCover) || images[0] || null
  return {
    ...plain,
    priceInr: Number(plain.priceInr),
    images,
    coverImage,
  }
}

/* ==========================================================================
   Dashboard
   ========================================================================== */

router.get('/dashboard', async (_req, res, next) => {
  try {
    const [
      total,
      available,
      sold,
      rented,
      published,
      drafts,
      newEnquiries,
      totalEnquiries,
      recentEnquiries,
      recentProperties,
    ] = await Promise.all([
      Property.count(),
      Property.count({ where: { status: 'available' } }),
      Property.count({ where: { status: 'sold' } }),
      Property.count({ where: { status: 'rented' } }),
      Property.count({ where: { isPublished: true } }),
      Property.count({ where: { isPublished: false } }),
      Enquiry.count({ where: { status: 'new' } }),
      Enquiry.count(),
      Enquiry.findAll({
        order: [['createdAt', 'DESC']],
        limit: 5,
        include: [
          {
            model: Property,
            as: 'property',
            attributes: ['id', 'title'],
            required: false,
          },
        ],
      }),
      Property.findAll({
        order: [['createdAt', 'DESC']],
        limit: 5,
        include: [{ model: PropertyImage, as: 'images' }],
      }),
    ])

    return res.status(200).json({
      data: {
        counts: {
          total,
          available,
          sold,
          rented,
          published,
          drafts,
          newEnquiries,
          totalEnquiries,
        },
        recentEnquiries,
        recentProperties: recentProperties.map(serializeProperty),
      },
    })
  } catch (err) {
    return next(err)
  }
})

/* ==========================================================================
   Properties CRUD
   ========================================================================== */

router.get(
  '/properties',
  validate({ query: adminPropertyListQuerySchema }),
  async (req, res, next) => {
    try {
      const { q, status, purpose, type, isPublished, page, limit } =
        req.validatedQuery

      const where = {}
      if (status) where.status = status
      if (purpose) where.purpose = purpose
      if (type) where.propertyType = type
      if (isPublished === 'true') where.isPublished = true
      if (isPublished === 'false') where.isPublished = false

      if (q) {
        where[Op.or] = [
          { title: { [Op.like]: `%${q}%` } },
          { city: { [Op.like]: `%${q}%` } },
          { locality: { [Op.like]: `%${q}%` } },
        ]
      }

      const offset = (page - 1) * limit
      const { rows, count } = await Property.findAndCountAll({
        where,
        distinct: true,
        include: [{ model: PropertyImage, as: 'images' }],
        order: [
          ['createdAt', 'DESC'],
          [{ model: PropertyImage, as: 'images' }, 'isCover', 'DESC'],
          [{ model: PropertyImage, as: 'images' }, 'sortOrder', 'ASC'],
        ],
        limit,
        offset,
      })

      return res.status(200).json({
        data: rows.map(serializeProperty),
        meta: {
          page,
          limit,
          total: count,
          totalPages: Math.max(1, Math.ceil(count / limit)),
        },
      })
    } catch (err) {
      return next(err)
    }
  },
)

router.get(
  '/properties/:id',
  validate({ params: idParamSchema }),
  async (req, res, next) => {
    try {
      const property = await Property.findByPk(req.validatedParams.id, {
        include: [{ model: PropertyImage, as: 'images' }],
        order: IMAGE_ORDER.map(([col, dir]) => [
          { model: PropertyImage, as: 'images' },
          col,
          dir,
        ]),
      })

      if (!property) {
        return next(new AppError('Property not found.', 404, 'NOT_FOUND'))
      }

      return res.status(200).json({
        data: serializeProperty(property),
      })
    } catch (err) {
      return next(err)
    }
  },
)

router.post(
  '/properties',
  validate({ body: propertyBodySchema }),
  async (req, res, next) => {
    try {
      const slug = createPropertySlug(req.body.title)
      const created = await Property.create({
        ...req.body,
        slug,
      })

      const full = await Property.findByPk(created.id, {
        include: [{ model: PropertyImage, as: 'images' }],
      })

      return res.status(201).json({
        data: serializeProperty(full),
      })
    } catch (err) {
      return next(err)
    }
  },
)

router.put(
  '/properties/:id',
  validate({ params: idParamSchema, body: propertyBodySchema }),
  async (req, res, next) => {
    try {
      const property = await Property.findByPk(req.validatedParams.id)
      if (!property) {
        return next(new AppError('Property not found.', 404, 'NOT_FOUND'))
      }

      await property.update(req.body)

      const updated = await Property.findByPk(property.id, {
        include: [{ model: PropertyImage, as: 'images' }],
        order: IMAGE_ORDER.map(([col, dir]) => [
          { model: PropertyImage, as: 'images' },
          col,
          dir,
        ]),
      })

      return res.status(200).json({
        data: serializeProperty(updated),
      })
    } catch (err) {
      return next(err)
    }
  },
)

router.patch(
  '/properties/:id/publish',
  validate({ params: idParamSchema, body: publishToggleSchema }),
  async (req, res, next) => {
    try {
      const property = await Property.findByPk(req.validatedParams.id)
      if (!property) {
        return next(new AppError('Property not found.', 404, 'NOT_FOUND'))
      }

      await property.update({ isPublished: req.body.isPublished })

      return res.status(200).json({
        data: {
          id: property.id,
          isPublished: property.isPublished,
        },
      })
    } catch (err) {
      return next(err)
    }
  },
)

router.delete(
  '/properties/:id',
  validate({ params: idParamSchema }),
  async (req, res, next) => {
    try {
      const property = await Property.findByPk(req.validatedParams.id, {
        include: [{ model: PropertyImage, as: 'images' }],
      })

      if (!property) {
        return next(new AppError('Property not found.', 404, 'NOT_FOUND'))
      }

      const imagePaths = property.images.map((img) => img.filePath)
      await property.destroy()
      await Promise.all(imagePaths.map((p) => safeUnlinkPublicPath(p)))

      return res.status(200).json({
        data: { deleted: true, id: req.validatedParams.id },
      })
    } catch (err) {
      return next(err)
    }
  },
)

/* ==========================================================================
   Property Images (Multer + Magic Byte Check + Cover Selection)
   ========================================================================== */

router.post(
  '/properties/:id/images',
  validate({ params: idParamSchema }),
  uploadPropertyImages,
  verifyUploadedImageSignatures,
  async (req, res, next) => {
    const files = req.files || []

    try {
      if (files.length === 0) {
        return next(
          new AppError(
            'Please select at least one JPG, PNG, or WebP image.',
            400,
            'NO_FILES',
          ),
        )
      }

      const property = await Property.findByPk(req.validatedParams.id, {
        include: [{ model: PropertyImage, as: 'images' }],
      })

      if (!property) {
        await Promise.all(files.map((file) => safeUnlinkAbsolute(file.path)))
        return next(new AppError('Property not found.', 404, 'NOT_FOUND'))
      }

      const hasCover = property.images.some((img) => img.isCover)
      const startOrder = property.images.reduce(
        (max, img) => Math.max(max, img.sortOrder + 1),
        0,
      )

      const records = await PropertyImage.bulkCreate(
        files.map((file, index) => ({
          propertyId: property.id,
          filePath: `/uploads/properties/${file.filename}`,
          originalName: String(file.originalname || 'photo').slice(0, 255),
          mimeType: file.mimetype,
          sizeBytes: file.size,
          isCover: !hasCover && index === 0,
          sortOrder: startOrder + index,
        })),
      )

      return res.status(201).json({
        data: records,
      })
    } catch (err) {
      await Promise.all(files.map((file) => safeUnlinkAbsolute(file.path)))
      return next(err)
    }
  },
)

router.patch(
  '/properties/:id/images/:imageId/cover',
  validate({ params: imageIdParamSchema }),
  async (req, res, next) => {
    const { id, imageId } = req.validatedParams

    try {
      const target = await PropertyImage.findOne({
        where: { id: imageId, propertyId: id },
      })

      if (!target) {
        return next(new AppError('Image not found.', 404, 'NOT_FOUND'))
      }

      await sequelize.transaction(async (transaction) => {
        await PropertyImage.update(
          { isCover: false },
          { where: { propertyId: id }, transaction },
        )
        await target.update({ isCover: true }, { transaction })
      })

      return res.status(200).json({
        data: { id: target.id, propertyId: id, isCover: true },
      })
    } catch (err) {
      return next(err)
    }
  },
)

router.delete(
  '/properties/:id/images/:imageId',
  validate({ params: imageIdParamSchema }),
  async (req, res, next) => {
    const { id, imageId } = req.validatedParams

    try {
      const target = await PropertyImage.findOne({
        where: { id: imageId, propertyId: id },
      })

      if (!target) {
        return next(new AppError('Image not found.', 404, 'NOT_FOUND'))
      }

      const filePath = target.filePath
      const wasCover = target.isCover

      await sequelize.transaction(async (transaction) => {
        await target.destroy({ transaction })

        if (wasCover) {
          const nextCover = await PropertyImage.findOne({
            where: { propertyId: id },
            order: [
              ['sortOrder', 'ASC'],
              ['id', 'ASC'],
            ],
            transaction,
          })
          if (nextCover) {
            await nextCover.update({ isCover: true }, { transaction })
          }
        }
      })

      await safeUnlinkPublicPath(filePath)

      return res.status(200).json({
        data: { deleted: true, id: imageId },
      })
    } catch (err) {
      return next(err)
    }
  },
)

/* ==========================================================================
   Enquiries Management
   ========================================================================== */

router.get(
  '/enquiries',
  validate({ query: adminEnquiryListQuerySchema }),
  async (req, res, next) => {
    try {
      const { status, page, limit } = req.validatedQuery
      const where = status ? { status } : {}
      const offset = (page - 1) * limit

      const { rows, count } = await Enquiry.findAndCountAll({
        where,
        include: [
          {
            model: Property,
            as: 'property',
            attributes: ['id', 'title', 'locality', 'city'],
            required: false,
          },
        ],
        order: [['createdAt', 'DESC']],
        limit,
        offset,
      })

      return res.status(200).json({
        data: rows,
        meta: {
          page,
          limit,
          total: count,
          totalPages: Math.max(1, Math.ceil(count / limit)),
        },
      })
    } catch (err) {
      return next(err)
    }
  },
)

router.patch(
  '/enquiries/:id/status',
  validate({ params: idParamSchema, body: updateEnquiryStatusSchema }),
  async (req, res, next) => {
    try {
      const enquiry = await Enquiry.findByPk(req.validatedParams.id)
      if (!enquiry) {
        return next(new AppError('Enquiry not found.', 404, 'NOT_FOUND'))
      }

      await enquiry.update({ status: req.body.status })

      return res.status(200).json({
        data: enquiry,
      })
    } catch (err) {
      return next(err)
    }
  },
)

router.delete(
  '/enquiries/:id',
  validate({ params: idParamSchema }),
  async (req, res, next) => {
    try {
      const enquiry = await Enquiry.findByPk(req.validatedParams.id)
      if (!enquiry) {
        return next(new AppError('Enquiry not found.', 404, 'NOT_FOUND'))
      }

      await enquiry.destroy()

      return res.status(200).json({
        data: { deleted: true, id: req.validatedParams.id },
      })
    } catch (err) {
      return next(err)
    }
  },
)

export default router
