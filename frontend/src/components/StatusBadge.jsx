// Maps the status names used in careerLogic.js ("good", "warn", "bad", "unknown") to Bootstrap badge colours.
const CLASSES = {
  good: 'text-bg-success',
  warn: 'text-bg-warning',
  bad: 'text-bg-danger',
  unknown: 'text-bg-secondary',
  '': 'text-bg-primary',
}

function StatusBadge({ kind, children }) {
  return <span className={'badge ms-1 ' + (CLASSES[kind] || CLASSES.unknown)}>{children}</span>
}

export default StatusBadge
