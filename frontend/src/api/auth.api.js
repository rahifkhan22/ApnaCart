import axiosInstance from './axiosInstance'

export async function getMe() {
  const response = await axiosInstance.get('/users/me')
  return response.data
}

export async function registerUser(userData) {
  const response = await axiosInstance.post('/users/register', userData)
  return response.data
}

export async function loginUser(credentials) {
  const response = await axiosInstance.post('/users/login', credentials)
  return response.data
}

export async function logoutUser() {
  const response = await axiosInstance.post('/users/logout')
  return response.data
}
