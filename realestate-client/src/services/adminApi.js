import { apiRequest } from './api'

function toQueryString(params = {}) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value))
    }
  }
  const str = search.toString()
  return str ? `?${str}` : ''
}

export const authApi = {
  login: (credentials) =>
    apiRequest('/auth/login', { method: 'POST', body: credentials }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  me: () => apiRequest('/auth/me'),
}

export const adminApi = {
  getDashboard: () => apiRequest('/admin/dashboard'),

  listProperties: (params) =>
    apiRequest(`/admin/properties${toQueryString(params)}`),

  getProperty: (id) => apiRequest(`/admin/properties/${id}`),

  createProperty: (data) =>
    apiRequest('/admin/properties', { method: 'POST', body: data }),

  updateProperty: (id, data) =>
    apiRequest(`/admin/properties/${id}`, { method: 'PUT', body: data }),

  togglePublish: (id, isPublished) =>
    apiRequest(`/admin/properties/${id}/publish`, {
      method: 'PATCH',
      body: { isPublished },
    }),

  deleteProperty: (id) =>
    apiRequest(`/admin/properties/${id}`, { method: 'DELETE' }),

  uploadImages: (propertyId, files) => {
    const formData = new FormData()
    for (const file of files) {
      formData.append('images', file)
    }
    return apiRequest(`/admin/properties/${propertyId}/images`, {
      method: 'POST',
      body: formData,
    })
  },

  setCoverImage: (propertyId, imageId) =>
    apiRequest(`/admin/properties/${propertyId}/images/${imageId}/cover`, {
      method: 'PATCH',
    }),

  deleteImage: (propertyId, imageId) =>
    apiRequest(`/admin/properties/${propertyId}/images/${imageId}`, {
      method: 'DELETE',
    }),

  listEnquiries: (params) =>
    apiRequest(`/admin/enquiries${toQueryString(params)}`),

  updateEnquiryStatus: (id, status) =>
    apiRequest(`/admin/enquiries/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),

  deleteEnquiry: (id) =>
    apiRequest(`/admin/enquiries/${id}`, { method: 'DELETE' }),
}
