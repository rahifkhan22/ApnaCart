import { useState, useEffect, useCallback, useContext } from 'react'
import { useParams, Link, useLocation } from 'react-router-dom'
import { getProductById } from '../api/product.api'
import { AuthContext } from '../context/AuthContext'
import { CartContext } from '../context/CartContext'
import { Alert, Badge, Button, EmptyState, LinkButton, ProductImage, QuantityStepper, Skeleton } from '../components/ui'

export default function ProductDetails() {
  const { id } = useParams()
  const location = useLocation()
  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null
  const cartCtx = useContext(CartContext)

  const [product, setProduct] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [isNotFound, setIsNotFound] = useState(false)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [addSuccessMessage, setAddSuccessMessage] = useState('')
  const [addErrorMessage, setAddErrorMessage] = useState('')
  const [validationError, setValidationError] = useState('')

  const fetchProduct = useCallback(() => {
    getProductById(id)
      .then((data) => {
        const item = data.product || data
        setProduct(item)
        setErrorMessage('')
        setIsNotFound(false)

        if (item.sizes && item.sizes.length > 0) {
          setSelectedSize(item.sizes[0])
        }
        if (item.colors && item.colors.length > 0) {
          setSelectedColor(item.colors[0])
        }
      })
      .catch((err) => {
        const status = err.response?.status
        if (status === 404 || status === 400) {
          setIsNotFound(true)
        } else {
          setErrorMessage(err.response?.data?.message || 'Failed to load product details.')
        }
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [id])

  useEffect(() => {
    fetchProduct()
  }, [fetchProduct])

  function handleRetryLoad() {
    setIsLoading(true)
    setErrorMessage('')
    setIsNotFound(false)
    fetchProduct()
  }

  function handleQuantityChange(delta) {
    if (!product) return
    setQuantity((prev) => {
      const next = prev + delta
      if (next < 1) return 1
      if (product.stock > 0 && next > product.stock) return product.stock
      return next
    })
    setValidationError('')
    setAddSuccessMessage('')
  }

  function handleSizeSelect(size) {
    setSelectedSize(size)
    setValidationError('')
    setAddSuccessMessage('')
  }

  function handleColorSelect(color) {
    setSelectedColor(color)
    setValidationError('')
    setAddSuccessMessage('')
  }

  async function handleAddToCart(e) {
    e.preventDefault()
    setValidationError('')
    setAddErrorMessage('')
    setAddSuccessMessage('')

    if (!product) return

    if (!selectedSize) {
      setValidationError('Please select a size.')
      return
    }
    if (!selectedColor) {
      setValidationError('Please select a color.')
      return
    }
    if (product.stock <= 0) {
      setValidationError('This product is currently out of stock.')
      return
    }
    if (quantity > product.stock) {
      setValidationError(`Only ${product.stock} units available in stock.`)
      return
    }

    try {
      setIsAdding(true)
      await cartCtx.addItem(product._id, selectedSize, selectedColor, quantity)
      setAddSuccessMessage(`Added ${quantity} × ${product.name} (${selectedSize} / ${selectedColor}) to your cart.`)
    } catch (err) {
      const status = err.response?.status
      if (status === 401) {
        setAddErrorMessage('AUTH_REQUIRED')
      } else {
        setAddErrorMessage(err.response?.data?.message || 'Failed to add item to cart. Please try again.')
      }
    } finally {
      setIsAdding(false)
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Skeleton className="mb-8 h-4 w-32" />
        <div className="grid gap-10 lg:grid-cols-12">
          <Skeleton className="aspect-[3/4] w-full rounded-xl lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-7 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (isNotFound) {
    return (
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Product not found"
          description="The product you are looking for does not exist or may have been removed from the catalogue."
          action={<LinkButton to="/" variant="dark">Return to catalogue</LinkButton>}
        />
      </div>
    )
  }

  if (errorMessage) {
    return (
      <div className="mx-auto w-full max-w-xl flex-1 px-4 py-16">
        <Alert tone="danger" title="Unable to load product" message={errorMessage} />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="dark" onClick={handleRetryLoad}>Retry</Button>
          <LinkButton to="/" variant="secondary">Back to shop</LinkButton>
        </div>
      </div>
    )
  }

  if (!product) return null

  const isOutOfStock = product.stock <= 0

  return (
    <div className="flex-1 bg-canvas py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex h-11 items-center gap-2 text-sm font-medium text-ink-500 transition-colors hover:text-ink-950">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0 7-7m-7 7h18" />
            </svg>
            Back to catalogue
          </Link>
          <Badge tone="neutral">{product.category || 'Apparel'}</Badge>
        </div>

        <div className="overflow-hidden rounded-xl border border-ink-200 bg-white p-5 shadow-card sm:p-8 lg:p-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-ink-200">
                <ProductImage src={product.imageUrl} alt={product.name} wrapperClassName="h-full w-full" />
                {isOutOfStock && (
                  <div className="absolute left-4 top-4">
                    <Badge tone="danger">Sold out</Badge>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-medium text-ink-500">
                  Artist: <span className="font-semibold text-ink-900">{product.artist || 'Independent Artist'}</span>
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">{product.name}</h1>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-ink-200 pb-5">
                  <span className="text-2xl font-semibold tabular-nums tracking-tight text-ink-950 sm:text-3xl">
                    ${Number(product.price).toFixed(2)}
                  </span>
                  <Badge tone={isOutOfStock ? 'danger' : 'success'}>
                    {isOutOfStock ? 'Out of stock' : `In stock · ${product.stock} available`}
                  </Badge>
                </div>

                <div className="border-b border-ink-200 py-5">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-500">Description</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-700">
                    {product.description || 'Quality street apparel crafted for comfort and creative expression.'}
                  </p>
                </div>

                <form onSubmit={handleAddToCart} className="space-y-6 pt-6">
                  {product.sizes && product.sizes.length > 0 && (
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-ink-700">Select size</span>
                        {selectedSize && <span className="text-xs text-ink-500">Selected: {selectedSize}</span>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {product.sizes.map((size) => {
                          const isSelected = selectedSize === size
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => handleSizeSelect(size)}
                              disabled={isOutOfStock}
                              className={`h-11 min-w-[48px] rounded-md px-4 text-xs font-semibold uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${isSelected ? 'bg-ink-950 text-white' : 'border border-ink-200 bg-white text-ink-700 hover:border-ink-400'}`}
                              aria-pressed={isSelected}
                            >
                              {size}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {product.colors && product.colors.length > 0 && (
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-ink-700">Select color</span>
                        {selectedColor && <span className="text-xs text-ink-500">Selected: {selectedColor}</span>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {product.colors.map((color) => {
                          const isSelected = selectedColor === color
                          return (
                            <button
                              key={color}
                              type="button"
                              onClick={() => handleColorSelect(color)}
                              disabled={isOutOfStock}
                              className={`h-11 min-w-[64px] rounded-md px-4 text-xs font-semibold uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${isSelected ? 'bg-ink-950 text-white' : 'border border-ink-200 bg-white text-ink-700 hover:border-ink-400'}`}
                              aria-pressed={isSelected}
                            >
                              {color}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-ink-700">Quantity</span>
                      <span className="text-xs text-ink-500 tabular-nums">
                        {isOutOfStock ? 'None available' : `Max: ${product.stock}`}
                      </span>
                    </div>
                    <QuantityStepper
                      value={quantity}
                      onChange={(next) => handleQuantityChange(next - quantity)}
                      min={1}
                      max={Math.max(product.stock, 1)}
                      disabled={isOutOfStock}
                    />
                  </div>

                  {validationError && <Alert tone="warning" title="Check your selection" message={validationError} />}

                  {addErrorMessage && addErrorMessage === 'AUTH_REQUIRED' ? (
                    <Alert
                      tone="danger"
                      title="Authentication required"
                      message="You need to sign in to your ApnaCart account to add products to your cart."
                      action={<LinkButton to="/login" state={{ from: location }} variant="dark" size="sm">Sign in to continue</LinkButton>}
                    />
                  ) : addErrorMessage ? (
                    <Alert tone="danger" title="Could not add to cart" message={addErrorMessage} />
                  ) : null}

                  {addSuccessMessage && (
                    <div className="flex flex-col gap-3 rounded-lg border border-green-200 bg-green-50 p-4 sm:flex-row sm:items-center sm:justify-between" role="status">
                      <p className="text-sm text-green-800">{addSuccessMessage}</p>
                      <LinkButton to="/cart" variant="secondary" size="sm">View cart</LinkButton>
                    </div>
                  )}

                  <Button type="submit" size="lg" fullWidth loading={isAdding} disabled={isOutOfStock}>
                    {isOutOfStock ? (
                      'Sold out'
                    ) : (
                      <>
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 0 0-8 0v4M5 9h14l1 12H4L5 9Z" />
                        </svg>
                        Add to cart · <span className="tabular-nums">${(Number(product.price) * quantity).toFixed(2)}</span>
                      </>
                    )}
                  </Button>

                  {!user && <p className="text-center text-xs text-ink-500">You will be prompted to sign in when adding to cart.</p>}
                </form>
              </div>

              <div className="mt-8 grid gap-3 border-t border-ink-200 pt-6 text-xs text-ink-500 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-brand-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
                  </svg>
                  Authentic artist design
                </div>
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-brand-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2Zm10-10V7a4 4 0 0 0-8 0v4h8Z" />
                  </svg>
                  Secure server checkout
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
