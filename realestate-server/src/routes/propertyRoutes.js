import { Router } from 'express'
import { fn, col, Op } from 'sequelize'
import { validate } from '../middleware/validate.js'
import { Property, PropertyImage } from '../models/index.js'
import { PROPERTY_TYPES } from '../models/Property.js'
import { AppError } from '../utils/appError.js'
import { idParamSchema } from '../validators/propertySchemas.js'
import { publicPropertyListQuerySchema } from '../validators/publicQuerySchemas.js'

const router = Router()

const SORT_ORDERS = {
  newest: [['createdAt', 'DESC']],
  price_asc: [['priceInr', 'ASC'], ['createdAt', 'DESC']],
  price_desc: [['priceInr', 'DESC'], ['createdAt', 'DESC']],
  area_desc: [['areaSqft', 'DESC'], ['createdAt', 'DESC']],
}

function serializePublicProperty(propertyInstance) {
  const plain = propertyInstance.toJSON
    ? propertyInstance.toJSON()
    : propertyInstance
  const images = Array.isArray(plain.images) ? plain.images : []
  const sortedImages = [...images].sort((a, b) => {
    if (a.isCover !== b.isCover) return a.isCover ? -1 : 1
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder
    return a.id - b.id
  })
  const coverImage = sortedImages[0] || null

  return {
    id: plain.id,
    slug: plain.slug,
    title: plain.title,
    description: plain.description,
    priceInr: Number(plain.priceInr),
    propertyType: plain.propertyType,
    purpose: plain.purpose,
    city: plain.city,
    locality: plain.locality,
    areaSqft: plain.areaSqft,
    bedrooms: plain.bedrooms,
    bathrooms: plain.bathrooms,
    amenities: Array.isArray(plain.amenities) ? plain.amenities : [],
    isFeatured: Boolean(plain.isFeatured),
    status: plain.status,
    createdAt: plain.createdAt,
    images: sortedImages.map((img) => ({
      id: img.id,
      filePath: img.filePath,
      originalName: img.originalName,
      isCover: Boolean(img.isCover),
      sortOrder: img.sortOrder,
    })),
    coverImage: coverImage
      ? {
          id: coverImage.id,
          filePath: coverImage.filePath,
          originalName: coverImage.originalName,
          isCover: Boolean(coverImage.isCover),
        }
      : null,
  }
}

router.get('/types', async (_req, res, next) => {
  try {
    const rows = await Property.findAll({
      where: { isPublished: true },
      attributes: [
        'propertyType',
        [fn('COUNT', col('id')), 'count'],
      ],
      group: ['propertyType'],
      raw: true,
    })

    const countMap = new Map()
    for (const row of rows) {
      countMap.set(row.propertyType, Number(row.count))
    }

    const types = PROPERTY_TYPES.map((type) => ({
      type,
      count: countMap.get(type) || 0,
    }))

    return res.status(200).json({ data: types })
  } catch (err) {
    return next(err)
  }
})

router.get(
  '/',
  validate({ query: publicPropertyListQuerySchema }),
  async (req, res, next) => {
    try {
      const {
        q,
        type,
        purpose,
        minPrice,
        maxPrice,
        bedrooms,
        featured,
        sort,
        page,
        limit,
      } = req.validatedQuery

      const where = { isPublished: true }

      if (type) where.propertyType = type
      if (purpose) where.purpose = purpose
      if (featured === 'true') where.isFeatured = true
      if (featured === 'false') where.isFeatured = false
      if (bedrooms !== undefined) {
        where.bedrooms = { [Op.gte]: bedrooms }
      }

      if (minPrice !== undefined || maxPrice !== undefined) {
        where.priceInr = {}
        if (minPrice !== undefined) where.priceInr[Op.gte] = minPrice
        if (maxPrice !== undefined) where.priceInr[Op.lte] = maxPrice
      }

      if (q) {
        where[Op.or] = [
          { locality: { [Op.like]: `%${q}%` } },
          { city: { [Op.like]: `%${q}%` } },
          { title: { [Op.like]: `%${q}%` } },
        ]
      }

      const offset = (page - 1) * limit
      const order = SORT_ORDERS[sort] || SORT_ORDERS.newest

      const { rows, count } = await Property.findAndCountAll({
        where,
        distinct: true,
        include: [{ model: PropertyImage, as: 'images' }],
        order,
        limit,
        offset,
      })

      return res.status(200).json({
        data: rows.map(serializePublicProperty),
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
  '/:id',
  validate({ params: idParamSchema }),
  async (req, res, next) => {
    try {
      const property = await Property.findOne({
        where: {
          id: req.validatedParams.id,
          isPublished: true,
        },
        include: [{ model: PropertyImage, as: 'images' }],
      })

      if (!property) {
        return next(new AppError('Property not found.', 404, 'NOT_FOUND'))
      }

      return res.status(200).json({
        data: serializePublicProperty(property),
      })
    } catch (err) {
      return next(err)
    }
  },
)

export default router
