import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { publicApi } from '../services/publicApi'
import { EASE_ARCHITECTURAL } from './motion/motionTokens'

function getTodayIso() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function EnquiryForm({
  propertyId = null,
  propertyTitle = '',
  source = 'contact_page',
  heading = 'Send an Enquiry',
  note,
  submitLabel = 'Send Enquiry',
  idPrefix = 'enquiry',
  showMessage = true,
}) {
  const prefersReducedMotion = useReducedMotion()
  const minDate = getTodayIso()

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    preferredDate: '',
    message: propertyTitle
      ? `I would like to enquire about ${propertyTitle}.`
      : '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState(null)

  const nameId = `${idPrefix}-name`
  const phoneId = `${idPrefix}-phone`
  const emailId = `${idPrefix}-email`
  const dateId = `${idPrefix}-date`
  const messageId = `${idPrefix}-message`

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (formError) setFormError('')
  }

  const validate = () => {
    const next = {}
    if (formData.name.trim().length < 2) {
      next.name = 'Please enter your full name.'
    }
    if (formData.phone.trim().length < 6) {
      next.phone = 'Enter a valid phone number.'
    }
    if (
      formData.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      next.email = 'Enter a valid email address.'
    }
    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const clientErrors = validate()
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors)
      return
    }

    setSubmitting(true)
    setFormError('')
    setErrors({})

    try {
      const res = await publicApi.submitEnquiry({
        propertyId: propertyId || null,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || undefined,
        preferredDate: formData.preferredDate || undefined,
        message: formData.message.trim() || undefined,
        source,
      })

      setConfirmation(res.data)
      setFormData({
        name: '',
        phone: '',
        email: '',
        preferredDate: '',
        message: propertyTitle
          ? `I would like to enquire about ${propertyTitle}.`
          : '',
      })
    } catch (err) {
      setFormError(err.message || 'Could not submit enquiry. Please try again.')
      if (err.fields) setErrors(err.fields)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="viewing-form-wrap">
      <div className="viewing-form__header">
        <h3 className="viewing-form__heading">{heading}</h3>
        <p className="viewing-form__note">
          {note ??
            (propertyTitle
              ? `Enquire directly about ${propertyTitle}.`
              : 'Share your details and our team will get in touch.')}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {confirmation ? (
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
            <p className="viewing-confirmation__eyebrow">Enquiry Received</p>
            <p className="viewing-confirmation__title">
              Thank you, {confirmation.name}.
            </p>
            <p className="viewing-confirmation__body">
              {confirmation.propertyTitle
                ? `Your enquiry regarding ${confirmation.propertyTitle} has been recorded.`
                : 'Your general enquiry has been recorded.'}{' '}
              We will reach out shortly.
            </p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setConfirmation(null)}
            >
              Send Another Enquiry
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
            {formError ? (
              <div className="admin-alert admin-alert--error" role="alert">
                {formError}
              </div>
            ) : null}

            <div className="form-field">
              <label htmlFor={nameId} className="form-field__label">
                Full Name *
              </label>
              <input
                id={nameId}
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Your full name"
                value={formData.name}
                onChange={handleChange}
                disabled={submitting}
                className={`form-field__input${
                  errors.name ? ' form-field__input--error' : ''
                }`}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name ? (
                <p className="form-field__error" role="alert">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="enquiry-form-row">
              <div className="form-field">
                <label htmlFor={phoneId} className="form-field__label">
                  Phone *
                </label>
                <input
                  id={phoneId}
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  placeholder="+91 98..."
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={submitting}
                  className={`form-field__input${
                    errors.phone ? ' form-field__input--error' : ''
                  }`}
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone ? (
                  <p className="form-field__error" role="alert">
                    {errors.phone}
                  </p>
                ) : null}
              </div>

              <div className="form-field">
                <label htmlFor={emailId} className="form-field__label">
                  Email
                </label>
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@domain.com"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={submitting}
                  className={`form-field__input${
                    errors.email ? ' form-field__input--error' : ''
                  }`}
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email ? (
                  <p className="form-field__error" role="alert">
                    {errors.email}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor={dateId} className="form-field__label">
                Preferred Viewing Date
              </label>
              <input
                id={dateId}
                name="preferredDate"
                type="date"
                min={minDate}
                value={formData.preferredDate}
                onChange={handleChange}
                disabled={submitting}
                className="form-field__input tabular-nums"
              />
            </div>

            {showMessage ? (
              <div className="form-field">
                <label htmlFor={messageId} className="form-field__label">
                  Message
                </label>
                <textarea
                  id={messageId}
                  name="message"
                  rows={3}
                  placeholder="Tell us about your requirements or preferred time."
                  value={formData.message}
                  onChange={handleChange}
                  disabled={submitting}
                  className="form-field__input enquiry-textarea"
                />
              </div>
            ) : null}

            <button
              type="submit"
              className="btn-primary viewing-form__submit"
              disabled={submitting}
            >
              {submitting ? 'Sending…' : submitLabel}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
