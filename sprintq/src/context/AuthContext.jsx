import { useMemo, useState } from 'react'
import { athletes, demoUsers } from '../data/mockData.js'
import AuthContext from './authContext.js'
const USER_KEY = 'sprintq_user'
const REGISTERED_USERS_KEY = 'sprintq_registered_users'

function readStoredUser() {
  try {
    const stored = localStorage.getItem(USER_KEY)
    return stored ? JSON.parse(stored) : null
  } catch {
    return null
  }
}

function readRegisteredUsers() {
  try {
    return JSON.parse(localStorage.getItem(REGISTERED_USERS_KEY) || '[]')
  } catch {
    return []
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)

  const value = useMemo(() => ({
    user,
    login(email, password) {
      const users = [...demoUsers, ...readRegisteredUsers()]
      const matched = users.find((account) =>
        account.email.toLowerCase() === email.trim().toLowerCase()
        && account.password === password,
      )
      if (!matched) throw new Error('Email or password is incorrect.')
      const sessionUser = { ...matched }
      delete sessionUser.password
      localStorage.setItem(USER_KEY, JSON.stringify(sessionUser))
      setUser(sessionUser)
      return sessionUser
    },
    register(details) {
      const registered = readRegisteredUsers()
      const allUsers = [...demoUsers, ...registered]
      if (allUsers.some((account) => account.email.toLowerCase() === details.email.toLowerCase())) {
        throw new Error('An account with this email already exists.')
      }
      const newUser = {
        ...details,
        role: details.year === '4th year' ? 'Captain' : details.role,
        id: `SQ-${String(athletes.length + registered.length + 1).padStart(3, '0')}`,
        initials: details.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
        color: 'mint',
      }
      localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...registered, newUser]))
      const sessionUser = { ...newUser }
      delete sessionUser.password
      localStorage.setItem(USER_KEY, JSON.stringify(sessionUser))
      setUser(sessionUser)
      return sessionUser
    },
    logout() {
      localStorage.removeItem(USER_KEY)
      setUser(null)
    },
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
