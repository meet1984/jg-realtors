import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { EASE_ARCHITECTURAL } from './motion/motionTokens'

function getTodayIso() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const INITIAL_FORM = {
  fullName: '',
  contact: '',
  preferredDate: '',
}

export function PrivateViewingForm({
  propertyName,
  propertyLocation,
  heading = 'Schedule a Private Viewing',
  note,
  submitLabel = 'Request Private Viewing',
  idPrefix = 'viewing',
}) {
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [submittedRequest, setSubmittedRequest] = useState(null)
  const prefersReducedMotion = useReducedMotion()

  const minDate = getTodayIso()
  const nameId = `${idPrefix}-name`
  const contactId = `${idPrefix}-contact`
  const dateId = `${idPrefix}-date`

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validate = () => {
    const nextErrors = {}
    const trimmedName = formData.fullName.trim()
    const trimmedContact = formData.contact.trim()

    if (!trimmedName) {
      nextErrors.fullName = 'Please enter your full name.'
    }

    if (!trimmedContact) {
      nextErrors.contact = 'Please provide an email address or phone number.'
    } else if (trimmedContact.length < 6) {
      nextErrors.contact = 'Enter a valid email address or phone number.'
    }

    if (!formData.preferredDate) {
      nextErrors.preferredDate = 'Please select a preferred viewing date.'
    }

    return nextErrors
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmittedRequest({
      propertyName: propertyName || 'Residence Collection',
      propertyLocation: propertyLocation || '',
      fullName: formData.fullName.trim(),
      contact: formData.contact.trim(),
      preferredDate: formData.preferredDate,
    })
    setFormData(INITIAL_FORM)
    setErrors({})
  }

  const handleReset = () => {
    setSubmittedRequest(null)
    setErrors({})
  }

  const formattedDate = submittedRequest?.preferredDate
    ? new Date(`${submittedRequest.preferredDate}T00:00:00`).toLocaleDateString(
        'en-IN',
        { day: 'numeric', month: 'long', year: 'numeric' },
      )
    : ''

  return (
    <div className="viewing-form-wrap">
      <div className="viewing-form__header">
        <h3 className="viewing-form__heading">{heading}</h3>
        <p className="viewing-form__note">
          {note ??
            `Request an appointment for ${
              propertyName || 'the residence collection'
            }.`}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {submittedRequest ? (
          <motion.div
            key="confirmation"
            className="viewing-confirmation"
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: EASE_ARCHITECTURAL }}
          >
            <p className="viewing-confirmation__eyebrow">Request Recorded</p>
            <p className="viewing-confirmation__title">
              Thank you, {submittedRequest.fullName}.
            </p>
            <p className="viewing-confirmation__body">
              Your private viewing request for{' '}
              <strong>{submittedRequest.propertyName}</strong>
              {submittedRequest.propertyLocation
                ? ` (${submittedRequest.propertyLocation})`
                : ''}{' '}
              on <strong>{formattedDate}</strong> has been saved for{' '}
              <strong>{submittedRequest.contact}</strong>.
            </p>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleReset}
            >
              Submit Another Inquiry
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            className="viewing-form"
            onSubmit={handleSubmit}
            noValidate
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE_ARCHITECTURAL }}
          >
            <div className="form-field">
              <label htmlFor={nameId} className="form-field__label">
                Full Name
              </label>
              <input
                id={nameId}
                name="fullName"
                type="text"
                autoComplete="name"
                required
                placeholder="Your full name"
                value={formData.fullName}
                onChange={handleChange}
                className={`form-field__input${
                  errors.fullName ? ' form-field__input--error' : ''
                }`}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? `${nameId}-error` : undefined}
              />
              {errors.fullName ? (
                <p
                  id={`${nameId}-error`}
                  className="form-field__error"
                  role="alert"
                >
                  {errors.fullName}
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor={contactId} className="form-field__label">
                Email or Phone
              </label>
              <input
                id={contactId}
                name="contact"
                type="text"
                autoComplete="email"
                required
                placeholder="name@domain.com or +91"
                value={formData.contact}
                onChange={handleChange}
                className={`form-field__input${
                  errors.contact ? ' form-field__input--error' : ''
                }`}
                aria-invalid={Boolean(errors.contact)}
                aria-describedby={
                  errors.contact ? `${contactId}-error` : undefined
                }
              />
              {errors.contact ? (
                <p
                  id={`${contactId}-error`}
                  className="form-field__error"
                  role="alert"
                >
                  {errors.contact}
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor={dateId} className="form-field__label">
                Preferred Date
              </label>
              <input
                id={dateId}
                name="preferredDate"
                type="date"
                min={minDate}
                required
                value={formData.preferredDate}
                onChange={handleChange}
                className={`form-field__input tabular-nums${
                  errors.preferredDate ? ' form-field__input--error' : ''
                }`}
                aria-invalid={Boolean(errors.preferredDate)}
                aria-describedby={
                  errors.preferredDate ? `${dateId}-error` : undefined
                }
              />
              {errors.preferredDate ? (
                <p
                  id={`${dateId}-error`}
                  className="form-field__error"
                  role="alert"
                >
                  {errors.preferredDate}
                </p>
              ) : null}
            </div>

            <button type="submit" className="btn-primary viewing-form__submit">
              {submitLabel}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
