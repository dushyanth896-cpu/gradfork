import { useEffect, useRef, useState } from 'react'
import { checkResumeFile, deleteResume, downloadResume, getMyResume, uploadResume } from '../services/fileService.js'
import ConfirmModal from './ConfirmModal.jsx'

function formatSize(bytes) {
  return bytes >= 1024 * 1024 ? (bytes / (1024 * 1024)).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB'
}

// Upload / view / download / delete the student's own PDF resume.
function ResumeUpload() {
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    getMyResume()
      .then((data) => {
        setResume(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  function handleFile(e) {
    const file = e.target.files[0]
    setError('')
    setSuccess('')
    const problem = checkResumeFile(file)
    if (problem) {
      setError(problem)
      e.target.value = ''
      return
    }
    setBusy(true)
    uploadResume(file)
      .then((saved) => {
        setResume(saved)
        setSuccess('Resume uploaded.')
        setBusy(false)
        if (inputRef.current) {
          inputRef.current.value = ''
        }
      })
      .catch((err) => {
        setError(err.message)
        setBusy(false)
      })
  }

  function handleOpen(inline) {
    setError('')
    downloadResume(resume.id, resume.originalName, inline).catch((err) => setError(err.message))
  }

  function handleDelete() {
    setBusy(true)
    deleteResume(resume.id)
      .then(() => {
        setResume(null)
        setSuccess('Resume deleted.')
        setBusy(false)
        setConfirmDelete(false)
      })
      .catch((err) => {
        setError(err.message)
        setBusy(false)
        setConfirmDelete(false)
      })
  }

  return (
    <div className="card gf-card">
      <div className="card-body">
        <h2 className="h5">Resume (PDF)</h2>
        <p className="text-secondary small">
          Optional. Only you can see your resume. PDF only, up to 2 MB. Uploading a new file replaces the old one.
        </p>

        {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
        {success && <div className="alert alert-success py-2" role="status">{success}</div>}

        {loading ? (
          <p className="text-secondary">Loading...</p>
        ) : (
          <>
            {resume ? (
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 border rounded p-2 mb-3">
                <div>
                  <strong>{resume.originalName}</strong>
                  <div className="small text-secondary">
                    {formatSize(resume.sizeBytes)} &middot; uploaded {String(resume.uploadedAt).slice(0, 10)}
                  </div>
                </div>
                <div className="d-flex gap-1">
                  <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleOpen(true)}>View</button>
                  <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleOpen(false)}>Download</button>
                  <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => setConfirmDelete(true)}>Delete</button>
                </div>
              </div>
            ) : (
              <p className="text-secondary">No resume uploaded yet.</p>
            )}

            <label className="form-label" htmlFor="resumeFile">{resume ? 'Replace resume' : 'Upload resume'}</label>
            <input
              id="resumeFile"
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="form-control"
              disabled={busy}
              onChange={handleFile}
            />
            {busy && <div className="form-text">Working...</div>}
          </>
        )}
      </div>

      <ConfirmModal
        show={confirmDelete}
        title="Delete your resume?"
        text="The uploaded PDF will be removed from the server."
        busy={busy}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}

export default ResumeUpload
