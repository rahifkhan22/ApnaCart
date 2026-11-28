import axiosInstance from './axiosInstance'

export async function getProducts(params = {}) {
  const response = await axiosInstance.get('/products', { params })
  return response.data
}

export async function getProductById(id) {
  const response = await axiosInstance.get(`/products/${id}`)
  return response.data
}

export async function createProduct(productData) {
  const response = await axiosInstance.post('/products', productData)
  return response.data
}

export async function updateProduct(id, productData) {
  const response = await axiosInstance.patch(`/products/${id}`, productData)
  return response.data
}

export async function deleteProduct(id) {
  const response = await axiosInstance.delete(`/products/${id}`)
  return response.data
}

