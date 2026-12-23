/**
 * Curated architectural residences sourced verbatim from
 * .agents/skills/luxury-realestate-ui/references/copy-and-specs.md
 */
export const EDITORIAL_IMAGES = {
  hero: {
    url: 'https://images.unsplash.com/photo-1760261131012-f63e216ecdb9?auto=format&fit=crop&w=2400&q=85',
    alt: 'Sunlit minimalist stone courtyard with still reflection pool and architectural arches',
  },
  philosophyPrimary: {
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=85',
    alt: 'Contemporary architectural residence framed by warm natural light, stone, and generous glazing',
  },
  philosophySecondary: {
    url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85',
    alt: 'Quiet architectural interior showcasing clean spatial proportion and daylight planes',
  },
}

export const PROPERTIES = [
  {
    id: 'limestone-courtyard-villa',
    index: '01',
    name: 'The Limestone Courtyard Villa',
    location: 'Chattarpur Farms, New Delhi',
    price: '₹18.5 Cr',
    specs: '5 Beds · 6 Baths · 8,400 sq ft · Private Lap Pool',
    specGrid: [
      { label: 'Bedrooms', value: '5' },
      { label: 'Bathrooms', value: '6' },
      { label: 'Built Area', value: '8,400 sq ft' },
      { label: 'Signature Feature', value: 'Private Lap Pool' },
    ],
    tagline:
      'Hand-cut Dholpur stone wrapped around a sunken reflection courtyard.',
    cardImage: {
      url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2000&q=85',
      alt: 'Exterior view of The Limestone Courtyard Villa with expansive glazing and private lap pool',
    },
    gallery: [
      {
        id: 'villa-01',
        url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1800&q=85',
        alt: 'Full-width architectural facade opening onto the private lap pool terrace',
        caption: 'South elevation and private lap pool terrace',
        aspect: '4 / 3',
      },
      {
        id: 'villa-02',
        url: 'https://images.unsplash.com/photo-1760261131012-f63e216ecdb9?auto=format&fit=crop&w=1600&q=85',
        alt: 'Sunken reflection courtyard framed by stone masonry and arched openings',
        caption: 'Sunken reflection courtyard and arched colonnade',
        aspect: '4 / 5',
      },
      {
        id: 'villa-03',
        url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85',
        alt: 'Primary living pavilion bathed in filtered daylight with natural stone finishes',
        caption: 'Primary living salon with courtyard sightlines',
        aspect: '4 / 3',
      },
      {
        id: 'villa-04',
        url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1800&q=85',
        alt: 'Minimalist interior gallery corridor with warm architectural lighting',
        caption: 'Evening lighting along the interior gallery axis',
        aspect: '16 / 10',
      },
    ],
  },
  {
    id: 'penthouse-09-the-ridge',
    index: '02',
    name: 'Penthouse 09 — The Ridge',
    location: 'DLF Phase 5, Gurugram',
    price: '₹14.2 Cr',
    specs: '4 Beds · 5 Baths · 5,200 sq ft · Wrap-around Sky Terrace',
    specGrid: [
      { label: 'Bedrooms', value: '4' },
      { label: 'Bathrooms', value: '5' },
      { label: 'Built Area', value: '5,200 sq ft' },
      { label: 'Signature Feature', value: 'Wrap-around Sky Terrace' },
    ],
    tagline: 'Floor-to-ceiling glazing framing uninterrupted Aravalli views.',
    cardImage: {
      url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=85',
      alt: 'Architectural glazing elevation representing Penthouse 09 — The Ridge',
    },
    gallery: [
      {
        id: 'ridge-01',
        url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=85',
        alt: 'Expansive glass elevation opening toward the sky terrace and ridge horizon',
        caption: 'Floor-to-ceiling perimeter glazing and terrace edge',
        aspect: '4 / 3',
      },
      {
        id: 'ridge-02',
        url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85',
        alt: 'Open-plan living room framed by full-height glazing and muted plaster planes',
        caption: 'Main living volume framed for uninterrupted horizon light',
        aspect: '4 / 5',
      },
      {
        id: 'ridge-03',
        url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1800&q=85',
        alt: 'Architectural dining and terrace threshold bathed in morning daylight',
        caption: 'Kitchen pavilion and sky terrace transition',
        aspect: '4 / 3',
      },
      {
        id: 'ridge-04',
        url: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1800&q=85',
        alt: 'Serene principal suite with minimal timber accents and wide horizon windows',
        caption: 'Principal bedroom suite overlooking the ridge line',
        aspect: '16 / 10',
      },
    ],
  },
  {
    id: 'casa-veranda',
    index: '03',
    name: 'Casa Veranda',
    location: 'Assagao, North Goa',
    price: '₹9.8 Cr',
    specs: '4 Beds · 4 Baths · 4,600 sq ft · Teak Pavilion',
    specGrid: [
      { label: 'Bedrooms', value: '4' },
      { label: 'Bathrooms', value: '4' },
      { label: 'Built Area', value: '4,600 sq ft' },
      { label: 'Signature Feature', value: 'Teak Pavilion' },
    ],
    tagline:
      'Restored laterite masonry softened by indoor-outdoor monsoon verandas.',
    cardImage: {
      url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1600&q=85',
      alt: 'Warm timber and masonry exterior of Casa Veranda framed by landscaped gardens',
    },
    gallery: [
      {
        id: 'casa-01',
        url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1800&q=85',
        alt: 'Timber-accented residence elevation opening onto garden verandas',
        caption: 'Restored masonry elevation and timber louver screen',
        aspect: '4 / 3',
      },
      {
        id: 'casa-02',
        url: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1600&q=85',
        alt: 'Quiet garden entry sequence and shaded monsoon overhang',
        caption: 'Garden threshold and deep monsoon veranda overhang',
        aspect: '4 / 5',
      },
      {
        id: 'casa-03',
        url: 'https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=1800&q=85',
        alt: 'Indoor-outdoor veranda threshold connecting living areas to the courtyard',
        caption: 'Indoor-outdoor teak pavilion connection',
        aspect: '4 / 3',
      },
      {
        id: 'casa-04',
        url: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1800&q=85',
        alt: 'Sunlit courtyard terrace framed by serene architectural lines',
        caption: 'Private courtyard lawn and twilight pool deck',
        aspect: '16 / 10',
      },
    ],
  },
]
