import { useContext } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { Spinner } from './ui'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const auth = useContext(AuthContext)
  const user = auth ? auth.user : null
  const isLoading = auth ? auth.isLoading : false
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="flex flex-col items-center gap-3 text-center">
          <Spinner size="lg" />
          <p className="text-sm font-medium text-ink-500">Checking authentication...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}
