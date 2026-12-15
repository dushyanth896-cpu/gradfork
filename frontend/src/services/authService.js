import { postData } from './api.js'

export function registerUser(data) {
  return postData('/auth/register', data)
}

export function loginUser(email, password) {
  return postData('/auth/login', { email: email, password: password })
}
