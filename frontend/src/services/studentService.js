import { getAll, putData } from './api.js'

export function getMyProfile() {
  return getAll('/students/me')
}

export function saveMyProfile(data) {
  return putData('/students/me', data)
}
