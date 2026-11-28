import { useState, useEffect, useCallback } from 'react'
import { getProducts } from '../api/product.api'
import ProductCard from '../components/ProductCard'
import { Alert, Badge, Button, EmptyState, PageHeader, Pagination, ProductCardSkeleton, SearchField } from '../components/ui'

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'T-Shirts', label: 'T-Shirts' },
  { id: 'Hoodies', label: 'Hoodies' },
  { id: 'Hats', label: 'Hats' },
]

export default function Home() {
  const initialParams = new URLSearchParams(window.location.search)
  const initialQuery = initialParams.get('q') || ''
  const initialCategoryParam = initialParams.get('category')
  const initialCategory = CATEGORIES.some((cat) => cat.id === initialCategoryParam) ? initialCategoryParam : 'all'

  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [searchInput, setSearchInput] = useState(initialQuery)
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [selectedArtist, setSelectedArtist] = useState('all')
  const [selectedSort, setSelectedSort] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalProducts, setTotalProducts] = useState(0)
  const [dynamicArtists, setDynamicArtists] = useState([])

  const fetchCatalogue = useCallback(() => {
    const params = {
      page: currentPage,
      limit: 12,
      sort: selectedSort,
    }

    if (searchQuery.trim()) {
      params.search = searchQuery.trim()
    }
    if (selectedCategory !== 'all') {
      params.category = selectedCategory
    }
    if (selectedArtist !== 'all') {
      params.artist = selectedArtist
    }

    getProducts(params)
      .then((data) => {
        const items = data.products || []
        const newTotalPages = data.totalPages || 1
        setProducts(items)
        setTotalPages(newTotalPages)
        setTotalProducts(data.totalProducts || items.length)
        setErrorMessage('')

        if (currentPage > newTotalPages) {
          setCurrentPage(1)
        }

        if (items.length > 0) {
          setDynamicArtists((prev) => {
            const artistSet = new Set(prev)
            items.forEach((item) => {
              if (item.artist && item.artist.trim()) {
                artistSet.add(item.artist.trim())
              }
            })
            return Array.from(artistSet).sort()
          })
        }
      })
      .catch((err) => {
        const message = err.response?.data?.message || 'Unable to connect to catalogue. Please check your connection and retry.'
        setErrorMessage(message)
        setProducts([])
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [currentPage, searchQuery, selectedCategory, selectedArtist, selectedSort])

  useEffect(() => {
    fetchCatalogue()
  }, [fetchCatalogue])

  function handleSearchSubmit(e) {
    e.preventDefault()
    setIsLoading(true)
    setErrorMessage('')
    setCurrentPage(1)
    setSearchQuery(searchInput)
  }

  function handleClearSearch() {
    setIsLoading(true)
    setErrorMessage('')
    setSearchInput('')
    setSearchQuery('')
    setCurrentPage(1)
  }

  function handleCategorySelect(catId) {
    setIsLoading(true)
    setErrorMessage('')
    setSelectedCategory(catId)
    setCurrentPage(1)
  }

  function handleArtistChange(e) {
    setIsLoading(true)
    setErrorMessage('')
    setSelectedArtist(e.target.value)
    setCurrentPage(1)
  }

  function handleSortChange(e) {
    setIsLoading(true)
    setErrorMessage('')
    setSelectedSort(e.target.value)
    setCurrentPage(1)
  }

  function handleResetAllFilters() {
    setIsLoading(true)
    setErrorMessage('')
    setSearchInput('')
    setSearchQuery('')
    setSelectedCategory('all')
    setSelectedArtist('all')
    setSelectedSort('newest')
    setCurrentPage(1)
  }

  function handlePreviousPage() {
    if (currentPage > 1) {
      setIsLoading(true)
      setErrorMessage('')
      setCurrentPage((prev) => prev - 1)
      scrollToCatalogue()
    }
  }

  function handleNextPage() {
    if (currentPage < totalPages) {
      setIsLoading(true)
      setErrorMessage('')
      setCurrentPage((prev) => prev + 1)
      scrollToCatalogue()
    }
  }

  function handleRetry() {
    setIsLoading(true)
    setErrorMessage('')
    fetchCatalogue()
  }

  function scrollToCatalogue() {
    const el = document.getElementById('catalogue')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-canvas">
      <div className="w-full border-b border-ink-200 bg-ink-950 text-ink-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            <span className="font-medium text-white">ApnaCart</span>
            <span className="hidden text-ink-500 sm:inline">/</span>
            <span className="hidden sm:inline">Independent artist collections</span>
          </div>
          <div className="hidden items-center gap-2 text-ink-300 md:flex">
            <svg className="h-3.5 w-3.5 text-brand-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Curated drops, every week
          </div>
        </div>
      </div>

      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <div className="mb-6 flex flex-wrap gap-2">
              <Badge tone="dark" className="bg-ink-950 text-white ring-ink-950">Editorial Collection</Badge>
              <Badge tone="brand">Artist Collaborations</Badge>
            </div>
            <h1 className="max-w-xl text-4xl font-semibold leading-[1.05] tracking-tight text-ink-950 sm:text-5xl lg:text-6xl">
              Wear the work of independent creators.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-500 sm:text-lg">
              ApnaCart brings together graphic tees, hoodies, and streetwear silhouettes made with artists who shape contemporary culture.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="lg" onClick={scrollToCatalogue}>
                Explore collection
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Button>
              <div className="flex items-center gap-2 px-1 text-xs font-medium text-ink-500">
                <svg className="h-4 w-4 text-brand-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 6 9 17l-5-5" />
                </svg>
                Original designs, verified artists
              </div>
            </div>
            <div className="mt-12 grid grid-cols-3 gap-4 border-t border-ink-200 pt-6">
              {[
                ['Original', 'Graphic apparel'],
                ['Diverse', 'Independent artists'],
                ['Modern', 'Everyday fits'],
              ].map(([value, label]) => (
                <div key={value}>
                  <p className="text-lg font-semibold tracking-tight text-ink-950 sm:text-xl">{value}</p>
                  <p className="mt-0.5 text-xs text-ink-500">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-ink-200 bg-ink-100 shadow-panel sm:aspect-[16/11] lg:aspect-[4/3]">
              <img
                src="/assets/hero/streetwear-editorial.jpg"
                alt="Streetwear editorial model in casual apparel"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-200">Featured style</p>
              <p className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">Graphic tees &amp; casual silhouettes</p>
              <p className="mt-1 text-sm text-ink-200">Streetwear designed for everyday comfort.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="catalogue" className="mx-auto w-full max-w-7xl scroll-mt-24 border-t border-ink-200 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <PageHeader
          eyebrow="The complete collection"
          title="Explore products"
          description="Browse tees, hoodies, and accessories created with independent artists."
          action={<Badge tone="neutral" className="tabular-nums">{totalProducts} products</Badge>}
        />

        <div className="mt-8 rounded-xl border border-ink-200 bg-white p-4 shadow-card">
          <div className="grid gap-4 xl:grid-cols-[minmax(260px,1fr)_auto_minmax(320px,0.8fr)] xl:items-center">
            <SearchField
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onSubmit={handleSearchSubmit}
              onClear={handleClearSearch}
              placeholder="Search apparel, artist, category..."
              aria-label="Search catalogue"
            />

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`h-10 whitespace-nowrap rounded-md px-3 text-xs font-semibold transition-colors ${isActive ? 'bg-ink-950 text-white' : 'bg-ink-100 text-ink-700 hover:bg-ink-200'}`}
                    aria-pressed={isActive}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <label htmlFor="artist-select" className="sr-only">Filter by artist</label>
                <select
                  id="artist-select"
                  value={selectedArtist}
                  onChange={handleArtistChange}
                  className="h-11 w-full appearance-none rounded-md border border-ink-200 bg-white px-3 pr-9 text-sm text-ink-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                >
                  <option value="all">All artists</option>
                  {selectedArtist !== 'all' && !dynamicArtists.includes(selectedArtist) && (
                    <option value={selectedArtist}>{selectedArtist}</option>
                  )}
                  {dynamicArtists.map((artist) => (
                    <option key={artist} value={artist}>{artist}</option>
                  ))}
                </select>
                <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                </svg>
              </div>
              <div className="relative">
                <label htmlFor="sort-select" className="sr-only">Sort products</label>
                <select
                  id="sort-select"
                  value={selectedSort}
                  onChange={handleSortChange}
                  className="h-11 w-full appearance-none rounded-md border border-ink-200 bg-white px-3 pr-9 text-sm text-ink-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                >
                  <option value="newest">Newest first</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                </select>
                <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {!isLoading && errorMessage && (
          <Alert
            tone="danger"
            title="Catalogue unavailable"
            message={errorMessage}
            className="mt-8"
            onClose={() => setErrorMessage('')}
          />
        )}

        {!isLoading && errorMessage && (
          <div className="mt-4 flex justify-center">
            <Button variant="dark" onClick={handleRetry}>Retry loading</Button>
          </div>
        )}

        {isLoading && (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <ProductCardSkeleton key={n} />)}
          </div>
        )}

        {!isLoading && !errorMessage && products.length > 0 && (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {products.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
        )}

        {!isLoading && !errorMessage && products.length === 0 && (
          <EmptyState
            className="mt-8"
            title="No products found"
            description="We couldn't find anything matching your current search or filters."
            action={<Button onClick={handleResetAllFilters}>Reset filters</Button>}
          />
        )}

        {!isLoading && !errorMessage && (
          <Pagination page={currentPage} totalPages={totalPages} onPageChange={(next) => (next < currentPage ? handlePreviousPage() : handleNextPage())} className="mt-10" />
        )}
      </section>
    </div>
  )
}
