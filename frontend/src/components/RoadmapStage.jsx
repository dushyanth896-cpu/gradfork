import ActivityRow from './ActivityRow.jsx'

// One stage of the roadmap: a numbered marker on the timeline and a milestone card that can be
// expanded or collapsed. The activity form (if open) is passed in as "children".
function RoadmapStage({ stage, open, busy, onToggleOpen, onToggleActivity, onEdit, onDelete, onAdd, children }) {
  let statusText = 'Upcoming'
  let statusClass = 'text-bg-secondary'
  if (stage.state === 'completed') {
    statusText = 'Completed'
    statusClass = 'text-bg-success'
  } else if (stage.state === 'current') {
    statusText = stage.done > 0 ? 'In progress' : 'Current stage'
    statusClass = 'text-bg-primary'
  }

  const percent = stage.total > 0 ? Math.round((stage.done / stage.total) * 100) : 0

  return (
    <div className={'gf-stage gf-stage-' + stage.state} data-testid={'stage-' + stage.number}>
      <div className="gf-stage-marker">{stage.state === 'completed' ? '✓' : stage.number}</div>

      <div className="card gf-card gf-stage-card">
        <button type="button" className="gf-stage-header d-flex flex-wrap gap-2 justify-content-between align-items-center" aria-expanded={open} onClick={onToggleOpen}>
          <span>
            <span className="d-block small text-uppercase text-secondary">Stage {stage.number}</span>
            <span className="d-block h5 mb-0 gf-serif">{stage.title}</span>
            <span className="d-block small text-secondary">{stage.description}</span>
          </span>
          <span className="text-end" style={{ minWidth: '9rem' }}>
            <span className={'badge ' + statusClass}>{statusText}</span>
            <span className="d-block small text-secondary mt-1">Progress: {stage.done}/{stage.total} completed</span>
            <span className="progress gf-mini-progress mt-1" aria-hidden="true">
              <span className="progress-bar" style={{ width: percent + '%' }}></span>
            </span>
          </span>
          <span aria-hidden="true">{open ? '▲' : '▼'}</span>
        </button>

        {open && (
          <div className="card-body border-top pt-2">
            <ul className="list-group list-group-flush">
              {stage.activities.map((activity) => (
                <ActivityRow
                  key={activity.name}
                  activity={activity}
                  busy={busy}
                  onToggle={() => onToggleActivity(activity)}
                  onEdit={() => onEdit(activity.saved)}
                  onDelete={() => onDelete(activity.saved)}
                />
              ))}
            </ul>
            <button type="button" className="btn btn-sm btn-outline-primary mt-2" onClick={onAdd}>
              + Add custom activity
            </button>
            {children}
          </div>
        )}
      </div>
    </div>
  )
}

export default RoadmapStage
