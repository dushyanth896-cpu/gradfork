// Small form used to add or edit a custom activity.
function ActivityForm({ form, editing, stageTitles, busy, formError, onChange, onSubmit, onCancel }) {
  return (
    <form className="border rounded p-3 mt-3 bg-light" onSubmit={onSubmit} noValidate>
      <h4 className="h6">{editing ? 'Edit custom activity' : 'Add custom activity'}</h4>
      {formError && <div className="alert alert-danger py-2">{formError}</div>}
      <div className="row g-2">
        <div className="col-md-6">
          <label className="form-label small" htmlFor="taskName">Activity name</label>
          <input id="taskName" name="taskName" className="form-control form-control-sm" value={form.taskName} onChange={onChange} autoFocus maxLength={150} />
        </div>
        <div className="col-md-6">
          <label className="form-label small" htmlFor="taskDescription">Description (optional)</label>
          <input id="taskDescription" name="description" className="form-control form-control-sm" value={form.description} onChange={onChange} maxLength={1000} />
        </div>
        <div className="col-md-6">
          <label className="form-label small" htmlFor="taskPhase">Stage</label>
          <select id="taskPhase" name="phase" className="form-select form-select-sm" value={form.phase} onChange={onChange}>
            {stageTitles.map((title) => (
              <option key={title} value={title}>{title}</option>
            ))}
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label small" htmlFor="taskStatus">Status</label>
          <select id="taskStatus" name="status" className="form-select form-select-sm" value={form.status} onChange={onChange}>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>
      <div className="mt-3 d-flex gap-2">
        <button type="submit" className="btn btn-sm btn-primary" disabled={busy}>
          {busy ? 'Saving...' : editing ? 'Update activity' : 'Add activity'}
        </button>
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

export default ActivityForm
