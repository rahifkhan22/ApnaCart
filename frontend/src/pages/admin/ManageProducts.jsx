import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../api/product.api'

const INITIAL_FORM_STATE = {
  name: '',
  description: '',
  price: '',
  category: '',
  artist: '',
  sizes: '',
  colors: '',
  imageUrl: '',
  stock: '',
}

export default function ManageProducts() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Search filter
  const [searchQuery, setSearchQuery] = useState('')

  // Form states (modal/drawer or inline accordion)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProductId, setEditingProductId] = useState(null)
  const [formData, setFormData] = useState(INITIAL_FORM_STATE)
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Delete confirmation modal state
  const [productToDelete, setProductToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Pagination states
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalProducts, setTotalProducts] = useState(0)

  const fetchProductList = useCallback(
    (pageToFetch = 1, search = searchQuery) => {
      const params = {
        page: pageToFetch,
        limit: 12,
      }
      if (search.trim()) {
        params.search = search.trim()
      }

      return getProducts(params)
        .then((data) => {
          const totalPages = data.totalPages || 0

          // If the requested page is beyond totalPages (e.g. after deleting the only item on the last page),
          // automatically load the previous valid page.
          if (totalPages > 0 && pageToFetch > totalPages) {
            return getProducts({ ...params, page: totalPages }).then((validData) => {
              setProducts(validData.products || [])
              setTotalPages(validData.totalPages || 1)
              setPage(validData.currentPage || totalPages)
              setTotalProducts(validData.totalProducts || 0)
              setErrorMessage('')
            })
          }

          setProducts(data.products || [])
          setTotalPages(totalPages || 1)
          setPage(totalPages === 0 ? 1 : (data.currentPage || 1))
          setTotalProducts(data.totalProducts || 0)
          setErrorMessage('')
        })
        .catch((err) => {
          setErrorMessage(
            err.response?.data?.message || 'Failed to load products. Please try again.'
          )
        })
        .finally(() => {
          setIsLoading(false)
        })
    },
    [searchQuery]
  )

  useEffect(() => {
    fetchProductList(1, searchQuery)
  }, [fetchProductList, searchQuery])

  function handleSearchSubmit(e) {
    e.preventDefault()
    setIsLoading(true)
    fetchProductList(1, searchQuery)
  }

  function handlePageChange(newPage) {
    setIsLoading(true)
    fetchProductList(newPage, searchQuery)
  }

  function handleStartCreate() {
    setEditingProductId(null)
    setFormData(INITIAL_FORM_STATE)
    setFormError('')
    setIsFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleStartEdit(product) {
    setEditingProductId(product._id)
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price !== undefined ? String(product.price) : '',
      category: product.category || '',
      artist: product.artist || '',
      sizes: Array.isArray(product.sizes) ? product.sizes.join(', ') : '',
      colors: Array.isArray(product.colors) ? product.colors.join(', ') : '',
      imageUrl: product.imageUrl || '',
      stock: product.stock !== undefined ? String(product.stock) : '',
    })
    setFormError('')
    setIsFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleCancelForm() {
    setIsFormOpen(false)
    setEditingProductId(null)
    setFormData(INITIAL_FORM_STATE)
    setFormError('')
  }

  function handleFormChange(e) {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    setFormError('')
  }

  async function handleFormSubmit(e) {
    e.preventDefault()
    setFormError('')
    setSuccessMessage('')

    // Client-side validation
    const trimmedName = formData.name.trim()
    const trimmedDescription = formData.description.trim()
    const trimmedCategory = formData.category.trim()
    const trimmedArtist = formData.artist.trim()
    const trimmedImageUrl = formData.imageUrl.trim()

    if (!trimmedName) {
      setFormError('Product name is required.')
      return
    }
    if (!trimmedDescription) {
      setFormError('Description is required.')
      return
    }
    if (!trimmedCategory) {
      setFormError('Category is required.')
      return
    }
    if (!trimmedArtist) {
      setFormError('Artist name is required.')
      return
    }
    if (!trimmedImageUrl) {
      setFormError('Image URL is required.')
      return
    }

    const priceNum = Number(formData.price)
    if (formData.price === '' || Number.isNaN(priceNum) || priceNum < 0) {
      setFormError('Price must be a valid number greater than or equal to 0.')
      return
    }

    const stockNum = Number(formData.stock)
    if (
      formData.stock === '' ||
      Number.isNaN(stockNum) ||
      !Number.isInteger(stockNum) ||
      stockNum < 0
    ) {
      setFormError('Stock must be a valid whole number (integer) of 0 or more.')
      return
    }

    // Parse comma-separated sizes and colors
    const parsedSizes = formData.sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (parsedSizes.length === 0) {
      setFormError('At least one size is required (e.g. S, M, L).')
      return
    }

    const parsedColors = formData.colors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
    if (parsedColors.length === 0) {
      setFormError('At least one color is required (e.g. Black, White).')
      return
    }

    const payload = {
      name: trimmedName,
      description: trimmedDescription,
      price: priceNum,
      category: trimmedCategory,
      artist: trimmedArtist,
      sizes: parsedSizes,
      colors: parsedColors,
      imageUrl: trimmedImageUrl,
      stock: stockNum,
    }

    try {
      setIsSubmitting(true)
      if (editingProductId) {
        await updateProduct(editingProductId, payload)
        setSuccessMessage(`Product "${trimmedName}" updated successfully.`)
      } else {
        await createProduct(payload)
        setSuccessMessage(`Product "${trimmedName}" created successfully.`)
      }
      setIsFormOpen(false)
      setEditingProductId(null)
      setFormData(INITIAL_FORM_STATE)
      setIsLoading(true)
      fetchProductList(editingProductId ? page : 1, searchQuery)
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Failed to save product. Please try again.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleConfirmDelete() {
    if (!productToDelete) return

    try {
      setIsDeleting(true)
      await deleteProduct(productToDelete._id)
      setSuccessMessage(`Product "${productToDelete.name}" deleted successfully.`)
      setProductToDelete(null)
      setIsLoading(true)
      fetchProductList(page, searchQuery)
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Failed to delete product. Please try again.'
      )
    } finally {
      setIsDeleting(false)
    }
  }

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
              Product Management
            </h1>
            <p className="text-xs sm:text-sm text-ink-600 mt-1">
              Add new apparel, edit details, adjust shared inventory, or remove products.
            </p>
          </div>

          <button
            type="button"
            onClick={handleStartCreate}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-card hover:shadow min-h-11 self-start sm:self-auto cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            <span>Add New Product</span>
          </button>
        </div>

        {/* Global Success Notification */}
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

        {/* Global Error Notification */}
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

        {/* Product Form Card (Create / Edit) */}
        {isFormOpen && (
          <div className="mb-8 bg-white rounded-xl border border-ink-200 shadow-panel overflow-hidden">
            <div className="px-5 sm:px-7 py-4 bg-ink-950 text-white flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-bold uppercase tracking-tight">
                  {editingProductId ? 'Edit Product' : 'Create New Product'}
                </h2>
                <p className="text-xs text-ink-300">
                  {editingProductId
                    ? 'Update existing details, imagery, or inventory.'
                    : 'Fill in the details below to add a product to the catalogue.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelForm}
                className="text-ink-400 hover:text-white p-1 min-h-11 min-w-11 flex items-center justify-center"
                aria-label="Close form"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 sm:p-7 space-y-5">
              {formError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2"
                >
                  <svg className="w-4 h-4 flex-shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Product Name */}
                <div>
                  <label htmlFor="prod-name" className="block text-xs font-bold uppercase tracking-wider text-ink-700 mb-1.5">
                    Product Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prod-name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="e.g. Acid Wash Oversized Hoodie"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-ink-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100 min-h-11"
                  />
                </div>

                {/* Artist Name */}
                <div>
                  <label htmlFor="prod-artist" className="block text-xs font-bold uppercase tracking-wider text-ink-700 mb-1.5">
                    Artist / Creator <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prod-artist"
                    name="artist"
                    type="text"
                    required
                    value={formData.artist}
                    onChange={handleFormChange}
                    placeholder="e.g. Maya Lin / Ghost Collective"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-ink-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100 min-h-11"
                  />
                </div>

                {/* Category */}
                <div>
                  <label htmlFor="prod-category" className="block text-xs font-bold uppercase tracking-wider text-ink-700 mb-1.5">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prod-category"
                    name="category"
                    type="text"
                    required
                    value={formData.category}
                    onChange={handleFormChange}
                    placeholder="e.g. Hoodies, Tees, Pants, Accessories"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-ink-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100 min-h-11"
                  />
                </div>

                {/* Price */}
                <div>
                  <label htmlFor="prod-price" className="block text-xs font-bold uppercase tracking-wider text-ink-700 mb-1.5">
                    Price ($ USD) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prod-price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.price}
                    onChange={handleFormChange}
                    placeholder="e.g. 75.00"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-ink-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100 min-h-11"
                  />
                </div>

                {/* Stock (Shared Inventory) */}
                <div>
                  <label htmlFor="prod-stock" className="block text-xs font-bold uppercase tracking-wider text-ink-700 mb-1.5">
                    Shared Stock Inventory <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prod-stock"
                    name="stock"
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={formData.stock}
                    onChange={handleFormChange}
                    placeholder="e.g. 25"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-ink-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100 min-h-11"
                  />
                  <span className="text-[11px] text-ink-500 mt-1 block">
                    Total units available, shared across all size and color selections.
                  </span>
                </div>

                {/* Image URL */}
                <div>
                  <label htmlFor="prod-image" className="block text-xs font-bold uppercase tracking-wider text-ink-700 mb-1.5">
                    Image URL <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prod-image"
                    name="imageUrl"
                    type="url"
                    required
                    value={formData.imageUrl}
                    onChange={handleFormChange}
                    placeholder="https://example.com/images/hoodie.jpg"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-ink-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100 min-h-11"
                  />
                </div>

                {/* Sizes */}
                <div>
                  <label htmlFor="prod-sizes" className="block text-xs font-bold uppercase tracking-wider text-ink-700 mb-1.5">
                    Sizes (comma-separated) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prod-sizes"
                    name="sizes"
                    type="text"
                    required
                    value={formData.sizes}
                    onChange={handleFormChange}
                    placeholder="S, M, L, XL, XXL"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-ink-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100 min-h-11"
                  />
                  <span className="text-[11px] text-ink-500 mt-1 block">
                    Separate multiple sizes with commas.
                  </span>
                </div>

                {/* Colors */}
                <div>
                  <label htmlFor="prod-colors" className="block text-xs font-bold uppercase tracking-wider text-ink-700 mb-1.5">
                    Colors (comma-separated) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prod-colors"
                    name="colors"
                    type="text"
                    required
                    value={formData.colors}
                    onChange={handleFormChange}
                    placeholder="Black, Charcoal, Sand"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-ink-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100 min-h-11"
                  />
                  <span className="text-[11px] text-ink-500 mt-1 block">
                    Separate multiple colors with commas.
                  </span>
                </div>
              </div>

              {/* Description (Full Width) */}
              <div>
                <label htmlFor="prod-desc" className="block text-xs font-bold uppercase tracking-wider text-ink-700 mb-1.5">
                  Product Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="prod-desc"
                  name="description"
                  rows={3}
                  required
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Detailed description of materials, fit, aesthetic, and design concept..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-ink-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>

              {/* Image Preview if available */}
              {formData.imageUrl && (
                <div className="flex items-center gap-4 p-3 bg-ink-50 rounded-xl border border-ink-200">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-ink-200 flex-shrink-0">
                    <img
                      src={formData.imageUrl}
                      alt="Product preview"
                      className="w-full h-full object-cover object-center"
                      onError={(e) => {
                        e.target.style.display = 'none'
                      }}
                    />
                  </div>
                  <div className="text-xs text-ink-600 truncate">
                    <span className="font-bold text-ink-950 block">Image Preview</span>
                    <span className="truncate block max-w-md">{formData.imageUrl}</span>
                  </div>
                </div>
              )}

              {/* Form Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3 border-t border-ink-200">
                <button
                  type="button"
                  onClick={handleCancelForm}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-ink-300 bg-white hover:bg-ink-50 text-ink-700 font-bold text-xs uppercase tracking-wider transition-colors min-h-11 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-ink-950 hover:bg-ink-900 text-white font-extrabold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 min-h-11 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{editingProductId ? 'Update Product' : 'Create Product'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Search Bar & Total Count */}
        <div className="mb-6 bg-white p-4 rounded-xl border border-ink-200 shadow-card flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products by title, artist, or category..."
                className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-lg border border-ink-300 focus:outline-none focus:ring-2 focus:ring-brand-100 min-h-11"
              />
              <svg
                className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setIsLoading(true)
                  fetchProductList(1, '')
                }}
                className="px-3 py-2 text-xs font-bold text-ink-600 hover:text-ink-950 min-h-11 flex items-center"
              >
                Clear
              </button>
            )}
          </form>

          <div className="text-xs sm:text-sm font-semibold text-ink-500 whitespace-nowrap self-end sm:self-center">
            Total: <span className="text-ink-950 font-extrabold">{totalProducts}</span> products
          </div>
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white p-4 rounded-xl border border-ink-200 flex gap-4">
                <div className="w-16 h-20 bg-ink-200 rounded-lg flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 bg-ink-200 rounded" />
                  <div className="h-3 w-1/4 bg-ink-200 rounded" />
                  <div className="h-3 w-1/2 bg-ink-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty Catalogue State */}
        {!isLoading && products.length === 0 && (
          <div className="bg-white rounded-xl border border-ink-200 p-12 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-ink-100 flex items-center justify-center text-ink-400 mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-ink-950 uppercase tracking-tight">
              No Products Found
            </h3>
            <p className="text-xs sm:text-sm text-ink-500 max-w-sm mt-1">
              {searchQuery
                ? `No products match your search "${searchQuery}". Try a different keyword.`
                : 'There are currently no products in the store catalogue.'}
            </p>
            <button
              type="button"
              onClick={handleStartCreate}
              className="mt-5 px-5 py-2.5 rounded-lg bg-ink-950 hover:bg-ink-900 text-white font-extrabold text-xs uppercase tracking-wider transition-colors min-h-11"
            >
              + Create First Product
            </button>
          </div>
        )}

        {/* Product Cards for Mobile (< 768px) and Table for Tablet/Desktop (>= 768px) */}
        {!isLoading && products.length > 0 && (
          <>
            {/* Desktop / Tablet Table View */}
            <div className="hidden md:block bg-white rounded-xl border border-ink-200 shadow-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-ink-100 text-left text-xs">
                  <thead className="bg-ink-50 text-ink-500 uppercase tracking-wider font-bold">
                    <tr>
                      <th scope="col" className="px-5 py-3.5">
                        Product
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Category
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Price
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Stock
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Sizes & Colors
                      </th>
                      <th scope="col" className="px-5 py-3.5 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-100 font-medium text-ink-700">
                    {products.map((product) => {
                      const isOutOfStock = product.stock <= 0
                      return (
                        <tr key={product._id} className="hover:bg-ink-50/70 transition-colors">
                          {/* Image & Name & Artist */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-14 rounded-lg overflow-hidden bg-ink-100 border border-ink-200 flex-shrink-0">
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="w-full h-full object-cover object-center"
                                />
                              </div>
                              <div className="min-w-0">
                                <Link
                                  to={`/products/${product._id}`}
                                  className="font-bold text-ink-950 uppercase tracking-tight hover:text-brand-600 transition-colors truncate block max-w-xs"
                                >
                                  {product.name}
                                </Link>
                                <span className="text-[11px] text-ink-400 block mt-0.5">
                                  by {product.artist || 'Independent'}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Category */}
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className="px-2.5 py-1 rounded-md bg-ink-100 text-ink-800 text-[11px] font-bold uppercase tracking-wider">
                              {product.category}
                            </span>
                          </td>

                          {/* Price */}
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className="font-extrabold text-ink-950 text-sm">
                              ${Number(product.price).toFixed(2)}
                            </span>
                          </td>

                          {/* Stock */}
                          <td className="px-4 py-4 whitespace-nowrap">
                            {isOutOfStock ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-[11px] font-bold uppercase tracking-wider border border-red-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                Out of stock
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 text-green-700 text-[11px] font-bold uppercase tracking-wider border border-green-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                {product.stock} units
                              </span>
                            )}
                          </td>

                          {/* Sizes & Colors */}
                          <td className="px-4 py-4">
                            <div className="flex flex-col gap-1 text-[11px] max-w-xs">
                              <div className="truncate">
                                <span className="text-ink-400">Sizes:</span>{' '}
                                <span className="font-semibold text-ink-800">
                                  {Array.isArray(product.sizes) ? product.sizes.join(', ') : 'None'}
                                </span>
                              </div>
                              <div className="truncate">
                                <span className="text-ink-400">Colors:</span>{' '}
                                <span className="font-semibold text-ink-800">
                                  {Array.isArray(product.colors) ? product.colors.join(', ') : 'None'}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(product)}
                                className="px-3 py-1.5 rounded-md bg-ink-100 hover:bg-ink-950 hover:text-white text-ink-700 font-bold text-xs uppercase tracking-wider transition-colors min-h-11 flex items-center justify-center cursor-pointer"
                                aria-label={`Edit ${product.name}`}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setProductToDelete(product)}
                                className="px-3 py-1.5 rounded-md border border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs uppercase tracking-wider transition-colors min-h-11 flex items-center justify-center cursor-pointer"
                                aria-label={`Delete ${product.name}`}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Stacked Card View (< 768px) */}
            <div className="md:hidden space-y-4">
              {products.map((product) => {
                const isOutOfStock = product.stock <= 0
                return (
                  <div
                    key={product._id}
                    className="bg-white rounded-xl border border-ink-200 p-4 shadow-card space-y-3"
                  >
                    <div className="flex gap-3">
                      <div className="w-16 h-20 rounded-lg overflow-hidden bg-ink-100 border border-ink-200 flex-shrink-0">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/products/${product._id}`}
                          className="font-bold text-ink-950 uppercase tracking-tight text-sm line-clamp-1 hover:text-brand-600 transition-colors"
                        >
                          {product.name}
                        </Link>
                        <p className="text-xs text-ink-500 mt-0.5">by {product.artist}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="font-extrabold text-ink-950 text-base">
                            ${Number(product.price).toFixed(2)}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-ink-100 text-ink-700 text-[10px] font-bold uppercase tracking-wider">
                            {product.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-ink-200 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-ink-400 block text-[10px] uppercase font-bold tracking-wider">
                          Shared Stock
                        </span>
                        {isOutOfStock ? (
                          <span className="text-red-600 font-bold">Sold Out</span>
                        ) : (
                          <span className="text-green-700 font-bold">{product.stock} in stock</span>
                        )}
                      </div>
                      <div>
                        <span className="text-ink-400 block text-[10px] uppercase font-bold tracking-wider">
                          Sizes
                        </span>
                        <span className="text-ink-800 font-semibold truncate block">
                          {Array.isArray(product.sizes) ? product.sizes.join(', ') : '-'}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-ink-200 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(product)}
                        className="flex-1 px-4 py-2.5 rounded-lg bg-ink-950 text-white font-bold text-xs uppercase tracking-wider hover:bg-ink-900 transition-colors min-h-11 flex items-center justify-center cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setProductToDelete(product)}
                        className="flex-1 px-4 py-2.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs uppercase tracking-wider transition-colors min-h-11 flex items-center justify-center cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-ink-200 shadow-card">
                <button
                  type="button"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                  className="px-4 py-2 rounded-lg border border-ink-300 text-xs font-bold uppercase tracking-wider text-ink-700 hover:bg-ink-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors min-h-11 flex items-center cursor-pointer"
                >
                  &larr; Previous
                </button>
                <span className="text-xs font-semibold text-ink-600">
                  Page <strong className="text-ink-950">{page}</strong> of{' '}
                  <strong className="text-ink-950">{totalPages}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages}
                  className="px-4 py-2 rounded-lg border border-ink-300 text-xs font-bold uppercase tracking-wider text-ink-700 hover:bg-ink-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors min-h-11 flex items-center cursor-pointer"
                >
                  Next &rarr;
                </button>
              </div>
            )}
          </>
        )}

        {/* Delete Confirmation Modal */}
        {productToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-dialog-title"
              className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-ink-200 space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </div>

              <div className="text-center">
                <h3 id="delete-dialog-title" className="text-base font-bold text-ink-950 uppercase tracking-tight">
                  Delete Product
                </h3>
                <p className="text-xs sm:text-sm text-ink-600 mt-1.5">
                  Are you sure you want to delete <strong className="text-black">"{productToDelete.name}"</strong>?
                  This product will also be removed from any active customer carts. This action cannot be undone.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setProductToDelete(null)}
                  disabled={isDeleting}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-ink-300 text-ink-700 font-bold text-xs uppercase tracking-wider hover:bg-ink-50 transition-colors min-h-11 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-red-600 text-white font-extrabold text-xs uppercase tracking-wider hover:bg-red-700 transition-colors min-h-11 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isDeleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <span>Confirm Delete</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
