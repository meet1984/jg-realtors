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

export const publicApi = {
  listProperties: (params) =>
    apiRequest(`/properties${toQueryString(params)}`),

  getPropertyTypes: () => apiRequest('/properties/types'),

  getProperty: (id) => apiRequest(`/properties/${id}`),

  submitEnquiry: (payload) =>
    apiRequest('/enquiries', { method: 'POST', body: payload }),
}
