export default function Spinner({ className = '', label = 'Loading' }) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm text-ink-500 ${className}`} role="status">
      <span className="h-5 w-5 border-2 border-ink-200 border-t-brand-600 rounded-full animate-spin" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  )
}

export { Spinner }
