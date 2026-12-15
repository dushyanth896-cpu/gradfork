import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyProfile, saveMyProfile } from '../services/studentService.js'
import Loading from '../components/Loading.jsx'
import Message from '../components/Message.jsx'
import ResumeUpload from '../components/ResumeUpload.jsx'

export const QUALIFICATIONS = ['Diploma', "Bachelor's Degree", "Master's Degree", 'Other']
export const CAREER_PREFERENCES = ['Higher Studies', 'Government Jobs', 'Private Jobs', 'Not Sure']

const emptyForm = {
  name: '',
  email: '',
  department: '',
  qualification: '',
  graduationYear: '',
  cgpa: '',
  skills: '',
  preferredLocation: '',
  approximateBudget: '',
  careerPreference: 'Not Sure',
}

export function profileToForm(p) {
  return {
    name: p.name || '',
    email: p.email || '',
    department: p.department || '',
    qualification: p.qualification || '',
    graduationYear: p.graduationYear ?? '',
    cgpa: p.cgpa ?? '',
    skills: p.skills || '',
    preferredLocation: p.preferredLocation || '',
    approximateBudget: p.approximateBudget ?? '',
    careerPreference: p.careerPreference || 'Not Sure',
  }
}

export function validateProfile(form) {
  if (form.name.trim() === '') {
    return 'Name is required.'
  }
  if (form.department.trim() === '') {
    return 'Department is required.'
  }
  if (form.qualification === '') {
    return 'Please choose your highest qualification.'
  }
  if (form.graduationYear !== '' && (Number(form.graduationYear) < 2000 || Number(form.graduationYear) > 2100)) {
    return 'Graduation year must be between 2000 and 2100.'
  }
  if (form.cgpa === '') {
    return 'CGPA is required.'
  }
  if (Number(form.cgpa) < 0 || Number(form.cgpa) > 10) {
    return 'CGPA must be between 0 and 10.'
  }
  if (form.approximateBudget !== '' && Number(form.approximateBudget) < 0) {
    return 'Budget cannot be negative.'
  }
  return ''
}

function Profile() {
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    getMyProfile()
      .then((p) => {
        setForm(profileToForm(p))
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (saving) {
      return
    }
    setSuccess('')
    setError('')
    const problem = validateProfile(form)
    if (problem) {
      setFormError(problem)
      return
    }
    setFormError('')
    setSaving(true)
    saveMyProfile({
      name: form.name.trim(),
      department: form.department.trim(),
      qualification: form.qualification,
      graduationYear: form.graduationYear === '' ? null : Number(form.graduationYear),
      cgpa: Number(form.cgpa),
      skills: form.skills.trim(),
      preferredLocation: form.preferredLocation.trim(),
      approximateBudget: form.approximateBudget === '' ? null : Number(form.approximateBudget),
      careerPreference: form.careerPreference,
    })
      .then((saved) => {
        setForm(profileToForm(saved))
        setSuccess('Profile saved.')
        setSaving(false)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      })
      .catch((err) => {
        setFormError(err.message)
        setSaving(false)
      })
  }

  if (loading) {
    return <Loading />
  }

  return (
    <div className="container-xl py-4">
      <h1 className="h2 mb-1">My Profile</h1>
      <p className="text-secondary">Your comparison and AI suggestions are based on this information.</p>

      <Message success={success} error={error} onClose={() => setSuccess('')} />

      <div className="row g-4">
        <div className="col-lg-8">
          <form className="card gf-card" onSubmit={handleSubmit} noValidate>
            <div className="card-body">
              {formError && <div className="alert alert-danger py-2" role="alert">{formError}</div>}
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="name">Name <span className="text-danger">*</span></label>
                  <input id="name" name="name" className="form-control" value={form.name} onChange={handleChange} autoFocus />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="email">Email</label>
                  <input id="email" name="email" className="form-control" value={form.email} readOnly />
                  <div className="form-text">This is your login email and cannot be changed here.</div>
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="department">Department <span className="text-danger">*</span></label>
                  <input id="department" name="department" className="form-control" value={form.department} onChange={handleChange} placeholder="e.g. Computer Science" />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="qualification">Highest qualification <span className="text-danger">*</span></label>
                  <select id="qualification" name="qualification" className="form-select" value={form.qualification} onChange={handleChange}>
                    <option value="">-- Choose --</option>
                    {QUALIFICATIONS.map((q) => (
                      <option key={q} value={q}>{q}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="graduationYear">Graduation year</label>
                  <input id="graduationYear" name="graduationYear" type="number" className="form-control" value={form.graduationYear} onChange={handleChange} placeholder="e.g. 2028" />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="cgpa">CGPA (out of 10) <span className="text-danger">*</span></label>
                  <input id="cgpa" name="cgpa" type="number" step="0.01" className="form-control" value={form.cgpa} onChange={handleChange} />
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor="skills">Skills</label>
                  <input id="skills" name="skills" className="form-control" value={form.skills} onChange={handleChange} placeholder="Java, SQL, React" />
                  <div className="form-text">Separate skills with commas.</div>
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="preferredLocation">Preferred location</label>
                  <input id="preferredLocation" name="preferredLocation" className="form-control" value={form.preferredLocation} onChange={handleChange} placeholder="e.g. Chennai" />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="approximateBudget">Approximate budget (INR per year)</label>
                  <input id="approximateBudget" name="approximateBudget" type="number" className="form-control" value={form.approximateBudget} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="careerPreference">Preferred career path</label>
                  <select id="careerPreference" name="careerPreference" className="form-select" value={form.careerPreference} onChange={handleChange}>
                    {CAREER_PREFERENCES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-4 d-flex gap-2">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save profile'}
                </button>
                <Link to="/comparison" className="btn btn-outline-primary">Go to comparison</Link>
              </div>
            </div>
          </form>
        </div>
        <div className="col-lg-4">
          <ResumeUpload />
        </div>
      </div>
    </div>
  )
}

export default Profile
