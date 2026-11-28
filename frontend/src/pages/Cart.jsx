import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import { Alert, Badge, EmptyState, LinkButton, PageHeader, ProductImage, QuantityStepper, Skeleton } from '../components/ui'

export default function Cart() {
  const {
    cart,
    isLoading,
    updateItemQuantity,
    removeItem,
    totalCount,
  } = useContext(CartContext)

  const [updatingItemId, setUpdatingItemId] = useState(null)
  const [removingItemId, setRemovingItemId] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleUpdateQuantity(itemId, newQuantity) {
    setErrorMessage('')
    setUpdatingItemId(itemId)
    try {
      await updateItemQuantity(itemId, newQuantity)
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to update quantity. Please try again.'
      )
    } finally {
      setUpdatingItemId(null)
    }
  }

  async function handleRemoveItem(itemId) {
    setErrorMessage('')
    setRemovingItemId(itemId)
    try {
      await removeItem(itemId)
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to remove item. Please try again.'
      )
    } finally {
      setRemovingItemId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Skeleton className="mb-8 h-9 w-48" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 rounded-xl border border-ink-200 bg-white p-4">
                <Skeleton className="h-28 w-24 shrink-0" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-11 w-32" />
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Your cart is empty"
          description="Looks like you haven't added anything yet. Explore the collection and find something you love."
          action={<LinkButton to="/" variant="dark">Explore collection</LinkButton>}
        />
      </div>
    )
  }

  return (
    <div className="flex-1 bg-canvas py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Review your selection"
          title="Your cart"
          description="Adjust quantities or remove items before placing your order."
          action={<Badge tone="neutral" className="tabular-nums">{totalCount} {totalCount === 1 ? 'item' : 'items'}</Badge>}
        />

        {errorMessage && (
          <Alert tone="danger" title="Cart update failed" message={errorMessage} className="mt-6" onClose={() => setErrorMessage('')} />
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cart.items.map((item) => {
              const product = item.product || {}
              const unitPrice = Number(product.price) || 0
              const subtotal = unitPrice * item.quantity
              const isUpdating = updatingItemId === item._id
              const isRemoving = removingItemId === item._id
              const productPath = product._id ? `/products/${product._id}` : '/'

              return (
                <article key={item._id} className={`rounded-xl border border-ink-200 bg-white p-4 shadow-card transition-opacity sm:p-5 ${isRemoving ? 'opacity-50' : ''}`}>
                  <div className="flex gap-4">
                    <Link to={productPath} className="h-24 w-20 shrink-0 overflow-hidden rounded-md border border-ink-200 sm:h-28 sm:w-24">
                      <ProductImage src={product.imageUrl} alt={product.name || 'Product'} wrapperClassName="h-full w-full" />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <Link to={productPath} className="line-clamp-2 text-sm font-semibold text-ink-950 transition-colors hover:text-brand-700 sm:text-base">
                            {product.name || 'Product'}
                          </Link>
                          {product.artist && <p className="mt-0.5 text-xs text-ink-500">by {product.artist}</p>}
                        </div>
                        <span className="whitespace-nowrap text-base font-semibold tabular-nums text-ink-950">${subtotal.toFixed(2)}</span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {item.size && <Badge tone="neutral">Size: {item.size}</Badge>}
                        {item.color && <Badge tone="neutral">Color: {item.color}</Badge>}
                        <span className="text-xs text-ink-500 tabular-nums">${unitPrice.toFixed(2)} each</span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <QuantityStepper
                          value={item.quantity}
                          onChange={(next) => handleUpdateQuantity(item._id, next)}
                          min={1}
                          max={product.stock || Infinity}
                          disabled={isUpdating || isRemoving}
                          label={`Quantity for ${product.name || 'item'}`}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item._id)}
                          disabled={isRemoving || isUpdating}
                          className="inline-flex h-11 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`Remove ${product.name || 'item'} from cart`}
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0 1 16.138 21H7.862a2 2 0 0 1-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v3M4 7h16" />
                          </svg>
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}

            <Link to="/" className="inline-flex h-11 items-center gap-2 text-sm font-medium text-ink-500 transition-colors hover:text-ink-950">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0 7-7m-7 7h18" />
              </svg>
              Continue shopping
            </Link>
          </div>

          <aside className="lg:col-span-4">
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
              <LinkButton to="/checkout" size="lg" fullWidth>Proceed to checkout</LinkButton>
              <p className="mt-3 text-center text-xs text-ink-500">Shipping and taxes calculated at checkout.</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
