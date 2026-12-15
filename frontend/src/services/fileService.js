import { getAll, uploadFile, deleteItem, fetchBlob } from './api.js'

export const MAX_RESUME_BYTES = 2 * 1024 * 1024

// Checks in the browser first (the server checks again, because browser checks can be bypassed).
export function checkResumeFile(file) {
  if (!file) {
    return 'Please choose a PDF file.'
  }
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    return 'Only PDF files are allowed.'
  }
  if (file.size > MAX_RESUME_BYTES) {
    return 'The file is too large. The maximum size is 2 MB.'
  }
  return ''
}

export function getMyResume() {
  return getAll('/files/my-resume') // null when no resume has been uploaded
}

export function uploadResume(file) {
  return uploadFile('/files/upload', file)
}

export function deleteResume(id) {
  return deleteItem('/files', id)
}

// Opens the resume in a new browser tab (inline) or saves it (download)
export function downloadResume(id, fileName, inline) {
  return fetchBlob('/files/' + id + '/download' + (inline ? '?inline=true' : '')).then((blob) => {
    const url = URL.createObjectURL(blob)
    if (inline) {
      window.open(url, '_blank', 'noopener')
    } else {
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      link.remove()
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000)
  })
}
