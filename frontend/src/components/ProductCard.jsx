import { Link } from 'react-router-dom'
import { Badge, ProductImage } from '../components/ui'

export default function ProductCard({ product }) {
  if (!product) {
    return null
  }

  const { _id, name, artist, category, price, imageUrl } = product

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card transition-[box-shadow,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-panel">
      <Link to={`/products/${_id}`} className="relative block aspect-[3/4] w-full" aria-label={`View ${name}`}>
        <ProductImage
          src={imageUrl}
          alt={name}
          wrapperClassName="h-full w-full"
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {category && (
          <div className="absolute left-3 top-3">
            <Badge tone="neutral" className="bg-ink-950/90 text-white ring-white/10 backdrop-blur">{category}</Badge>
          </div>
        )}
        <div className="absolute inset-x-3 bottom-3 hidden translate-y-2 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 sm:block">
          <div className="rounded-md bg-white/95 px-3 py-2 text-center text-xs font-semibold text-ink-900 shadow-card">
            View details
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {artist && <p className="text-xs font-medium text-ink-500">{artist}</p>}
        <h3 className="mt-1 line-clamp-1 text-sm font-semibold tracking-tight text-ink-950 sm:text-base">
          <Link to={`/products/${_id}`} className="transition-colors hover:text-brand-700">
            {name}
          </Link>
        </h3>
        <div className="mt-4 flex items-end justify-between border-t border-ink-100 pt-3">
          <span className="text-base font-semibold tabular-nums text-ink-950">${Number(price).toFixed(2)}</span>
          <Link to={`/products/${_id}`} className="text-xs font-semibold text-brand-700 transition-colors hover:text-brand-800 sm:hidden">
            Details &rarr;
          </Link>
        </div>
      </div>
    </article>
  )
}
