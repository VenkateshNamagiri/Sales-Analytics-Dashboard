import axios from 'axios'

const client = axios.create({
  baseURL: 'http://localhost:5000/api',
})

// Strips out empty filter values so we don't send ?from=&to=&category=all
function cleanParams(filters = {}) {
  const params = {}
  if (filters.from) params.from = filters.from
  if (filters.to) params.to = filters.to
  if (filters.category && filters.category !== 'All') params.category = filters.category
  return params
}

export const getCategories = () =>
  client.get('/categories').then((res) => res.data)

export const getKpis = (filters) =>
  client.get('/kpis', { params: cleanParams(filters) }).then((res) => res.data)

export const getMonthlySales = (filters) =>
  client.get('/sales/monthly', { params: cleanParams(filters) }).then((res) => res.data)

export const getSalesByCategory = (filters) =>
  client.get('/sales/by-category', { params: cleanParams(filters) }).then((res) => res.data)

export const getSalesByRegion = (filters) =>
  client.get('/sales/by-region', { params: cleanParams(filters) }).then((res) => res.data)

export const getTopProducts = (filters) =>
  client.get('/sales/top-products', { params: cleanParams(filters) }).then((res) => res.data)

// CSV export triggers a real file download rather than returning JSON,
// so it builds the URL directly instead of going through axios.
export const getExportUrl = (filters) => {
  const params = new URLSearchParams(cleanParams(filters))
  const query = params.toString()
  return `http://localhost:5000/api/sales/export${query ? `?${query}` : ''}`
}

export default client
