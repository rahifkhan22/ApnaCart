import { useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { CartContext } from '../context/CartContext'

const CATEGORY_LINKS = [
  { label: 'Shop all', href: '/#catalogue' },
  { label: 'T-Shirts', href: '/?category=T-Shirts#catalogue' },
  { label: 'Hoodies', href: '/?category=Hoodies#catalogue' },
  { label: 'Hats', href: '/?category=Hats#catalogue' },
]

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null
  const isLoading = auth ? auth.isLoading : false
  const cartCtx = useContext(CartContext)
  const cartCount = cartCtx ? cartCtx.totalCount : 0

  function closeMobileMenu() {
    setIsMobileMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-ink-800 bg-ink-950/95 text-white backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" onClick={closeMobileMenu} className="flex min-h-11 shrink-0 items-center transition-opacity hover:opacity-85">
            <img src="/apnacart-logo.svg" alt="ApnaCart" className="h-8 w-auto" />
          </Link>

          <form action="/" method="get" className="hidden max-w-md flex-1 md:block">
            <div className="relative">
              <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                name="q"
                placeholder="Search products..."
                aria-label="Search products"
                className="h-10 w-full rounded-md border border-ink-800 bg-ink-900 pl-9 pr-4 text-sm text-white placeholder:text-ink-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-600/40"
              />
            </div>
          </form>

          <nav className="hidden items-center gap-1 md:flex">
            <Link to="/cart" onClick={closeMobileMenu} className="relative inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-medium text-ink-200 transition-colors hover:bg-ink-900 hover:text-white">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12l-1 12H7L6 7Zm3 0V6a3 3 0 0 1 6 0v1" />
              </svg>
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 text-[11px] font-semibold tabular-nums text-white">{cartCount}</span>
              )}
            </Link>

            {!isLoading && (
              user ? (
                <>
                  {user.role === 'admin' && (
                    <Link to="/admin" onClick={closeMobileMenu} className="inline-flex h-10 items-center rounded-md px-3 text-sm font-medium text-brand-400 transition-colors hover:bg-ink-900 hover:text-brand-300">
                      Admin
                    </Link>
                  )}
                  <Link to="/orders" onClick={closeMobileMenu} className="inline-flex h-10 items-center rounded-md px-3 text-sm font-medium text-ink-200 transition-colors hover:bg-ink-900 hover:text-white">
                    Orders
                  </Link>
                  <Link to="/profile" onClick={closeMobileMenu} className="inline-flex h-10 items-center rounded-md border border-ink-800 bg-ink-900 px-3 text-sm font-medium text-white transition-colors hover:border-ink-700 hover:bg-ink-800">
                    {user.username || 'Profile'}
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={closeMobileMenu} className="inline-flex h-10 items-center rounded-md px-3 text-sm font-medium text-ink-200 transition-colors hover:bg-ink-900 hover:text-white">
                    Login
                  </Link>
                  <Link to="/register" onClick={closeMobileMenu} className="inline-flex h-10 items-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700">
                    Register
                  </Link>
                </>
              )
            )}
          </nav>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-200 transition-colors hover:bg-ink-900 hover:text-white md:hidden"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        <div className="hidden h-11 items-center justify-center gap-8 border-t border-ink-900 md:flex">
          {CATEGORY_LINKS.map((link) => (
            <a key={link.label} href={link.href} className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400 transition-colors hover:text-white">
              {link.label}
            </a>
          ))}
        </div>
      </div>

      {isMobileMenuOpen && (
        <div id="mobile-navigation" className="border-t border-ink-800 bg-ink-950 px-4 py-4 md:hidden">
          <form action="/" method="get" className="mb-4">
            <div className="relative">
              <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                name="q"
                placeholder="Search products..."
                aria-label="Search products"
                className="h-11 w-full rounded-md border border-ink-800 bg-ink-900 pl-9 pr-4 text-sm text-white placeholder:text-ink-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-600/40"
              />
            </div>
          </form>

          <div className="space-y-1">
            {CATEGORY_LINKS.map((link) => (
              <a key={link.label} href={link.href} onClick={closeMobileMenu} className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-ink-200 transition-colors hover:bg-ink-900 hover:text-white">
                {link.label}
              </a>
            ))}
          </div>

          <div className="mt-4 space-y-1 border-t border-ink-800 pt-4">
            <Link to="/cart" onClick={closeMobileMenu} className="flex min-h-11 items-center justify-between rounded-md px-3 text-sm font-medium text-ink-200 transition-colors hover:bg-ink-900 hover:text-white">
              <span>Cart</span>
              {cartCount > 0 && <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 text-[11px] font-semibold tabular-nums text-white">{cartCount}</span>}
            </Link>

            {!isLoading && (
              user ? (
                <>
                  {user.role === 'admin' && (
                    <Link to="/admin" onClick={closeMobileMenu} className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-brand-400 transition-colors hover:bg-ink-900">
                      Admin dashboard
                    </Link>
                  )}
                  <Link to="/orders" onClick={closeMobileMenu} className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-ink-200 transition-colors hover:bg-ink-900 hover:text-white">
                    Orders
                  </Link>
                  <Link to="/profile" onClick={closeMobileMenu} className="flex min-h-11 items-center rounded-md bg-ink-900 px-3 text-sm font-medium text-white">
                    Profile ({user.username})
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={closeMobileMenu} className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-ink-200 transition-colors hover:bg-ink-900 hover:text-white">
                    Login
                  </Link>
                  <Link to="/register" onClick={closeMobileMenu} className="flex min-h-11 items-center justify-center rounded-md bg-brand-600 px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700">
                    Register
                  </Link>
                </>
              )
            )}
          </div>
        </div>
      )}
    </header>
  )
}
