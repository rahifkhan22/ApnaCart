import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { Alert, Badge, Button, PageHeader } from '../components/ui'

export default function Profile() {
  const navigate = useNavigate()
  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null

  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleLogout() {
    setErrorMessage('')
    setIsLoggingOut(true)

    try {
      await auth.logout()
      navigate('/', { replace: true })
    } catch {
      setErrorMessage('Failed to log out. Please try again.')
      setIsLoggingOut(false)
    }
  }

  if (!user) return null

  return (
    <div className="flex-1 bg-canvas py-8 sm:py-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <PageHeader eyebrow="Account" title="Your profile" description="Manage your ApnaCart account details." />

        <div className="mt-8 overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card">
          <div className="flex items-center gap-4 border-b border-ink-200 px-5 py-6 sm:px-6">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink-950 text-2xl font-semibold uppercase text-white">
              {user.username ? user.username.charAt(0) : 'U'}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-xl font-semibold tracking-tight text-ink-950">{user.username}</h2>
              <p className="truncate text-sm text-ink-500">{user.email}</p>
            </div>
          </div>

          <div className="space-y-5 px-5 py-5 sm:px-6">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-500">Username</p>
              <p className="text-sm font-medium text-ink-900">{user.username}</p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-500">Email</p>
              <p className="text-sm font-medium text-ink-900">{user.email}</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-500">Account role</p>
              <Badge tone={user.role === 'admin' ? 'warning' : 'neutral'}>{user.role || 'Customer'}</Badge>
            </div>
          </div>

          {errorMessage && <Alert tone="danger" title="Sign out failed" message={errorMessage} className="mx-5 mb-4 sm:mx-6" />}

          <div className="border-t border-ink-200 bg-ink-50 px-5 py-5 sm:px-6">
            <Button variant="dark" onClick={handleLogout} loading={isLoggingOut}>
              {!isLoggingOut && (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0-4-4m4 4H7m6 4v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1" />
                </svg>
              )}
              {isLoggingOut ? 'Signing out...' : 'Sign out'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
