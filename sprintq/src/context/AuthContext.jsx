import { useEffect, useMemo, useState } from 'react'
import { authApi, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../services/api.js'
import { mapUser } from '../utils/mappers.js'
import AuthContext from './authContext.js'

function readStoredUser() {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    const stored = localStorage.getItem(USER_STORAGE_KEY)
    if (!token || !stored) return null
    return mapUser(JSON.parse(stored))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [authLoading, setAuthLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)))

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!token) return

    let active = true
    authApi
      .getMe()
      .then((data) => {
        if (!active) return
        const mapped = mapUser(data.user)
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mapped))
        setUser(mapped)
      })
      .catch(() => {
        if (!active) return
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        localStorage.removeItem(USER_STORAGE_KEY)
        setUser(null)
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      authLoading,
      async login(email, password) {
        const data = await authApi.login({
          email: email.trim(),
          password,
        })
        const sessionUser = mapUser(data.user)
        localStorage.setItem(TOKEN_STORAGE_KEY, data.token)
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(sessionUser))
        setUser(sessionUser)
        return sessionUser
      },
      async register(details) {
        const payload = {
          name: details.name,
          email: details.email,
          password: details.password,
          eventCategories: details.eventCategories || (details.event ? [details.event] : []),
          yearOfStudy: details.yearOfStudy || details.year,
          group: details.group || 'Senior',
        }
        const data = await authApi.register(payload)
        const sessionUser = mapUser(data.user)
        localStorage.setItem(TOKEN_STORAGE_KEY, data.token)
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(sessionUser))
        setUser(sessionUser)
        return sessionUser
      },
      updateSessionUser(updatedUser) {
        const mapped = mapUser(updatedUser)
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mapped))
        setUser(mapped)
        return mapped
      },
      logout() {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        localStorage.removeItem(USER_STORAGE_KEY)
        setUser(null)
      },
    }),
    [user, authLoading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
