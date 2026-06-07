import React, { createContext, useState, useEffect, useContext } from 'react'
import api, { setAuthToken } from '../api'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ct_user'))
    } catch {
      return null
    }
  })
  const [token, setToken] = useState(() => localStorage.getItem('ct_token'))

  useEffect(() => {
    setAuthToken(token)
  }, [token])

  async function login(username, password) {
    const resp = await api.post('/auth/login', { username, password })
    const { token, user } = resp.data
    // Ensure axios has the Authorization header immediately to avoid race conditions
    setAuthToken(token)
    setUser(user)
    setToken(token)
    localStorage.setItem('ct_user', JSON.stringify(user))
    localStorage.setItem('ct_token', token)
    return user
  }

  function logout() {
    setUser(null)
    setToken(null)
    localStorage.removeItem('ct_user')
    localStorage.removeItem('ct_token')
    setAuthToken(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
