import { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import { placeOrder } from '../api/order.api'
import { Alert, Badge, Button, EmptyState, LinkButton, PageHeader, ProductImage, Skeleton } from '../components/ui'

export default function Checkout() {
  const navigate = useNavigate()
  const { cart, isLoading: isCartLoading, clearCartState, totalCount } = useContext(CartContext)

  const [isPlacing, setIsPlacing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handlePlaceOrder() {
    setErrorMessage('')
    setIsPlacing(true)

    try {
      await placeOrder()
      clearCartState()
      navigate('/orders', { replace: true })
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to place order. Please try again.'
      )
    } finally {
      setIsPlacing(false)
    }
  }

  if (isCartLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Skeleton className="mb-8 h-9 w-48" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
          <Skeleton className="h-72 w-full rounded-xl lg:col-span-5" />
        </div>
      </div>
    )
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Your cart is empty"
          description="Add some products to your cart before proceeding to checkout."
          action={<LinkButton to="/" variant="dark">Browse products</LinkButton>}
        />
      </div>
    )
  }

  return (
    <div className="flex-1 bg-canvas py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Link to="/cart" className="inline-flex h-11 items-center gap-2 text-sm font-medium text-ink-500 transition-colors hover:text-ink-950">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0 7-7m-7 7h18" />
          </svg>
          Back to cart
        </Link>

        <PageHeader
          className="mt-4"
          eyebrow="Secure demo order"
          title="Checkout"
          description="Review your items and place your order."
          action={<Badge tone="neutral" className="tabular-nums">{totalCount} {totalCount === 1 ? 'item' : 'items'}</Badge>}
        />

        <Alert
          tone="info"
          title="Demo checkout"
          message="This is a simulated checkout. No real payment is collected."
          className="mt-6"
        />

        {errorMessage && (
          <Alert tone="danger" title="Order could not be placed" message={errorMessage} className="mt-4" />
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <section className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card lg:col-span-7">
            <div className="border-b border-ink-200 px-5 py-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-900">Order items</h2>
            </div>
            <div className="divide-y divide-ink-100">
              {cart.items.map((item) => {
                const product = item.product || {}
                const unitPrice = Number(product.price) || 0
                const subtotal = unitPrice * item.quantity

                return (
                  <div key={item._id} className="flex gap-4 px-5 py-4">
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-md border border-ink-200">
                      <ProductImage src={product.imageUrl} alt={product.name || 'Product'} wrapperClassName="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink-950">{product.name || 'Product'}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-500">
                        {item.size && <span>Size: <span className="font-semibold text-ink-800">{item.size}</span></span>}
                        {item.color && <span>Color: <span className="font-semibold text-ink-800">{item.color}</span></span>}
                        <span>Qty: <span className="font-semibold tabular-nums text-ink-800">{item.quantity}</span></span>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-ink-500 tabular-nums">${unitPrice.toFixed(2)} each</span>
                        <span className="text-sm font-semibold tabular-nums text-ink-950">${subtotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-900">Order summary</h2>
              <div className="mt-5 space-y-3 border-b border-ink-200 pb-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-ink-500">Subtotal ({totalCount} {totalCount === 1 ? 'item' : 'items'})</span>
                  <span className="font-semibold tabular-nums text-ink-900">${Number(cart.totalAmount || 0).toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-ink-500">Shipping</span>
                  <span className="font-semibold text-green-700">Free</span>
                </div>
              </div>
              <div className="flex items-center justify-between py-5">
                <span className="text-sm font-semibold uppercase tracking-wider text-ink-900">Total</span>
                <span className="text-xl font-semibold tabular-nums tracking-tight text-ink-950">${Number(cart.totalAmount || 0).toFixed(2)}</span>
              </div>
              <Button type="button" size="lg" fullWidth loading={isPlacing} onClick={handlePlaceOrder}>
                {isPlacing ? 'Placing order...' : 'Place order'}
              </Button>
              <p className="mt-3 text-center text-xs text-ink-500">No payment will be charged. This is a demo order.</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
