// Talks to our Express server. Every request sends the login token if we have one.
const API = import.meta.env.VITE_API_URL
export const isConfigured = Boolean(API)

export function getToken() {
  return localStorage.getItem('token')
}
export function setToken(token) {
  if (token) localStorage.setItem('token', token)
  else localStorage.removeItem('token')
}

// api('/opportunities')                      -> GET
// api('/applications', 'POST', {some: data}) -> POST with data
export async function api(path, method = 'GET', body) {
  const headers = {'Content-Type': 'application/json'}
  if (getToken()) headers.Authorization = 'Bearer ' + getToken()
  const response = await fetch(API + '/api' + path, {
    method: method,
    headers: headers,
    body: body ? JSON.stringify(body) : undefined
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'Something went wrong')
  return data
}
