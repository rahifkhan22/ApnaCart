import axios from 'axios'

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD
    ? 'https://apna-cart-one.vercel.app/api'
    : 'http://localhost:5000/api'),
  withCredentials: true,
})

export default axiosInstance
