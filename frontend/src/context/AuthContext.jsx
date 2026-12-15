import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { loginUser } from '../services/authService.js'
import { setUnauthorizedHandler } from '../services/api.js'
import { clearAuth, loadAuth, saveAuth } from '../services/authStorage.js'

// Context = a way to share "who is logged in" with every page without passing props down.
// (Redux is not needed for this small amount of shared state.)
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => loadAuth())
  const [notice, setNotice] = useState('')

  const logout = useCallback(() => {
    clearAuth()
    setAuth(null)
  }, [])

  // If any request gets "401", the token has expired: log out and tell the student why.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearAuth()
      setAuth(null)
      setNotice('Your session has expired. Please log in again.')
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  const login = useCallback((email, password) => {
    return loginUser(email, password).then((response) => {
      const saved = {
        token: response.token,
        user: { id: response.userId, fullName: response.fullName, email: response.email },
      }
      saveAuth(saved)
      setAuth(saved)
      setNotice('')
      return saved.user
    })
  }, [])

  const value = useMemo(
    () => ({
      user: auth ? auth.user : null,
      isAuthenticated: auth !== null,
      login: login,
      logout: logout,
      notice: notice,
      clearNotice: () => setNotice(''),
    }),
    [auth, login, logout, notice]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return value
}
