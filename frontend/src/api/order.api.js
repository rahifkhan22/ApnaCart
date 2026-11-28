import axiosInstance from './axiosInstance'

export async function placeOrder() {
  const response = await axiosInstance.post('/orders')
  return response.data
}

export async function getMyOrders() {
  const response = await axiosInstance.get('/orders')
  return response.data
}

export async function getAllOrders() {
  const response = await axiosInstance.get('/admin/orders')
  return response.data
}

export async function updateOrderStatus(orderId, status = 'Shipped') {
  const response = await axiosInstance.patch(`/admin/orders/${orderId}/status`, { status })
  return response.data
}

