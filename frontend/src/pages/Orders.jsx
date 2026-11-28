import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getMyOrders } from '../api/order.api'
import { Alert, Badge, Button, EmptyState, LinkButton, PageHeader, ProductImage, Skeleton } from '../components/ui'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    fetchOrders()
  }, [])

  function fetchOrders() {
    getMyOrders()
      .then((data) => {
        setOrders(data.orders || [])
        setErrorMessage('')
      })
      .catch((err) => {
        setErrorMessage(err.response?.data?.message || 'Failed to load your orders.')
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  function handleRetry() {
    setIsLoading(true)
    setErrorMessage('')
    fetchOrders()
  }

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Skeleton className="mb-8 h-9 w-48" />
        <div className="space-y-6">
          {[1, 2].map((i) => (
            <div key={i} className="rounded-xl border border-ink-200 bg-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <Skeleton className="h-20 w-full" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="mx-auto w-full max-w-xl flex-1 px-4 py-16">
        <Alert tone="danger" title="Unable to load orders" message={errorMessage} />
        <div className="mt-6">
          <Button variant="dark" onClick={handleRetry}>Retry</Button>
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="No orders yet"
          description="You haven't placed any orders yet. Start shopping and your orders will appear here."
          action={<LinkButton to="/" variant="dark">Explore collection</LinkButton>}
        />
      </div>
    )
  }

  return (
    <div className="flex-1 bg-canvas py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Purchase history"
          title="Your orders"
          description="Track the status and details of your recent orders."
          action={<Badge tone="neutral" className="tabular-nums">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</Badge>}
        />

        <div className="mt-8 space-y-6">
          {orders.map((order) => {
            const orderDate = new Date(order.createdAt)
            const formattedDate = orderDate.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
            const isShipped = order.status === 'Shipped'

            return (
              <article key={order._id} className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
                <div className="flex flex-col gap-3 border-b border-ink-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink-900">Order placed {formattedDate}</p>
                    <p className="mt-0.5 truncate font-mono text-xs text-ink-500">ID: {order._id}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <Badge tone={isShipped ? 'success' : 'warning'}>{order.status}</Badge>
                    <span className="text-base font-semibold tabular-nums text-ink-950">${Number(order.totalAmount || 0).toFixed(2)}</span>
                  </div>
                </div>

                <div className="divide-y divide-ink-100">
                  {order.items.map((item, index) => {
                    const unitPrice = Number(item.price) || 0
                    const subtotal = unitPrice * item.quantity

                    return (
                      <div key={item._id || index} className="flex gap-3 px-5 py-4">
                        <div className="h-16 w-14 shrink-0 overflow-hidden rounded-md border border-ink-200 sm:h-20 sm:w-16">
                          <ProductImage src={item.imageUrl} alt={item.name || 'Product'} wrapperClassName="h-full w-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink-950">{item.name || 'Product'}</p>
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

                <div className="flex items-center justify-between border-t border-ink-200 bg-ink-50 px-5 py-3">
                  <span className="text-xs text-ink-500 tabular-nums">
                    {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                  </span>
                  <span className="text-sm text-ink-600">
                    Total: <span className="font-semibold tabular-nums text-ink-950">${Number(order.totalAmount || 0).toFixed(2)}</span>
                  </span>
                </div>
              </article>
            )
          })}
        </div>

        <Link to="/" className="mt-8 inline-flex h-11 items-center gap-2 text-sm font-medium text-ink-500 transition-colors hover:text-ink-950">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0 7-7m-7 7h18" />
          </svg>
          Continue shopping
        </Link>
      </div>
    </div>
  )
}
