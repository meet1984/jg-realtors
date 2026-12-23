export function getContactConfig() {
  const phone = (import.meta.env.VITE_CONTACT_PHONE || '').trim()
  const whatsappRaw = (import.meta.env.VITE_CONTACT_WHATSAPP || '').trim()
  const email = (import.meta.env.VITE_CONTACT_EMAIL || '').trim()
  const mapRaw = (import.meta.env.VITE_MAP_EMBED_URL || '').trim()
  const whatsappDigits = whatsappRaw.replace(/\D/g, '')

  return {
    phone,
    phoneHref: phone ? `tel:${phone.replace(/\s+/g, '')}` : '',
    whatsappRaw,
    whatsappHref: whatsappDigits ? `https://wa.me/${whatsappDigits}` : '',
    email,
    emailHref: email ? `mailto:${email}` : '',
    mapEmbedUrl: mapRaw.startsWith('https://') ? mapRaw : '',
    hasChannels: Boolean(phone || whatsappDigits || email),
  }
}
