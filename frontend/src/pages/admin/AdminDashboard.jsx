import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getAllOrders, updateOrderStatus } from '../../api/order.api'

export default function AdminDashboard() {
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // State to track which order is currently undergoing status update
  const [updatingOrderId, setUpdatingOrderId] = useState(null)

  // Filters
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'Processing' | 'Shipped'
  const [searchQuery, setSearchQuery] = useState('')

  // Expandable details (tracks expanded order IDs)
  const [expandedOrderIds, setExpandedOrderIds] = useState(new Set())

  useEffect(() => {
    fetchOrders()
  }, [])

  function fetchOrders() {
    getAllOrders()
      .then((data) => {
        setOrders(data.orders || [])
        setErrorMessage('')
      })
      .catch((err) => {
        setErrorMessage(
          err.response?.data?.message || 'Failed to load orders. Please try again.'
        )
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

  function toggleOrderExpanded(orderId) {
    setExpandedOrderIds((prev) => {
      const next = new Set(prev)
      if (next.has(orderId)) {
        next.delete(orderId)
      } else {
        next.add(orderId)
      }
      return next
    })
  }

  async function handleMarkAsShipped(orderId) {
    setErrorMessage('')
    setSuccessMessage('')
    setUpdatingOrderId(orderId)

    try {
      const updatedOrder = await updateOrderStatus(orderId, 'Shipped')
      // Update state locally
      setOrders((prevOrders) =>
        prevOrders.map((order) => {
          if (order._id === orderId) {
            return {
              ...order,
              status: updatedOrder.status || 'Shipped',
            }
          }
          return order
        })
      )
      setSuccessMessage(`Order #${orderId.slice(-6)} marked as Shipped successfully.`)
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to update order status. Please try again.'
      )
    } finally {
      setUpdatingOrderId(null)
    }
  }

  // Calculated metrics
  const totalOrdersCount = orders.length
  const processingCount = orders.filter((o) => o.status === 'Processing').length
  const shippedCount = orders.filter((o) => o.status === 'Shipped').length
  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0)

  // Filtered orders list
  const filteredOrders = orders.filter((order) => {
    // Status filter
    if (statusFilter !== 'all' && order.status !== statusFilter) {
      return false
    }

    // Search query filter (Order ID, Customer username, Customer email)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const matchesId = order._id.toLowerCase().includes(q)
      const matchesUsername = (order.user?.username || '').toLowerCase().includes(q)
      const matchesEmail = (order.user?.email || '').toLowerCase().includes(q)
      if (!matchesId && !matchesUsername && !matchesEmail) {
        return false
      }
    }

    return true
  })

  return (
    <div className="flex-1 bg-canvas py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation & Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-500 mb-1">
              <Link to="/" className="hover:text-ink-950 transition-colors min-h-11 flex items-center">
                Home
              </Link>
              <span>/</span>
              <span className="text-brand-700">Admin Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-950 uppercase tracking-tight">
              Order Fulfillment Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-ink-600 mt-1">
              Review customer orders, inspect line items, and manage shipping fulfillment.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/products"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-ink-300 bg-white hover:bg-ink-50 text-ink-800 font-bold text-xs uppercase tracking-wider transition-colors min-h-11"
            >
              <svg className="w-4 h-4 text-ink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <span>Manage Products</span>
            </Link>
          </div>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div
            role="status"
            className="mb-6 p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm flex items-center justify-between gap-3 shadow-card"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 flex-shrink-0 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="font-semibold">{successMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setSuccessMessage('')}
              className="text-green-600 hover:text-green-800 p-1 min-h-11 min-w-11 flex items-center justify-center"
              aria-label="Dismiss success message"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between gap-3 shadow-card"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 flex-shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage('')}
              className="text-red-500 hover:text-red-700 p-1 min-h-11 min-w-11 flex items-center justify-center"
              aria-label="Dismiss error message"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Metric Summary Cards */}
        <div className="mb-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-ink-200 shadow-card">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-500 block">
              Total Orders
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-ink-950 mt-1 block">
              {totalOrdersCount}
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-ink-200 shadow-card">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 block">
              Processing Orders
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1 block">
              {processingCount}
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-ink-200 shadow-card">
            <span className="text-[11px] font-bold uppercase tracking-wider text-green-600 block">
              Shipped Orders
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-green-700 mt-1 block">
              {shippedCount}
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-ink-200 shadow-card">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-500 block">
              Total Revenue
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-ink-950 mt-1 block">
              ${totalRevenue.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mb-6 bg-white p-4 rounded-xl border border-ink-200 shadow-card flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Status Tab Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors min-h-11 flex items-center cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-ink-950 text-white'
                  : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
              }`}
            >
              All ({totalOrdersCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('Processing')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors min-h-11 flex items-center cursor-pointer ${
                statusFilter === 'Processing'
                  ? 'bg-amber-500 text-white'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              Processing ({processingCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('Shipped')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors min-h-11 flex items-center cursor-pointer ${
                statusFilter === 'Shipped'
                  ? 'bg-green-600 text-white'
                  : 'bg-green-50 text-green-800 hover:bg-green-100'
              }`}
            >
              Shipped ({shippedCount})
            </button>
          </div>

          {/* Search by ID or Customer */}
          <div className="relative min-w-[240px] sm:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID or customer..."
              className="w-full pl-9 pr-11 py-2 text-xs sm:text-sm rounded-lg border border-ink-300 focus:outline-none focus:ring-2 focus:ring-brand-100 min-h-11"
            />
            <svg
              className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-0 top-0 h-full w-11 min-w-11 min-h-11 flex items-center justify-center text-ink-400 hover:text-ink-950 text-lg transition-colors cursor-pointer"
                aria-label="Clear search"
              >
                &times;
              </button>
            )}
          </div>
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white p-5 rounded-xl border border-ink-200 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="h-4 w-48 bg-ink-200 rounded" />
                  <div className="h-6 w-24 bg-ink-200 rounded-full" />
                </div>
                <div className="h-4 w-32 bg-ink-200 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Error State with Retry */}
        {!isLoading && errorMessage && orders.length === 0 && (
          <div className="bg-white rounded-xl border border-red-200 p-8 text-center flex flex-col items-center justify-center">
            <svg className="w-12 h-12 text-red-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h3 className="text-base font-bold text-red-800">Failed to Load Orders</h3>
            <p className="text-xs text-red-600 mt-1 max-w-md">{errorMessage}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 px-5 py-2.5 bg-ink-950 hover:bg-ink-900 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors min-h-11"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredOrders.length === 0 && !errorMessage && (
          <div className="bg-white rounded-xl border border-ink-200 p-12 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-ink-100 flex items-center justify-center text-ink-400 mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-ink-950 uppercase tracking-tight">
              No Orders Found
            </h3>
            <p className="text-xs sm:text-sm text-ink-500 max-w-sm mt-1">
              {searchQuery || statusFilter !== 'all'
                ? 'No customer orders match your current filters. Try resetting search or filter tabs.'
                : 'No customer orders have been placed yet.'}
            </p>
            {(searchQuery || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all')
                  setSearchQuery('')
                }}
                className="mt-4 px-4 py-2 rounded-lg border border-ink-300 text-xs font-bold uppercase tracking-wider text-ink-700 hover:bg-ink-50 min-h-11"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}

        {/* Order Cards List (Responsive for both Desktop & Mobile) */}
        {!isLoading && filteredOrders.length > 0 && (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const isExpanded = expandedOrderIds.has(order._id)
              const isUpdating = updatingOrderId === order._id
              const isShipped = order.status === 'Shipped'

              const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })

              const customerUsername = order.user?.username || 'Customer'
              const customerEmail = order.user?.email || 'N/A'
              const totalItemsCount = order.items?.reduce((sum, it) => sum + (it.quantity || 1), 0) || 0

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-xl border border-ink-200 shadow-card overflow-hidden transition-shadow hover:shadow-panel"
                >
                  {/* Order Card Summary Header */}
                  <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Column 1: Order ID & Customer */}
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-ink-950 bg-ink-100 px-2.5 py-1 rounded">
                          #{order._id.slice(-8)}
                        </span>
                        <span className="text-xs text-ink-500">Placed on {orderDate}</span>
                      </div>
                      <div className="text-xs sm:text-sm text-ink-800">
                        <span className="font-bold text-ink-950">{customerUsername}</span>{' '}
                        <span className="text-ink-500">({customerEmail})</span>
                      </div>
                    </div>

                    {/* Column 2: Items count, Total, Status & Actions */}
                    <div className="border-t md:border-t-0 pt-3 md:pt-0 border-ink-200 flex flex-col sm:flex-row sm:items-center justify-between md:justify-end gap-3 sm:gap-4 md:gap-5">
                      {/* Sub-row 1 on mobile: Total & Status Badge */}
                      <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-4">
                        <div>
                          <span className="text-[11px] text-ink-400 uppercase font-bold block">
                            Total ({totalItemsCount} items)
                          </span>
                          <span className="text-base sm:text-lg font-extrabold text-ink-950">
                            ${Number(order.totalAmount || 0).toFixed(2)}
                          </span>
                        </div>

                        {/* Status Badge */}
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                            isShipped
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isShipped ? 'bg-green-500' : 'bg-amber-500'
                            }`}
                          />
                          {order.status}
                        </span>
                      </div>

                      {/* Sub-row 2 on mobile: Mark as Shipped & Expand Toggle */}
                      <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3">
                        {/* Action: Mark as Shipped (Only for Processing orders) */}
                        {!isShipped ? (
                          <button
                            type="button"
                            onClick={() => handleMarkAsShipped(order._id)}
                            disabled={isUpdating}
                            className="flex-1 sm:flex-initial px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-h-11 flex items-center justify-center gap-1.5 shadow-card cursor-pointer whitespace-nowrap"
                          >
                            {isUpdating ? (
                              <>
                                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span>Updating...</span>
                              </>
                            ) : (
                              <>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                                <span>Mark as Shipped</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <div className="text-xs font-bold text-ink-400 uppercase tracking-wider py-2 px-2 flex items-center gap-1">
                            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span>Fulfilled</span>
                          </div>
                        )}

                        {/* Expand / Collapse Details Button */}
                        <button
                          type="button"
                          onClick={() => toggleOrderExpanded(order._id)}
                          className="text-ink-500 hover:text-ink-950 p-2 min-h-11 min-w-11 flex items-center justify-center rounded-lg hover:bg-ink-100 transition-colors cursor-pointer"
                          aria-expanded={isExpanded}
                          aria-label={isExpanded ? 'Collapse order details' : 'Expand order details'}
                        >
                          <svg
                            className={`w-5 h-5 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expandable Order Line Items Section */}
                  {isExpanded && (
                    <div className="border-t border-ink-200 bg-ink-50/70 p-4 sm:p-5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-ink-500 mb-3">
                        Ordered Line Items ({order.items?.length || 0})
                      </h4>
                      <div className="divide-y divide-ink-200/70">
                        {order.items?.map((item, idx) => {
                          const unitPrice = Number(item.price) || 0
                          const subtotal = unitPrice * (item.quantity || 1)
                          return (
                            <div key={item._id || idx} className="py-2.5 flex items-center gap-3">
                              <div className="w-12 h-14 rounded-lg overflow-hidden bg-ink-200 border border-ink-300 flex-shrink-0">
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="w-full h-full object-cover object-center"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-ink-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="font-bold text-ink-950 text-xs sm:text-sm uppercase tracking-tight block truncate">
                                  {item.name}
                                </span>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-500 mt-0.5">
                                  {item.size && (
                                    <span>
                                      Size: <strong className="text-ink-800">{item.size}</strong>
                                    </span>
                                  )}
                                  {item.color && (
                                    <span>
                                      Color: <strong className="text-ink-800">{item.color}</strong>
                                    </span>
                                  )}
                                  <span>
                                    Qty: <strong className="text-ink-800">{item.quantity}</strong>
                                  </span>
                                  <span>@ ${unitPrice.toFixed(2)} each</span>
                                </div>
                              </div>
                              <div className="text-xs sm:text-sm font-extrabold text-ink-950 whitespace-nowrap">
                                ${subtotal.toFixed(2)}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
