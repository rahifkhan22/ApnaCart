export default function EmptyState({ icon, title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-ink-200 bg-white px-6 py-16 text-center ${className}`}>
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-ink-100 text-ink-500">
        {icon || (
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12l-1.2 13H7.2L6 7Zm3 0V5a3 3 0 0 1 6 0v2" />
          </svg>
        )}
      </div>
      <h3 className="text-lg font-semibold tracking-tight text-ink-900">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export { EmptyState }
