import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { ErrorState, LoadingState } from '../../components/FeedbackStates'
import { adminApi } from '../../services/adminApi'
import { resolveImageUrl } from '../../utils/formatters'

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])

const EMPTY_FORM = {
  title: '',
  description: '',
  priceInr: '',
  propertyType: 'villa',
  purpose: 'sale',
  city: '',
  locality: '',
  areaSqft: '',
  bedrooms: '0',
  bathrooms: '0',
  amenitiesText: '',
  isFeatured: false,
  isPublished: false,
  status: 'available',
}

export function AdminPropertyForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState(EMPTY_FORM)
  const [images, setImages] = useState([])
  const [queuedFiles, setQueuedFiles] = useState([])
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(location.state?.uploadError || '')
  const [formSuccess, setFormSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [imageToDelete, setImageToDelete] = useState(null)
  const [deletingImage, setDeletingImage] = useState(false)

  const loadProperty = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setLoadError('')
    try {
      const res = await adminApi.getProperty(id)
      const p = res.data
      setForm({
        title: p.title || '',
        description: p.description || '',
        priceInr: String(p.priceInr || ''),
        propertyType: p.propertyType || 'villa',
        purpose: p.purpose || 'sale',
        city: p.city || '',
        locality: p.locality || '',
        areaSqft: String(p.areaSqft || ''),
        bedrooms: String(p.bedrooms ?? 0),
        bathrooms: String(p.bathrooms ?? 0),
        amenitiesText: Array.isArray(p.amenities)
          ? p.amenities.join(', ')
          : '',
        isFeatured: Boolean(p.isFeatured),
        isPublished: Boolean(p.isPublished),
        status: p.status || 'available',
      })
      setImages(p.images || [])
    } catch (err) {
      setLoadError(err.message || 'Could not load property.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    if (!id) return undefined
    let active = true
    adminApi
      .getProperty(id)
      .then((res) => {
        if (!active) return
        const p = res.data
        setForm({
          title: p.title || '',
          description: p.description || '',
          priceInr: String(p.priceInr || ''),
          propertyType: p.propertyType || 'villa',
          purpose: p.purpose || 'sale',
          city: p.city || '',
          locality: p.locality || '',
          areaSqft: String(p.areaSqft || ''),
          bedrooms: String(p.bedrooms ?? 0),
          bathrooms: String(p.bathrooms ?? 0),
          amenitiesText: Array.isArray(p.amenities)
            ? p.amenities.join(', ')
            : '',
          isFeatured: Boolean(p.isFeatured),
          isPublished: Boolean(p.isPublished),
          status: p.status || 'available',
        })
        setImages(p.images || [])
        setLoadError('')
      })
      .catch((err) => {
        if (active) setLoadError(err.message || 'Could not load property.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    return () => {
      for (const item of queuedFiles) {
        URL.revokeObjectURL(item.previewUrl)
      }
    }
  }, [queuedFiles])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (formSuccess) setFormSuccess('')
  }

  const handleFilePick = async (event) => {
    const picked = Array.from(event.target.files || [])
    event.target.value = ''
    if (picked.length === 0) return

    setFormError('')
    const valid = []
    for (const file of picked) {
      if (!ALLOWED_MIME.has(file.type)) {
        setFormError(
          `"${file.name}" rejected: only JPG, PNG, and WebP images are allowed.`,
        )
        return
      }
      if (file.size > MAX_BYTES) {
        setFormError(`"${file.name}" exceeds the 5 MB file size limit.`)
        return
      }
      valid.push(file)
    }

    if (isEdit) {
      setUploading(true)
      try {
        await adminApi.uploadImages(id, valid)
        await loadProperty()
        setFormSuccess('Photos uploaded.')
      } catch (err) {
        setFormError(err.message || 'Image upload failed.')
      } finally {
        setUploading(false)
      }
    } else {
      const additions = valid.map((file) => ({
        file,
        id: `${file.name}-${file.size}-${Math.random()}`,
        previewUrl: URL.createObjectURL(file),
      }))
      setQueuedFiles((prev) => [...prev, ...additions].slice(0, 12))
    }
  }

  const handleRemoveQueued = (itemId) => {
    setQueuedFiles((prev) => {
      const found = prev.find((item) => item.id === itemId)
      if (found) URL.revokeObjectURL(found.previewUrl)
      return prev.filter((item) => item.id !== itemId)
    })
  }

  const handleSetCover = async (imageId) => {
    setFormError('')
    try {
      await adminApi.setCoverImage(id, imageId)
      setImages((prev) =>
        prev.map((img) => ({ ...img, isCover: img.id === imageId })),
      )
      setFormSuccess('Cover photo updated.')
    } catch (err) {
      setFormError(err.message || 'Could not update cover photo.')
    }
  }

  const handleConfirmDeleteImage = async () => {
    if (!imageToDelete) return
    setDeletingImage(true)
    setFormError('')
    try {
      await adminApi.deleteImage(id, imageToDelete.id)
      setImageToDelete(null)
      await loadProperty()
    } catch (err) {
      setFormError(err.message || 'Could not delete image.')
    } finally {
      setDeletingImage(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setFormSuccess('')
    setFieldErrors({})

    const amenities = form.amenitiesText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      priceInr: Number(form.priceInr),
      propertyType: form.propertyType,
      purpose: form.purpose,
      city: form.city.trim(),
      locality: form.locality.trim(),
      areaSqft: Number(form.areaSqft),
      bedrooms: Number(form.bedrooms || 0),
      bathrooms: Number(form.bathrooms || 0),
      amenities,
      isFeatured: Boolean(form.isFeatured),
      isPublished: Boolean(form.isPublished),
      status: form.status,
    }

    try {
      if (isEdit) {
        await adminApi.updateProperty(id, payload)
        setFormSuccess('Property saved.')
      } else {
        const created = await adminApi.createProperty(payload)
        const newId = created.data.id
        let uploadError = ''
        if (queuedFiles.length > 0) {
          try {
            await adminApi.uploadImages(
              newId,
              queuedFiles.map((item) => item.file),
            )
          } catch (uploadErr) {
            uploadError =
              uploadErr.message ||
              'Property was created, but some photos could not be uploaded. Please retry below.'
          }
        }
        navigate(`/admin/properties/${newId}/edit`, {
          replace: true,
          state: uploadError ? { uploadError } : undefined,
        })
      }
    } catch (err) {
      setFormError(err.message || 'Could not save property.')
      if (err.fields) setFieldErrors(err.fields)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="admin-page">
        <LoadingState message="Loading property…" />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="admin-page">
        <ErrorState message={loadError} onRetry={loadProperty} />
      </div>
    )
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <p className="section-label">
            <Link to="/admin/properties" className="admin-text-link">
              &larr; Properties
            </Link>
          </p>
          <h1 className="admin-page__title">
            {isEdit ? 'Edit Property' : 'Add Property'}
          </h1>
        </div>
      </div>

      {formError ? (
        <div className="admin-alert admin-alert--error" role="alert">
          {formError}
        </div>
      ) : null}

      {formSuccess ? (
        <div className="admin-alert admin-alert--success" role="status">
          {formSuccess}
        </div>
      ) : null}

      <form className="admin-form" onSubmit={handleSubmit} noValidate>
        <section className="admin-panel admin-form-section">
          <h2 className="admin-panel__title">Basic Information</h2>

          <div className="form-field">
            <label htmlFor="prop-title" className="form-field__label">
              Title
            </label>
            <input
              id="prop-title"
              name="title"
              type="text"
              required
              className={`form-field__input${
                fieldErrors.title ? ' form-field__input--error' : ''
              }`}
              value={form.title}
              onChange={handleChange}
              placeholder="The Limestone Courtyard Villa"
            />
            {fieldErrors.title ? (
              <p className="form-field__error" role="alert">
                {fieldErrors.title}
              </p>
            ) : null}
          </div>

          <div className="form-field">
            <label htmlFor="prop-description" className="form-field__label">
              Description
            </label>
            <textarea
              id="prop-description"
              name="description"
              rows={5}
              required
              className={`form-field__input admin-textarea${
                fieldErrors.description ? ' form-field__input--error' : ''
              }`}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the architecture, materials, views, and layout."
            />
            {fieldErrors.description ? (
              <p className="form-field__error" role="alert">
                {fieldErrors.description}
              </p>
            ) : null}
          </div>

          <div className="admin-form-row">
            <div className="form-field">
              <label htmlFor="prop-price" className="form-field__label">
                Price (INR)
              </label>
              <input
                id="prop-price"
                name="priceInr"
                type="number"
                min="1"
                step="1"
                required
                className={`form-field__input tabular-nums${
                  fieldErrors.priceInr ? ' form-field__input--error' : ''
                }`}
                value={form.priceInr}
                onChange={handleChange}
                placeholder="185000000"
              />
              {fieldErrors.priceInr ? (
                <p className="form-field__error" role="alert">
                  {fieldErrors.priceInr}
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="prop-type" className="form-field__label">
                Property Type
              </label>
              <select
                id="prop-type"
                name="propertyType"
                className="form-field__input"
                value={form.propertyType}
                onChange={handleChange}
              >
                <option value="villa">Villa</option>
                <option value="penthouse">Penthouse</option>
                <option value="apartment">Apartment</option>
                <option value="farmhouse">Farmhouse</option>
                <option value="plot">Plot</option>
                <option value="commercial">Commercial</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="prop-purpose" className="form-field__label">
                Purpose
              </label>
              <select
                id="prop-purpose"
                name="purpose"
                className="form-field__input"
                value={form.purpose}
                onChange={handleChange}
              >
                <option value="sale">Sale</option>
                <option value="rent">Rent</option>
              </select>
            </div>
          </div>
        </section>

        <section className="admin-panel admin-form-section">
          <h2 className="admin-panel__title">Location &amp; Specifications</h2>

          <div className="admin-form-row">
            <div className="form-field">
              <label htmlFor="prop-city" className="form-field__label">
                City
              </label>
              <input
                id="prop-city"
                name="city"
                type="text"
                required
                className={`form-field__input${
                  fieldErrors.city ? ' form-field__input--error' : ''
                }`}
                value={form.city}
                onChange={handleChange}
                placeholder="New Delhi"
              />
              {fieldErrors.city ? (
                <p className="form-field__error" role="alert">
                  {fieldErrors.city}
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="prop-locality" className="form-field__label">
                Locality
              </label>
              <input
                id="prop-locality"
                name="locality"
                type="text"
                required
                className={`form-field__input${
                  fieldErrors.locality ? ' form-field__input--error' : ''
                }`}
                value={form.locality}
                onChange={handleChange}
                placeholder="Chattarpur Farms"
              />
              {fieldErrors.locality ? (
                <p className="form-field__error" role="alert">
                  {fieldErrors.locality}
                </p>
              ) : null}
            </div>
          </div>

          <div className="admin-form-row">
            <div className="form-field">
              <label htmlFor="prop-area" className="form-field__label">
                Area (sq ft)
              </label>
              <input
                id="prop-area"
                name="areaSqft"
                type="number"
                min="1"
                step="1"
                required
                className={`form-field__input tabular-nums${
                  fieldErrors.areaSqft ? ' form-field__input--error' : ''
                }`}
                value={form.areaSqft}
                onChange={handleChange}
                placeholder="8400"
              />
              {fieldErrors.areaSqft ? (
                <p className="form-field__error" role="alert">
                  {fieldErrors.areaSqft}
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="prop-beds" className="form-field__label">
                Bedrooms
              </label>
              <input
                id="prop-beds"
                name="bedrooms"
                type="number"
                min="0"
                max="50"
                className="form-field__input tabular-nums"
                value={form.bedrooms}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prop-baths" className="form-field__label">
                Bathrooms
              </label>
              <input
                id="prop-baths"
                name="bathrooms"
                type="number"
                min="0"
                max="50"
                className="form-field__input tabular-nums"
                value={form.bathrooms}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="prop-amenities" className="form-field__label">
              Amenities (comma-separated)
            </label>
            <input
              id="prop-amenities"
              name="amenitiesText"
              type="text"
              className="form-field__input"
              value={form.amenitiesText}
              onChange={handleChange}
              placeholder="Private Lap Pool, Sky Terrace, Teak Pavilion"
            />
          </div>
        </section>

        <section className="admin-panel admin-form-section">
          <h2 className="admin-panel__title">Status &amp; Visibility</h2>

          <div className="admin-form-row">
            <div className="form-field">
              <label htmlFor="prop-status" className="form-field__label">
                Market Status
              </label>
              <select
                id="prop-status"
                name="status"
                className="form-field__input"
                value={form.status}
                onChange={handleChange}
              >
                <option value="available">Available</option>
                <option value="sold">Sold</option>
                <option value="rented">Rented</option>
              </select>
            </div>

            <div className="admin-checks">
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={form.isFeatured}
                  onChange={handleChange}
                />
                <span>Featured on Home page</span>
              </label>

              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={form.isPublished}
                  onChange={handleChange}
                />
                <span>Published (visible to visitors)</span>
              </label>
            </div>
          </div>
        </section>

        <section className="admin-panel admin-form-section">
          <div className="admin-panel__header">
            <div>
              <h2 className="admin-panel__title">Photography</h2>
              <p className="viewing-form__note">
                JPG, PNG, or WebP only. Maximum 5 MB per photo. First photo is
                used as cover unless changed.
              </p>
            </div>

            <label className="btn-secondary admin-upload-btn">
              {uploading ? 'Uploading…' : '+ Upload Photos'}
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                multiple
                hidden
                disabled={uploading}
                onChange={handleFilePick}
              />
            </label>
          </div>

          {isEdit ? (
            images.length === 0 ? (
              <p className="viewing-form__note">No photos uploaded yet.</p>
            ) : (
              <div className="admin-gallery-grid">
                {images.map((image) => (
                  <div key={image.id} className="admin-gallery-card">
                    <div className="admin-gallery-card__frame">
                      <img
                        src={resolveImageUrl(image.filePath)}
                        alt={image.originalName}
                        className="admin-gallery-card__img"
                      />
                      {image.isCover ? (
                        <span className="admin-cover-badge">Cover</span>
                      ) : null}
                    </div>
                    <div className="admin-gallery-card__actions">
                      {!image.isCover ? (
                        <button
                          type="button"
                          className="admin-action-btn"
                          onClick={() => handleSetCover(image.id)}
                        >
                          Set Cover
                        </button>
                      ) : (
                        <span className="admin-cell-sub">Active cover</span>
                      )}
                      <button
                        type="button"
                        className="admin-action-btn admin-action-btn--danger"
                        onClick={() => setImageToDelete(image)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : queuedFiles.length === 0 ? (
            <p className="viewing-form__note">
              Selected photos will upload right after the property is created.
            </p>
          ) : (
            <div className="admin-gallery-grid">
              {queuedFiles.map((item, idx) => (
                <div key={item.id} className="admin-gallery-card">
                  <div className="admin-gallery-card__frame">
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="admin-gallery-card__img"
                    />
                    {idx === 0 ? (
                      <span className="admin-cover-badge">Cover</span>
                    ) : null}
                  </div>
                  <div className="admin-gallery-card__actions">
                    <span className="admin-cell-sub">{item.file.name}</span>
                    <button
                      type="button"
                      className="admin-action-btn admin-action-btn--danger"
                      onClick={() => handleRemoveQueued(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="admin-form-actions">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving
              ? 'Saving…'
              : isEdit
                ? 'Save Changes'
                : 'Create Property'}
          </button>
          <Link to="/admin/properties" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>

      <ConfirmDialog
        open={Boolean(imageToDelete)}
        title="Delete Photo?"
        message="This photo will be removed permanently from the property and server storage."
        confirmLabel="Delete Photo"
        busy={deletingImage}
        onCancel={() => setImageToDelete(null)}
        onConfirm={handleConfirmDeleteImage}
      />
    </div>
  )
}
