import { createContext, useState, useEffect } from 'react'
import { getMe, loginUser, registerUser, logoutUser } from '../api/auth.api'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  function refreshUser() {
    return getMe()
      .then((data) => {
        setUser(data.user)
      })
      .catch(() => {
        setUser(null)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  useEffect(() => {
    refreshUser()
  }, [])

  async function login(credentials) {
    const data = await loginUser(credentials)
    setUser(data.user)
    return data
  }

  async function register(userData) {
    const data = await registerUser(userData)
    setUser(data.user)
    return data
  }

  async function logout() {
    await logoutUser()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}
