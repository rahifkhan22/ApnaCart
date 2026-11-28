import { Link } from 'react-router-dom'

export function buttonStyles({ variant = 'primary', size = 'md', fullWidth = false } = {}) {
  const variants = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-card',
    dark: 'bg-ink-950 text-white hover:bg-ink-800 shadow-card',
    secondary: 'border border-ink-200 bg-white text-ink-900 hover:border-ink-300 hover:bg-ink-100',
    ghost: 'text-ink-700 hover:bg-ink-100',
    danger: 'bg-red-600 text-white hover:bg-red-700 shadow-card',
  }

  const sizes = {
    sm: 'h-9 px-3 text-xs',
    md: 'h-11 px-4 text-sm',
    lg: 'h-14 px-5 text-sm',
  }

  return [
    'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-[background-color,border-color,color,transform,box-shadow] duration-200 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
    variants[variant] || variants.primary,
    sizes[size] || sizes.md,
    fullWidth ? 'w-full' : '',
  ].join(' ')
}

export function Button({ variant, size, fullWidth, loading = false, className = '', children, disabled, ...props }) {
  return (
    <button
      type={props.type || 'button'}
      className={`${buttonStyles({ variant, size, fullWidth })} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
      {children}
    </button>
  )
}

export function LinkButton({ to, variant, size, fullWidth, className = '', children, ...props }) {
  return (
    <Link to={to} className={`${buttonStyles({ variant, size, fullWidth })} ${className}`} {...props}>
      {children}
    </Link>
  )
}

export default Button
