import axiosInstance from './axiosInstance'

export async function addToCart(productIdOrData, size, color, quantity = 1) {
  const payload =
    typeof productIdOrData === 'object' && productIdOrData !== null
      ? productIdOrData
      : { productId: productIdOrData, size, color, quantity: Number(quantity) }

  const response = await axiosInstance.post('/cart/add', payload)
  return response.data
}

export async function getCart() {
  const response = await axiosInstance.get('/cart')
  return response.data
}

export async function updateCartItem(itemId, quantity) {
  const response = await axiosInstance.patch('/cart/items/' + itemId, {
    quantity: Number(quantity),
  })
  return response.data
}

export async function removeCartItem(itemId) {
  const response = await axiosInstance.delete('/cart/items/' + itemId)
  return response.data
}

export async function clearCart() {
  const response = await axiosInstance.delete('/cart/clear')
  return response.data
}
