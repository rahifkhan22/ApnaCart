import { useState } from 'react'

export default function ProductImage({ src, alt, className = '', wrapperClassName = '' }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const hasError = Boolean(src && failedSrc === src)

  return (
    <div className={`relative overflow-hidden bg-ink-100 ${wrapperClassName}`}>
      {src && !hasError ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} className={`h-full w-full object-cover ${className}`} />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink-500">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="8.5" cy="9.5" r="1.5" />
            <path strokeLinecap="round" strokeLinejoin="round" d="m4 18 5-5 4 4 3-3 4 4" />
          </svg>
          <span className="text-xs font-medium">Image unavailable</span>
        </div>
      )}
    </div>
  )
}

export { ProductImage }
