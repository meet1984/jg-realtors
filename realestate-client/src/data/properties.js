import heroCourtyard from '../assets/properties/hero-courtyard.jpg'
import ridge01 from '../assets/properties/ridge-01.jpg'
import ridge02 from '../assets/properties/ridge-02.jpg'
import ridge03 from '../assets/properties/ridge-03.jpg'
import veranda01 from '../assets/properties/veranda-01.jpg'
import veranda02 from '../assets/properties/veranda-02.jpg'
import veranda03 from '../assets/properties/veranda-03.jpg'
import villa01 from '../assets/properties/villa-01.jpg'
import villa02 from '../assets/properties/villa-02.jpg'
import villa03 from '../assets/properties/villa-03.jpg'

/**
 * STATIC mode catalog — sourced verbatim from
 * .agents/skills/luxury-realestate-ui/references/copy-and-specs.md
 * Field names match GET /api/properties responses identically.
 */
export const STATIC_PROPERTIES = [
  {
    id: 1,
    slug: 'the-limestone-courtyard-villa',
    title: 'The Limestone Courtyard Villa',
    description:
      'Hand-cut Dholpur stone wrapped around a sunken reflection courtyard.',
    priceInr: 185000000,
    propertyType: 'villa',
    purpose: 'sale',
    city: 'New Delhi',
    locality: 'Chattarpur Farms',
    areaSqft: 8400,
    bedrooms: 5,
    bathrooms: 6,
    amenities: ['Private Lap Pool', 'Sunken Reflection Courtyard'],
    isFeatured: true,
    status: 'available',
    createdAt: '2026-12-01T00:00:00.000Z',
    images: [
      {
        id: 101,
        filePath: villa01,
        originalName: 'South elevation and private lap pool terrace',
        isCover: true,
        sortOrder: 0,
      },
      {
        id: 102,
        filePath: heroCourtyard,
        originalName: 'Sunken reflection courtyard and arched colonnade',
        isCover: false,
        sortOrder: 1,
      },
      {
        id: 103,
        filePath: villa02,
        originalName: 'Primary living salon with courtyard sightlines',
        isCover: false,
        sortOrder: 2,
      },
      {
        id: 104,
        filePath: villa03,
        originalName: 'Evening lighting along the interior gallery axis',
        isCover: false,
        sortOrder: 3,
      },
    ],
    coverImage: {
      id: 101,
      filePath: villa01,
      originalName: 'South elevation and private lap pool terrace',
      isCover: true,
    },
  },
  {
    id: 2,
    slug: 'penthouse-09-the-ridge',
    title: 'Penthouse 09 — The Ridge',
    description:
      'Floor-to-ceiling glazing framing uninterrupted Aravalli views.',
    priceInr: 142000000,
    propertyType: 'penthouse',
    purpose: 'sale',
    city: 'Gurugram',
    locality: 'DLF Phase 5',
    areaSqft: 5200,
    bedrooms: 4,
    bathrooms: 5,
    amenities: ['Wrap-around Sky Terrace', 'Aravalli Views'],
    isFeatured: true,
    status: 'available',
    createdAt: '2026-12-02T00:00:00.000Z',
    images: [
      {
        id: 201,
        filePath: ridge01,
        originalName: 'Floor-to-ceiling perimeter glazing and terrace edge',
        isCover: true,
        sortOrder: 0,
      },
      {
        id: 202,
        filePath: ridge02,
        originalName: 'Kitchen pavilion and sky terrace transition',
        isCover: false,
        sortOrder: 1,
      },
      {
        id: 203,
        filePath: ridge03,
        originalName: 'Principal bedroom suite overlooking the ridge line',
        isCover: false,
        sortOrder: 2,
      },
    ],
    coverImage: {
      id: 201,
      filePath: ridge01,
      originalName: 'Floor-to-ceiling perimeter glazing and terrace edge',
      isCover: true,
    },
  },
  {
    id: 3,
    slug: 'casa-veranda',
    title: 'Casa Veranda',
    description:
      'Restored laterite masonry softened by indoor-outdoor monsoon verandas.',
    priceInr: 98000000,
    propertyType: 'villa',
    purpose: 'sale',
    city: 'North Goa',
    locality: 'Assagao',
    areaSqft: 4600,
    bedrooms: 4,
    bathrooms: 4,
    amenities: ['Teak Pavilion', 'Monsoon Verandas'],
    isFeatured: true,
    status: 'available',
    createdAt: '2026-12-03T00:00:00.000Z',
    images: [
      {
        id: 301,
        filePath: veranda01,
        originalName: 'Restored masonry elevation and timber louver screen',
        isCover: true,
        sortOrder: 0,
      },
      {
        id: 302,
        filePath: veranda02,
        originalName: 'Garden threshold and deep monsoon veranda overhang',
        isCover: false,
        sortOrder: 1,
      },
      {
        id: 303,
        filePath: veranda03,
        originalName: 'Private courtyard lawn and twilight pool deck',
        isCover: false,
        sortOrder: 2,
      },
    ],
    coverImage: {
      id: 301,
      filePath: veranda01,
      originalName: 'Restored masonry elevation and timber louver screen',
      isCover: true,
    },
  },
]

export function getStaticPropertyById(id) {
  const numId = Number(id)
  return (
    STATIC_PROPERTIES.find(
      (item) => item.id === numId || item.slug === String(id),
    ) || null
  )
}
