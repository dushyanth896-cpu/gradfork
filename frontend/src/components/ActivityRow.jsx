// One activity inside a roadmap stage. Default activities can only be ticked.
// Custom activities can also be edited and deleted.
function ActivityRow({ activity, busy, onToggle, onEdit, onDelete }) {
  return (
    <li className={'list-group-item gf-activity d-flex gap-2 align-items-start' + (activity.completed ? ' done' : '')}>
      <input
        type="checkbox"
        className="form-check-input mt-1 flex-shrink-0"
        checked={activity.completed}
        disabled={busy}
        onChange={onToggle}
        aria-label={'Mark "' + activity.name + '" as completed'}
      />
      <div className="flex-grow-1">
        <span className="gf-activity-title fw-medium">{activity.name}</span>
        {activity.isDefault ? (
          <span className="badge text-bg-light border ms-2">Default</span>
        ) : (
          <span className="badge text-bg-info ms-2">Custom</span>
        )}
        {!activity.isDefault && activity.saved.status === 'In Progress' && (
          <span className="badge text-bg-warning ms-1">In progress</span>
        )}
        {activity.description && <div className="small text-secondary">{activity.description}</div>}
      </div>
      {!activity.isDefault && (
        <div className="text-nowrap">
          <button type="button" className="btn btn-sm btn-outline-primary me-1" disabled={busy} onClick={onEdit}>Edit</button>
          <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={onDelete}>Delete</button>
        </div>
      )}
    </li>
  )
}

export default ActivityRow
