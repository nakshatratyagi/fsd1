// Keeps track of who is logged in. Any page can call useAuth() to get this information.
import {createContext, useContext, useEffect, useState} from 'react'
import {api, getToken, setToken} from './api'

const AuthContext = createContext()
export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({children}) {
  const [profile, setProfile] = useState(null)   // the logged-in user (null = nobody)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')     // small popup message

  function showMessage(text) {
    setMessage(text)
    setTimeout(() => setMessage(''), 3000)
  }

  // When the app starts: if we have a saved token, ask the server who we are
  useEffect(() => {
    async function checkLogin() {
      if (getToken()) {
        try {
          setProfile(await api('/auth/me'))
        } catch (error) {
          setToken(null)
        }
      }
      setLoading(false)
    }
    checkLogin()
  }, [])

  async function login(email, password) {
    const data = await api('/auth/login', 'POST', {email, password})
    setToken(data.token)
    setProfile(data.user)
  }
  async function register(full_name, email, password) {
    const data = await api('/auth/register', 'POST', {full_name, email, password})
    setToken(data.token)
    setProfile(data.user)
  }
  function logout() {
    setToken(null)
    setProfile(null)
  }
  async function reloadProfile() {
    setProfile(await api('/auth/me'))
  }

  return (
    <AuthContext.Provider value={{profile, loading, login, register, logout, showMessage, reloadProfile}}>
      {children}
      {message && <div className="toast">{message}</div>}
    </AuthContext.Provider>
  )
}
