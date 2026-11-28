import { useState, useContext, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { Alert, Badge, Button, Field } from '../components/ui'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null
  const isLoading = auth ? auth.isLoading : false
  const navigate = useNavigate()
  const location = useLocation()

  const destination = location.state?.from?.pathname || '/'

  useEffect(() => {
    if (!isLoading && user) {
      navigate(destination, { replace: true })
    }
  }, [user, isLoading, navigate, destination])

  async function handleSubmit(e) {
    e.preventDefault()
    setErrorMessage('')

    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.')
      return
    }
    if (!password) {
      setErrorMessage('Please enter your password.')
      return
    }

    try {
      setIsSubmitting(true)
      if (auth?.login) {
        await auth.login({ email: trimmedEmail, password })
      }
      navigate(destination, { replace: true })
    } catch (err) {
      const serverMessage = err.response?.data?.message || 'Failed to log in. Please check your credentials.'
      setErrorMessage(serverMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-canvas px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-xl border border-ink-200 bg-white shadow-panel lg:grid-cols-12">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-ink-950 p-10 text-white lg:col-span-5 lg:flex">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-ink-950" />
          <div className="relative z-10">
            <div className="flex items-center gap-2">
              <Badge tone="brand">ApnaCart</Badge>
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink-400">Streetwear</span>
            </div>
            <h2 className="mt-8 text-3xl font-semibold tracking-tight">Apna<span className="text-brand-500">Cart</span> Store</h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-300">
              Discover quality streetwear, graphic tees, hoodies, and artist-designed apparel.
            </p>
          </div>
          <div className="relative z-10 mt-16 rounded-lg border border-ink-800 bg-ink-900/70 p-4">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-ink-300">
              <span>Account access</span>
              <span className="text-brand-400">Ready</span>
            </div>
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-ink-800">
              <div className="h-full w-full rounded-full bg-brand-500" />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-ink-400">
              <span>Orders &amp; profile</span>
              <span>Customer portal</span>
            </div>
          </div>
          <div className="relative z-10 mt-8 flex items-center justify-between text-xs text-ink-500">
            <span>Independent artists</span>
            <span>&copy; ApnaCart</span>
          </div>
        </div>

        <div className="flex flex-col p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="inline-flex h-11 items-center gap-2 text-sm font-medium text-ink-500 transition-colors hover:text-ink-950">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0 7-7m-7 7h18" />
              </svg>
              Back to shop
            </Link>
            <Badge tone="neutral">Account sign in</Badge>
          </div>

          <div className="mt-10">
            <h1 className="text-3xl font-semibold tracking-tight text-ink-950">Welcome back</h1>
            <p className="mt-2 text-sm text-ink-500">Sign in to manage your account and orders.</p>
          </div>

          {errorMessage && <Alert tone="danger" title="Sign in failed" message={errorMessage} className="mt-6" />}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <Field label="Email address" htmlFor="email-input">
              <input
                id="email-input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                required
                disabled={isSubmitting}
                className="h-12 w-full rounded-md border border-ink-200 bg-white px-4 text-sm text-ink-900 placeholder:text-ink-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-ink-100"
              />
            </Field>

            <Field label="Password" htmlFor="password-input">
              <div className="relative">
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={isSubmitting}
                  className="h-12 w-full rounded-md border border-ink-200 bg-white pl-4 pr-12 text-sm text-ink-900 placeholder:text-ink-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-ink-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    {showPassword ? (
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.243 4.243M9.88 9.88l-3.29-3.29m7.53 7.53 3.29 3.29M9.88 9.88A10.05 10.05 0 0 1 12 9.5c4.48 0 8.27 2.94 9.54 7a9.97 9.97 0 0 1-1.56 3.03" />
                    ) : (
                      <>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.46 12C3.73 7.94 7.52 5 12 5c4.48 0 8.27 2.94 9.54 7-1.27 4.06-5.06 7-9.54 7-4.48 0-8.27-2.94-9.54-7Z" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
            </Field>

            <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
              {isSubmitting ? 'Logging in...' : 'Log in'}
              {!isSubmitting && (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-ink-950 underline underline-offset-4 transition-colors hover:text-brand-700">
              Create an account
            </Link>
          </p>

          <div className="mt-10 flex items-center justify-center gap-2 border-t border-ink-200 pt-6 text-xs text-ink-500">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2Zm10-10V7a4 4 0 0 0-8 0v4h8Z" />
            </svg>
            ApnaCart official store
          </div>
        </div>
      </div>
    </div>
  )
}
