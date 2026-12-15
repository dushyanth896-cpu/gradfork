// Where the login (JWT + basic user info) is kept in the browser.
//
// Trade-off to explain in the viva: localStorage is easy and survives a page refresh, but any JavaScript
// that runs on the page (for example through an XSS bug) can read it. An HttpOnly cookie cannot be read by
// JavaScript, so it is safer, but it needs extra work (CSRF protection, cookie settings). GradFork uses
// localStorage to keep the project simple and avoids XSS by never rendering HTML from the server or the AI.
const KEY = 'gradforkAuth'

export function saveAuth(auth) {
  try {
    localStorage.setItem(KEY, JSON.stringify(auth))
  } catch (e) {
    // storage not available: the login only lasts until the page is refreshed
  }
}

export function loadAuth() {
  try {
    const text = localStorage.getItem(KEY)
    if (!text) {
      return null
    }
    const auth = JSON.parse(text)
    if (!auth || !auth.token || isExpired(auth.token)) {
      clearAuth()
      return null
    }
    return auth
  } catch (e) {
    return null
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(KEY)
  } catch (e) {
    // ignore
  }
}

export function getToken() {
  const auth = loadAuth()
  return auth ? auth.token : null
}

// Reads the "exp" time inside the token only to avoid showing a screen that will fail.
// The server always checks the token again; this is just a convenience.
export function isExpired(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = JSON.parse(atob(payload))
    return typeof json.exp === 'number' && json.exp * 1000 <= Date.now()
  } catch (e) {
    return true
  }
}
