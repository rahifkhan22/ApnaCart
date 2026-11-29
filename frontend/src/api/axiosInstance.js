import axios from 'axios'

function normalizeApiBaseUrl(url) {
  const trimmed = String(url || '').trim().replace(/\/+$/, '')
  if (!trimmed) return trimmed
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`
}

const defaultApiUrl = import.meta.env.PROD
  ? 'https://apna-cart-one.vercel.app/api'
  : 'http://localhost:5000/api'

const axiosInstance = axios.create({
  baseURL: normalizeApiBaseUrl(import.meta.env.VITE_API_URL || defaultApiUrl),
  withCredentials: true,
})

export default axiosInstance
