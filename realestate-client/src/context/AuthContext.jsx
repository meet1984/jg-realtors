import { useCallback, useEffect, useMemo, useState } from 'react'
import { authApi } from '../services/adminApi'
import { AuthContext } from './useAuth'
import { useSiteMode } from './useSiteMode'

export function AuthProvider({ children }) {
  const { backendReachable, checking } = useSiteMode()
  const [admin, setAdmin] = useState(null)
  const [checkedBackend, setCheckedBackend] = useState(false)

  const refresh = useCallback(async () => {
    if (!backendReachable) {
      setAdmin(null)
      setCheckedBackend(true)
      return
    }
    try {
      const res = await authApi.me()
      setAdmin(res?.data?.admin || null)
    } catch {
      setAdmin(null)
    } finally {
      setCheckedBackend(true)
    }
  }, [backendReachable])

  useEffect(() => {
    if (checking || !backendReachable) return undefined
    let active = true
    authApi
      .me()
      .then((res) => {
        if (active) setAdmin(res?.data?.admin || null)
      })
      .catch(() => {
        if (active) setAdmin(null)
      })
      .finally(() => {
        if (active) setCheckedBackend(true)
      })
    return () => {
      active = false
    }
  }, [checking, backendReachable])

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials)
    const loggedIn = res?.data?.admin || null
    setAdmin(loggedIn)
    setCheckedBackend(true)
    return loggedIn
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setAdmin(null)
    }
  }, [])

  const loading = checking || (backendReachable && !checkedBackend)

  const value = useMemo(
    () => ({ admin, loading, login, logout, refresh }),
    [admin, loading, login, logout, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
