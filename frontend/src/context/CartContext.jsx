import { createContext, useState, useEffect, useContext } from 'react'
import { AuthContext } from './AuthContext'
import { getCart, addToCart, updateCartItem, removeCartItem } from '../api/cart.api'

export const CartContext = createContext(null)

const EMPTY_CART = { items: [], totalAmount: 0 }

export function CartProvider({ children }) {
  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null

  const [cart, setCart] = useState(EMPTY_CART)
  const [isLoading, setIsLoading] = useState(false)

  // Load cart when user changes (login/logout)
  useEffect(() => {
    if (user) {
      loadCartOnMount()
    } else {
      // Use a resolved promise to avoid synchronous setState in effect
      Promise.resolve().then(() => {
        setCart(EMPTY_CART)
      })
    }
  }, [user])

  function loadCartOnMount() {
    setIsLoading(true)
    getCart()
      .then((data) => {
        setCart(data.cart || EMPTY_CART)
      })
      .catch(() => {
        setCart(EMPTY_CART)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  async function loadCart() {
    setIsLoading(true)
    try {
      const data = await getCart()
      setCart(data.cart || EMPTY_CART)
    } catch {
      setCart(EMPTY_CART)
    } finally {
      setIsLoading(false)
    }
  }

  async function addItem(productId, size, color, quantity) {
    const data = await addToCart(productId, size, color, quantity)
    setCart(data.cart || EMPTY_CART)
    return data
  }

  async function updateItemQuantity(itemId, quantity) {
    const data = await updateCartItem(itemId, quantity)
    setCart(data.cart || EMPTY_CART)
    return data
  }

  async function removeItem(itemId) {
    const data = await removeCartItem(itemId)
    setCart(data.cart || EMPTY_CART)
    return data
  }

  function clearCartState() {
    setCart(EMPTY_CART)
  }

  // Derive total item count during render — no separate state
  const totalCount = cart && cart.items
    ? cart.items.reduce((sum, item) => sum + item.quantity, 0)
    : 0

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        loadCart,
        addItem,
        updateItemQuantity,
        removeItem,
        clearCartState,
        totalCount,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
