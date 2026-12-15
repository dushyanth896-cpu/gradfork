import { useEffect, useState } from 'react'
import { getAll, addItem, updateItem, deleteItem } from '../services/api.js'
import Message from './Message.jsx'
import Loading from './Loading.jsx'
import ExternalLink from './ExternalLink.jsx'
import ConfirmModal from './ConfirmModal.jsx'

// One reusable page for Higher Studies, Government Jobs and Private Jobs.
// Each page only passes a "config" (its URL, form fields and table columns), so the CRUD code is written once.
function OpportunityManager({ config }) {
  const emptyForm = {}
  config.fields.forEach((f) => {
    emptyForm[f.name] = ''
  })

  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [toDelete, setToDelete] = useState(null)

  function loadItems() {
    getAll(config.path)
      .then((data) => {
        setItems(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    loadItems()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function openAdd() {
    setSuccess('')
    setError('')
    setEditId(null)
    setForm(emptyForm)
    setFormError('')
    setShowForm(true)
  }

  function openEdit(item) {
    setSuccess('')
    setError('')
    setEditId(item.id)
    const values = {}
    config.fields.forEach((f) => {
      values[f.name] = item[f.name] === null || item[f.name] === undefined ? '' : item[f.name]
    })
    setForm(values)
    setFormError('')
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditId(null)
    setForm(emptyForm)
    setFormError('')
  }

  // simple checks before the form is sent (the backend checks again)
  function validate() {
    for (const f of config.fields) {
      const value = String(form[f.name]).trim()
      if (f.required && value === '') {
        return f.label + ' is required.'
      }
      if (f.type === 'number' && value !== '') {
        const n = Number(value)
        if (Number.isNaN(n) || (f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) {
          return f.label + ' must be a number' + (f.max !== undefined ? ' between ' + f.min + ' and ' + f.max : ' of at least ' + f.min) + '.'
        }
      }
      if (f.type === 'url' && value !== '' && !/^https?:\/\//i.test(value)) {
        return f.label + ' must start with http:// or https://'
      }
    }
    return ''
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (saving) {
      return
    }
    const problem = validate()
    if (problem) {
      setFormError(problem)
      return
    }
    setFormError('')

    const data = {}
    config.fields.forEach((f) => {
      const value = typeof form[f.name] === 'string' ? form[f.name].trim() : form[f.name]
      if (f.type === 'number') {
        data[f.name] = value === '' ? 0 : Number(value)
      } else if (f.type === 'date') {
        data[f.name] = value === '' ? null : value
      } else {
        data[f.name] = value
      }
    })

    setSaving(true)
    const request = editId === null ? addItem(config.path, data) : updateItem(config.path, editId, data)
    request
      .then(() => {
        setSuccess(config.singular + (editId === null ? ' added successfully' : ' updated successfully'))
        setSaving(false)
        closeForm()
        loadItems()
      })
      .catch((err) => {
        setFormError(err.message)
        setSaving(false)
      })
  }

  function confirmDelete() {
    setSaving(true)
    deleteItem(config.path, toDelete.id)
      .then(() => {
        setSuccess(config.singular + ' deleted')
        setSaving(false)
        setToDelete(null)
        loadItems()
      })
      .catch((err) => {
        setError(err.message)
        setSaving(false)
        setToDelete(null)
      })
  }

  const filtered = items.filter((item) => {
    const text = config.searchKeys.map((k) => item[k] || '').join(' ')
    return text.toLowerCase().includes(search.toLowerCase())
  })

  function cell(column, item) {
    const value = item[column.key]
    if (column.type === 'url') {
      return <ExternalLink url={value} />
    }
    if (column.type === 'money') {
      return Number(value) > 0 ? Number(value).toLocaleString('en-IN') : '-'
    }
    if (column.type === 'cgpa') {
      return Number(value) > 0 ? value : 'Not specified'
    }
    if (column.type === 'deadline') {
      return value ? value : 'Check official site'
    }
    if (value === null || value === undefined || value === '') return '-'
    return typeof value === 'string' ? value.replace(/^\[SAMPLE\]\s*/i, '') : value
  }

  return (
    <div className="container-xl py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h1 className="h2 mb-1">{config.title}</h1>
          <p className="text-secondary mb-0">{config.intro}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          + Add {config.singular}
        </button>
      </div>

      <Message success={success} error={error} onClose={() => setSuccess('')} />

      {loading ? (
        <Loading />
      ) : (
        <div className="card gf-card">
          <div className="card-body">
            <div className="row g-2 align-items-center mb-3">
              <div className="col-md-6">
                <input
                  type="search"
                  className="form-control"
                  placeholder={config.searchPlaceholder}
                  aria-label="Search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="col-md-6 text-md-end text-secondary small">
                Showing {filtered.length} of {items.length}
              </div>
            </div>

            <div className="gf-table-wrap">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    {config.columns.map((c) => (
                      <th key={c.key}>{c.label}</th>
                    ))}
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={config.columns.length + 1} className="text-center text-secondary py-4">
                        {items.length === 0 ? 'No records yet. Click "Add" to create the first one.' : 'No records match your search.'}
                      </td>
                    </tr>
                  )}
                  {filtered.map((item) => (
                    <tr key={item.id}>
                      {config.columns.map((c) => (
                        <td key={c.key}>{cell(c, item)}</td>
                      ))}
                      <td className="text-end text-nowrap">
                        <button type="button" className="btn btn-sm btn-outline-primary me-1" onClick={() => openEdit(item)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setToDelete(item)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-label={config.singular + ' form'}>
            <div className="modal-dialog modal-lg modal-dialog-scrollable">
              <form className="modal-content" onSubmit={handleSubmit} noValidate>
                <div className="modal-header">
                  <h2 className="modal-title fs-5">{editId === null ? 'Add ' : 'Edit '}{config.singular}</h2>
                  <button type="button" className="btn-close" aria-label="Close" onClick={closeForm}></button>
                </div>
                <div className="modal-body">
                  {formError && <div className="alert alert-danger py-2">{formError}</div>}
                  <div className="row g-3">
                    {config.fields.map((f, index) => (
                      <div className={f.wide ? 'col-12' : 'col-md-6'} key={f.name}>
                        <label className="form-label" htmlFor={'f-' + f.name}>
                          {f.label}
                          {f.required && <span className="text-danger"> *</span>}
                        </label>
                        <input
                          id={'f-' + f.name}
                          name={f.name}
                          type={f.type === 'url' ? 'text' : f.type}
                          className="form-control"
                          value={form[f.name]}
                          onChange={handleChange}
                          step={f.step}
                          placeholder={f.placeholder}
                          autoFocus={index === 0}
                        />
                        {f.help && <div className="form-text">{f.help}</div>}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={closeForm}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : editId === null ? 'Add ' + config.singular : 'Save changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}

      <ConfirmModal
        show={toDelete !== null}
        title={'Delete this ' + config.singular.toLowerCase() + '?'}
        text={toDelete ? 'This will permanently remove "' + toDelete[config.columns[0].key] + '" for all users.' : ''}
        busy={saving}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}

export default OpportunityManager
