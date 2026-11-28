export default function QuantityStepper({ value, onChange, min = 1, max = Infinity, disabled = false, label = 'Quantity' }) {
  const canDecrease = !disabled && value > min
  const canIncrease = !disabled && value < max

  return (
    <div className="inline-flex h-11 items-center rounded-md border border-ink-200 bg-white" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={!canDecrease}
        className="flex h-full w-11 items-center justify-center rounded-l-md text-ink-700 transition-colors hover:bg-ink-100 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label={`Decrease ${label}`}
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
          <path strokeLinecap="round" d="M5 12h14" />
        </svg>
      </button>
      <span className="w-10 text-center text-sm font-semibold tabular-nums text-ink-900" aria-live="polite">{value}</span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={!canIncrease}
        className="flex h-full w-11 items-center justify-center rounded-r-md text-ink-700 transition-colors hover:bg-ink-100 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label={`Increase ${label}`}
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
          <path strokeLinecap="round" d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  )
}

export { QuantityStepper }
