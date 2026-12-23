import { getContactConfig } from '../utils/contactConfig'

export function ContactChannels({
  compact = false,
  showMap = false,
  mapTall = false,
}) {
  const contact = getContactConfig()

  return (
    <div
      className={
        compact ? 'contact-channels contact-channels--compact' : 'contact-channels'
      }
    >
      {contact.phone ? (
        <div className="contact-channel-card">
          <span className="spec-item__label">Phone</span>
          <a
            href={contact.phoneHref}
            className="contact-channel-card__value tabular-nums"
          >
            {contact.phone}
          </a>
        </div>
      ) : null}

      {contact.whatsappHref ? (
        <div className="contact-channel-card">
          <span className="spec-item__label">WhatsApp</span>
          <a
            href={contact.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary contact-wa-btn"
          >
            Chat on {contact.whatsappRaw} &rarr;
          </a>
        </div>
      ) : null}

      {contact.email ? (
        <div className="contact-channel-card">
          <span className="spec-item__label">Email</span>
          <a href={contact.emailHref} className="contact-channel-card__value">
            {contact.email}
          </a>
        </div>
      ) : null}

      {contact.location ? (
        <div className="contact-channel-card">
          <span className="spec-item__label">Location</span>
          <p className="contact-channel-card__value">{contact.location}</p>
        </div>
      ) : null}

      {showMap ? (
        contact.mapEmbedUrl ? (
          <div
            className={`contact-map-frame${
              mapTall ? ' contact-map-frame--tall' : ''
            }`}
          >
            <iframe
              title="Office location map"
              src={contact.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="contact-map-iframe"
            />
          </div>
        ) : (
          <div
            className={`contact-map-placeholder${
              mapTall ? ' contact-map-frame--tall' : ''
            }`}
          >
            <span>Map preview unavailable</span>
          </div>
        )
      ) : null}
    </div>
  )
}
