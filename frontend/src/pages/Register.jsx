import { useState, useContext, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { Alert, Badge, Button, Field } from '../components/ui'

export default function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null
  const isLoading = auth ? auth.isLoading : false
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoading && user) {
      navigate('/', { replace: true })
    }
  }, [user, isLoading, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setErrorMessage('')

    const trimmedUsername = username.trim()
    const trimmedEmail = email.trim()

    if (!trimmedUsername) {
      setErrorMessage('Please enter a username.')
      return
    }
    if (trimmedUsername.length < 3) {
      setErrorMessage('Username must be at least 3 characters.')
      return
    }
    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.')
      return
    }
    if (!password) {
      setErrorMessage('Please enter a password.')
      return
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.')
      return
    }

    try {
      setIsSubmitting(true)
      if (auth?.register) {
        await auth.register({
          username: trimmedUsername,
          email: trimmedEmail,
          password,
        })
      }
      navigate('/', { replace: true })
    } catch (err) {
      const serverMessage = err.response?.data?.message || 'Failed to register account. Please try again.'
      setErrorMessage(serverMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-canvas px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="w-full max-w-xl">
        <div className="mb-5 flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex h-11 items-center gap-2 text-sm font-medium text-ink-500 transition-colors hover:text-ink-950">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0 7-7m-7 7h18" />
            </svg>
            Back to shop
          </Link>
          <Badge tone="neutral">ApnaCart</Badge>
        </div>

        <div className="overflow-hidden rounded-xl border border-ink-200 bg-white shadow-panel">
          <div className="h-1 w-full bg-gradient-to-r from-ink-950 via-brand-600 to-ink-950" />

          <div className="p-6 sm:p-10">
            <div className="mb-8">
              <Badge tone="brand">Join ApnaCart</Badge>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink-950">Create your account</h1>
              <p className="mt-2 text-sm text-ink-500">Join ApnaCart and start exploring our collection.</p>
            </div>

            {errorMessage && <Alert tone="danger" title="Registration failed" message={errorMessage} className="mb-6" />}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <Field label="Username" htmlFor="reg-username">
                <input
                  id="reg-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. alex_streetwear"
                  required
                  disabled={isSubmitting}
                  className="h-12 w-full rounded-md border border-ink-200 bg-white px-4 text-sm text-ink-900 placeholder:text-ink-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-ink-100"
                />
              </Field>

              <Field label="Email address" htmlFor="reg-email">
                <input
                  id="reg-email"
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

              <Field label="Password" htmlFor="reg-password" hint="Minimum 6 characters">
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a secure password"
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
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.243 4.243M9.88 9.88l-3.29-3.29m7.53 7.53 3.29 3.29" />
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

              <Field label="Confirm password" htmlFor="reg-confirm-password">
                <div className="relative">
                  <input
                    id="reg-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat your password"
                    required
                    disabled={isSubmitting}
                    className="h-12 w-full rounded-md border border-ink-200 bg-white pl-4 pr-12 text-sm text-ink-900 placeholder:text-ink-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-ink-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900"
                    aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                      {showConfirmPassword ? (
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.243 4.243M9.88 9.88l-3.29-3.29m7.53 7.53 3.29 3.29" />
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
                {isSubmitting ? 'Creating account...' : 'Register account'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-ink-950 underline underline-offset-4 transition-colors hover:text-brand-700">
                Sign in
              </Link>
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-ink-200 bg-ink-50 px-6 py-4 text-xs text-ink-500 sm:px-10">
            <span>Simple &amp; secure checkout</span>
            <span>ApnaCart</span>
          </div>
        </div>
      </div>
    </div>
  )
}
