// All backend calls go through these small functions (Fetch API + promises).
// Every request automatically carries "Authorization: Bearer <token>" when the student is logged in.
import { getToken } from './authStorage.js'

const DEFAULT_URL = 'http://localhost:8080/api'

// The address comes from public/config.js (window.GRADFORK_CONFIG), so it can change without rebuilding.
export function getApiUrl() {
  const config = typeof window !== 'undefined' ? window.GRADFORK_CONFIG : null
  return (config && config.apiUrl) || DEFAULT_URL
}

// The AuthContext registers a function here. It is called when the server says "401 not logged in".
let unauthorizedHandler = null
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

function authHeaders(extra) {
  const headers = { ...(extra || {}) }
  const token = getToken()
  if (token) {
    headers.Authorization = 'Bearer ' + token
  }
  return headers
}

// Reads the response. If the server sent an error, throw it with the server's message.
function handleResponse(response, path) {
  if (response.ok) {
    if (response.status === 204) {
      return null // DELETE / "nothing found" returns no body
    }
    return response.json()
  }
  return response
    .json()
    .catch(() => ({}))
    .then((error) => {
      // 401 on a normal page = the token expired or is invalid. (Login itself uses /auth/..., so it is excluded.)
      if (response.status === 401 && !path.startsWith('/auth/') && unauthorizedHandler) {
        unauthorizedHandler()
      }
      const err = new Error(error.message || 'Request failed (' + response.status + ')')
      err.status = response.status
      throw err
    })
}

function networkMessage(error) {
  // fetch() fails with a TypeError when the backend cannot be reached
  if (error instanceof TypeError) {
    return new Error('Cannot connect to the backend. Is the server running?')
  }
  return error
}

function request(path, options) {
  const opts = options || {}
  return fetch(getApiUrl() + path, { ...opts, headers: authHeaders(opts.headers) })
    .then((response) => handleResponse(response, path))
    .catch((error) => {
      throw networkMessage(error)
    })
}

const JSON_HEADERS = { 'Content-Type': 'application/json' }

export function getAll(path) {
  return request(path)
}

export function addItem(path, data) {
  return request(path, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(data) })
}

export function updateItem(path, id, data) {
  return request(path + '/' + id, { method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify(data) })
}

export function putData(path, data) {
  return request(path, { method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify(data) })
}

export function postData(path, data) {
  return request(path, { method: 'POST', headers: JSON_HEADERS, body: data === undefined ? undefined : JSON.stringify(data) })
}

export function deleteItem(path, id) {
  return request(path + '/' + id, { method: 'DELETE' })
}

// Upload a file as multipart/form-data. The browser sets the Content-Type (with the boundary) itself.
export function uploadFile(path, file) {
  const form = new FormData()
  form.append('file', file)
  return request(path, { method: 'POST', body: form })
}

// Download a protected file. A normal <a href> cannot send the Authorization header,
// so we fetch the bytes with the token and give the browser a temporary link to them.
export function fetchBlob(path) {
  return fetch(getApiUrl() + path, { headers: authHeaders() })
    .then((response) => {
      if (!response.ok) {
        return handleResponse(response, path)
      }
      return response.blob()
    })
    .catch((error) => {
      throw networkMessage(error)
    })
}
