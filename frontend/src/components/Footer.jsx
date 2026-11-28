import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-ink-800 bg-ink-950 text-ink-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <img src="/apnacart-logo.svg" alt="ApnaCart" className="h-8 w-auto" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-400">
              Artist-designed streetwear for everyday life. Discover tees, hoodies, hats, and statement pieces built for comfort and style.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-ink-800 px-3 py-1 text-xs font-medium text-ink-300">Independent artists</span>
              <span className="rounded-full border border-ink-800 px-3 py-1 text-xs font-medium text-ink-300">Everyday essentials</span>
              <span className="rounded-full border border-ink-800 px-3 py-1 text-xs font-medium text-ink-300">Secure checkout</span>
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">Shop</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link to="/#catalogue" className="transition-colors hover:text-white">Catalogue</Link></li>
              <li><Link to="/cart" className="transition-colors hover:text-white">Cart</Link></li>
              <li><Link to="/orders" className="transition-colors hover:text-white">Orders</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">Account</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link to="/login" className="transition-colors hover:text-white">Sign in</Link></li>
              <li><Link to="/register" className="transition-colors hover:text-white">Create account</Link></li>
              <li><Link to="/profile" className="transition-colors hover:text-white">Profile</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">ApnaCart</h3>
            <p className="mt-4 text-sm leading-relaxed text-ink-400">
              A zero-cost MERN e-commerce prototype built with React, Vite, Tailwind CSS, Express, and MongoDB.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-ink-800 pt-6 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; {CURRENT_YEAR} ApnaCart. All rights reserved.</span>
          <span>Built for the next generation of streetwear.</span>
        </div>
      </div>
    </footer>
  )
}
