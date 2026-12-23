const DEFAULT_WHATSAPP = '+91 98716 50869'

export function getContactConfig() {
  const phone = (import.meta.env.VITE_CONTACT_PHONE || DEFAULT_WHATSAPP).trim()
  const whatsappRaw = (
    import.meta.env.VITE_CONTACT_WHATSAPP || DEFAULT_WHATSAPP
  ).trim()
  const email = (import.meta.env.VITE_CONTACT_EMAIL || '').trim()
  const location = (import.meta.env.VITE_CONTACT_LOCATION || '').trim()
  const mapRaw = (import.meta.env.VITE_MAP_EMBED_URL || '').trim()
  const whatsappDigits = whatsappRaw.replace(/\D/g, '')

  return {
    phone,
    phoneHref: phone ? `tel:${phone.replace(/\s+/g, '')}` : '',
    whatsappRaw,
    whatsappDigits,
    whatsappHref: whatsappDigits ? `https://wa.me/${whatsappDigits}` : '',
    email,
    emailHref: email ? `mailto:${email}` : '',
    location,
    mapEmbedUrl: mapRaw.startsWith('https://') ? mapRaw : '',
    hasChannels: Boolean(phone || whatsappDigits || email || location),
  }
}

export function buildWhatsAppUrl(message) {
  const { whatsappDigits } = getContactConfig()
  const target = whatsappDigits || '919871650869'
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`
}
